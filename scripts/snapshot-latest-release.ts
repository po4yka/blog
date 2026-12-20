import { appendFile } from "node:fs/promises";
import { fetchLatestRelease, type ReleaseSnapshot } from "../src/lib/github-latest-release.ts";

// Keep the read-only Actions token out of the site build and the Worker bundle.
const result = await fetchLatestRelease(process.env.GITHUB_TOKEN).catch(() => null);
if (!result || result.partial) {
  console.warn("::warning::GitHub release data is incomplete. The Worker will fetch it on demand.");
} else {
  const snapshot: ReleaseSnapshot = { fetchedAt: Date.now(), release: result.release };
  await appendFile(process.env.GITHUB_ENV!, `PUBLIC_RELEASE_SNAPSHOT=${JSON.stringify(snapshot)}\n`);
}
