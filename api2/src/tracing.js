import { diag, DiagConsoleLogger, DiagLogLevel } from "@opentelemetry/api";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-grpc";
import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";
import { NodeSDK } from "@opentelemetry/sdk-node";

diag.setLogger(new DiagConsoleLogger(), DiagLogLevel.ERROR);

const sdk = new NodeSDK({
  serviceName: "students-api",
  traceExporter: new OTLPTraceExporter({
    url: "http://localhost:4317",
    compression: "gzip",
  }),
  instrumentations: [new HttpInstrumentation()],
});

process.on("beforeExit", async () => {
  await sdk.shutdown();
});

export const initalizeTracing = async () => {
  return sdk.start();
};
