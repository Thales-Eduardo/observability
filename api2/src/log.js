import logsAPI from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import {
  ConsoleLogRecordExporter,
  LoggerProvider,
  SimpleLogRecordProcessor,
} from "@opentelemetry/sdk-logs";

// Exportador OTLP HTTP para o collector
const exporter = new OTLPLogExporter({ url: "http://localhost:4318/v1/logs" });
const loggerProvider = new LoggerProvider({
  resource: {
    attributes: {
      service_name: "students-api",
    },
  },
  processors: [
    new SimpleLogRecordProcessor(exporter),
    new SimpleLogRecordProcessor(new ConsoleLogRecordExporter()),
  ],
});

const logger = loggerProvider.getLogger("default");
logsAPI.logs.setGlobalLoggerProvider(loggerProvider);
logsAPI.logs.getLogger("default");

export function loggerINFO(mensagem) {
  logger.emit({
    severityNumber: logsAPI.SeverityNumber.INFO,
    severityText: "INFO",
    body: mensagem,
    attributes: { service_name: "students-api" },
  });
}

export function loggerERRO(mensagem) {
  logger.emit({
    severityNumber: logsAPI.SeverityNumber.ERROR,
    severityText: "ERROR",
    body: mensagem,
    attributes: { service_name: "students-api" },
  });
}
