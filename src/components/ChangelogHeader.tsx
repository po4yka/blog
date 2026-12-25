import { changelog } from "@/data/changelog";
import { SectionHeader } from "./SectionHeader";
import { T } from "./ui/T";

/** Server-only page header of /changelog: the static HTML carries both languages (T). */
export function ChangelogHeader() {
  const latest = changelog[0];
  return (
    <SectionHeader
      level={1}
      number="08"
      label="CHANGELOG"
      heading={<T k="changelog.heading" />}
      meta={latest ? <><T k="changelog.latest" /> {latest.version} ({latest.build})</> : undefined}
      description={<T k="changelog.description" />}
    />
  );
}
