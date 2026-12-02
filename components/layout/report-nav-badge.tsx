import type { Locale } from "@/lib/i18n";

export function ReportNavBadge({ locale }: { locale: Locale }) {
  return (
    <span className="ms-1.5 inline-block whitespace-nowrap rounded bg-emerald-50 px-1.5 py-0.5 align-middle text-[0.625rem] leading-none font-semibold normal-case text-emerald-800">
      {{ es: "Nuevo", en: "New", pt: "Novo" }[locale]}
    </span>
  );
}
