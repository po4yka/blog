import { TerminalPrompt } from "./Terminal";
import { MotionProvider } from "./MotionProvider";
import { Panel } from "./ui/Panel";
import { T } from "./ui/T";
import { useClientValue } from "@/hooks/useClientValue";
import { feedUrl } from "@/lib/blog/format";
import { useLocale } from "@/stores/settingsStore";

const getYear = () => String(new Date().getFullYear());

const LINK =
  "label-meta text-muted-foreground hover:text-foreground transition-colors inline-flex items-center min-h-11 md:min-h-0";

export function Footer() {
  const year = useClientValue(getYear, "");
  const { t } = useLocale();

  return (
    <MotionProvider>
    <footer aria-label={t("footer.label")} className="max-w-(--grid-max) mx-auto px-(--grid-pad) pb-12">
      <div className="space-y-6">
        {/* Interactive terminal */}
        <Panel clip="visible" className="p-4">
          <div className="label-meta text-foreground/60 pb-2">
            <T k="footer.shellHelp" />
          </div>
          <TerminalPrompt />
        </Panel>

        <div
          className="pt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
          style={{ borderTop: "1px solid var(--rule)" }}
        >
          <p className="label-meta text-muted-foreground">
            {year ? `© ${year}` : "©"} <T k="footer.copyright" />
          </p>
          <div className="flex flex-wrap items-center gap-x-4">
            <a href="/changelog" className={LINK}>
              <T k="footer.changelog" />
            </a>
            {/* The diagram closes /changelog, below every release; this is the direct way to it. */}
            <a href="/changelog#architecture" className={LINK}>
              <T k="footer.architecture" />
            </a>
            {/* One feed per language; html[data-locale] shows the current one, like `T`. The word is
                narrower than 44px, so hit-44 widens its touch area. */}
            <a href={feedUrl("en")} hrefLang="en" data-l="en" className={`${LINK} hit-44`}>
              RSS
            </a>
            <a href={feedUrl("ru")} hrefLang="ru" data-l="ru" className={`${LINK} hit-44`}>
              RSS
            </a>
            <a href="/privacy" className={LINK}>
              <T k="footer.privacy" />
            </a>
          </div>
        </div>
      </div>
    </footer>
    </MotionProvider>
  );
}
