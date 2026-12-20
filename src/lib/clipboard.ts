// A copy that still needs a download must yield to any newer copy on the site.
let pending: AbortController | undefined;

export function startCopyDownload() {
  pending?.abort();
  pending = new AbortController();
  return pending;
}

/** Browsers can deny access on read, on write, or by omitting the API. */
export async function copyText(text: string, download?: AbortController): Promise<boolean> {
  if (download && download !== pending) return false;
  if (!download) pending?.abort();
  pending = undefined;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
