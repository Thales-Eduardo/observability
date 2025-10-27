import { initalizeTracing } from "./tracing.js";
await initalizeTracing();

import cors from "@fastify/cors";
import axios from "axios";
import Fastify from "fastify";
import { loggerINFO } from "../../api1/src/log.js";
import { setupMetrics } from "./metrics.js";
const PORT = 8082;

const app = Fastify({ logger: true, disableRequestLogging: true });
await app.register(cors, {
  origin: "*", // permite qualquer origem
});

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

app.post("/", async (request, res) => {
  loggerINFO("🚀 recebendo mensagem da api A trace id");

  await axios.post("http://localhost:8083", { data: "data from api C" });
  return res.send({ message: "Api B!" });
});

app.post("/error", async (request, res) => {
  try {
    await axios.post("http://localhost:8083/error", {
      data: "data from api C",
    });
    return res.send({ message: "Api B!" });
  } catch (error) {
    console.error("Erro na chamada para API C:", error.message);
    return res.status(200).send({ message: "Api B, mas API C retornou erro!" });
  }
});

const address = await app.listen({ port: PORT });
console.log(`Server is running on ${address}`);
