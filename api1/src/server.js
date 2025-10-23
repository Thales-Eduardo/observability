import { initalizeTracing } from "./tracing.js";
await initalizeTracing();

import Fastify from "fastify";
import { connect, seedDb } from "./db.js";
import { loggerINFO } from "./log.js";
import { setupMetrics } from "./metrics.js";
const PORT = 8080;

const app = Fastify({ logger: true, disableRequestLogging: true });
const _db = await connect();
await seedDb(_db);

let counter = 0;

const {
  requestCounter,
  activeRequestsGauge,
  requestDurationHistogram,
  nodejs_active_handles_total,
} = setupMetrics();

// Adicione um hook para capturar as métricas
app.addHook("onRequest", (request, reply, done) => {
  activeRequestsGauge.add(1);
  nodejs_active_handles_total.add(1);
  request.startTime = process.hrtime.bigint();
  done();
});

// Decrementa o contador de requisições ativas
app.addHook("onResponse", (request, reply, done) => {
  activeRequestsGauge.add(-1);
  nodejs_active_handles_total.add(-1);

  if (request.startTime) {
    const endTime = process.hrtime.bigint();
    const durationSeconds = Number(endTime - request.startTime) / 1_000_000_000;
    requestCounter.add(1, {
      method: request.method,
      status: reply.statusCode.toString(),
      route: request.routeOptions.url || "unknown",
    });
    requestDurationHistogram.record(durationSeconds, {
      method: request.method,
      status: reply.statusCode.toString(),
      route: request.routeOptions.url || "unknown",
    });
  }

  done();
});

app.get("/students", async (request, reply) => {
  loggerINFO("🚀 Aplicação iniciada com OpenTelemetry Logging");

  ++counter;
  if (counter === 1) {
    const students = await _db("students").select("*");
    for (const student of students) {
      const course = await _db("courses")
        .select("*")
        .where({ id: student.courseId })
        .first();
      student.course = course.name;
      delete student.courseId;
    }

    const payload = {
      students,
      message: "this is from the really bad response",
    };

    return reply.status(202).send(payload);
  }

  if (counter === 2) {
    const students = await _db("students")
      .select("students.id", "students.name", "courses.name as course")
      .innerJoin("courses", "courses.id", "students.courseId");
    const payload = {
      students,
      message: "this is the best response",
      attributes: { "log.type": "LogRecord" },
    };

    return reply.send(payload);
  }

  counter = 0;
  return reply
    .status(401)
    .send({ message: "just responding with a different code!" });
});

const address = await app.listen({ port: PORT });
console.log(`Server is running on ${address}`);
