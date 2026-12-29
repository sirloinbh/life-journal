/**
 * One error line in the shape of the standard request log (standard/http.ts). The daily report counts, and a deploy
 * keeps, only the lines with `"level":"error"` (#448, deploy/report.sh).
 */
export function logError(event: string, fields: Record<string, unknown>) {
  console.error(
    JSON.stringify({ time: new Date().toISOString(), level: 'error', event, ...fields }),
  );
}
