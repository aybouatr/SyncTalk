import { useCallback, useEffect, useState } from "react";
import { getLanguages } from "../services/languageService";
import type { Language } from "../types/language";

type Status = "loading" | "error" | "ready";

// Loads the language list from the API once, with a retry for errors
export function useLanguages() {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getLanguages(controller.signal)
      .then((list) => {
        setLanguages(list);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });

    // Cancel the request if the page closes before it finishes
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  }, []);

  return { languages, status, retry };
}
