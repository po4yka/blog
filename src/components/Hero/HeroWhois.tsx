import { InfoTable, Em, OperatorPanel } from "@/components/Terminal";
import { Reveal } from "@/components/ui/Reveal";
import { t, type Locale } from "@/lib/i18n";

/** One table per language: InfoTable pads field codes from the label length, which differs per language. */
function Whois({ lang }: { lang: Locale }) {
  return (
    <div data-l={lang} lang={lang === "ru" ? "ru" : undefined}>
      <InfoTable
        fieldCodes
        instant
        rows={[
          { label: t(lang, "hero.infoCompany"), value: <span className="text-foreground font-medium">{t(lang, "hero.companyValue")}</span> },
          { label: t(lang, "hero.infoBase"), value: <span className="text-foreground/80">{t(lang, "hero.baseValue")}</span> },
          { label: t(lang, "hero.infoHandle"), value: <Em>@po4yka</Em> },
          {
            label: t(lang, "hero.infoStatus"),
            value: <span className="text-foreground/80">{t(lang, "hero.statusValue")}</span>,
          },
        ]}
        delay={0.15}
      />
    </div>
  );
}

/** Hero whois spec sheet. Server-only (no client directive), both languages in the HTML. */
export function HeroWhois() {
  return (
    <Reveal delay={0.12} className="lg:col-span-5 space-y-3">
      <OperatorPanel
        delay={0.1}
        instant
      >
        <Whois lang="en" />
        <Whois lang="ru" />
      </OperatorPanel>
    </Reveal>
  );
}
