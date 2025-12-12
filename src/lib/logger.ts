export function logInfo(message: string, meta?: unknown): void {
  // keep it simple for the assessment
  if (meta) console.log(message, meta);
  else console.log(message);
}
