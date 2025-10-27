// import { PrometheusExporter } from "@opentelemetry/exporter-prometheus";
// import { MeterProvider } from "@opentelemetry/sdk-metrics";

// export const setupMetrics = () => {
//   // Configure the Prometheus exporter

//   // Create a MeterProvider
//   const meterProvider = new MeterProvider({
//     readers: [
//       new PrometheusExporter({
//         port: 9092, // Default Prometheus scrape port
//         endpoint: "/metrics",
//       }),
//     ],
//   });

//   const meter = meterProvider.getMeter("fastify-app");
//   const requestCounter = meter.createCounter("http_requests_total", {
//     description: "Total number of HTTP requests",
//   });

//   const activeRequestsGauge = meter.createCounter("http_active_requests", {
//     description: "Number of active HTTP requests",
//   });
//   const requestDurationHistogram = meter.createHistogram(
//     "http_request_duration_seconds",
//     {
//       description: "Duration of HTTP requests in seconds",
//       unit: "seconds",
//     }
//   );
//   const nodejs_active_handles_total = meter.createCounter(
//     "nodejs_active_handles_total"
//   );

//   return {
//     requestCounter,
//     activeRequestsGauge,
//     requestDurationHistogram,
//     nodejs_active_handles_total,
//   };
// };
