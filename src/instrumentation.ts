// Démarrage du serveur : les erreurs serveur sont suivies (voir src/lib/monitor.ts).
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { forwardConsoleErrors } = await import("./lib/monitor");
  forwardConsoleErrors();
}
