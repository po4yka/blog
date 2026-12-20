import { copyText } from "@/lib/clipboard";
import { useState, useCallback } from "react";

/** Small hook for copy-to-clipboard with flash feedback */
export function useCopy() {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const copy = useCallback((text: string) => {
    copyText(text).then((success) => {
      setFailed(!success);
      setCopiedText(success ? text : null);
      if (!success) return;
      setTimeout(() => setCopiedText(null), 1200);
    });
  }, []);
  return { copiedText, copy, failed };
}
