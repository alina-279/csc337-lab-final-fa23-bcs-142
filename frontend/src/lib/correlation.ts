export const CORRELATION_HEADER = "x-correlation-id";

// Only accept short, plain IDs so a caller cannot write arbitrary text into the logs.
export function resolveCorrelationId(incoming: string | null): string {
  return incoming && /^[\w.-]{1,128}$/.test(incoming) ? incoming : crypto.randomUUID();
}
