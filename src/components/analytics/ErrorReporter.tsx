"use client";
import { useEffect } from "react";
import { reportClientError } from "@/lib/client-error";

/** Erreurs JavaScript non rattrapées sur toutes les pages, suivies dans PostHog (client_error). */
export function ErrorReporter() {
  useEffect(() => {
    const onError = (e: ErrorEvent) => reportClientError(e.message, { source: e.filename ? `${e.filename}:${e.lineno}` : undefined });
    const onRejection = (e: PromiseRejectionEvent) =>
      reportClientError(e.reason instanceof Error ? e.reason.message : String(e.reason), { source: "unhandledrejection" });
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
