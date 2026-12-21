import { LinkedText } from "@/components/cases/linked-text";
import { countryReportPages, regionalReportPdf, reportFigures } from "@/lib/regional-report";
import { ReportNavBadge } from "@/components/layout/report-nav-badge";
import { riseNavItems } from "@/lib/rise-navigation";
import { localizeRecord } from "@/lib/content-translations";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  BookOpenText,
  Droplets,
  Flame,
  Handshake,
  Leaf,
  Mountain,
  Sprout,
  UsersRound,
  Waves,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RiseLogo } from "@/components/brand/rise-logo";
import { CaseActions } from "@/components/cases/case-actions";
import { EditorialDetails, TranslationNotice } from "@/components/editorial-details";
import { getUiCopy } from "@/lib/ui-copy";
import { CaseCard } from "@/components/cases/case-card";
import { CountryLabel } from "@/components/countries/country-label";
import { CountryProfileSections } from "@/components/countries/country-profile-sections";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { SiteHeader } from "@/components/layout/site-header";
import { MapPreviewLoader } from "@/components/map/map-loader";
import { MapExplorer } from "@/components/map/map-explorer";
import {
  getCategories,
  getCaseBySlug,
  getCountryProfileBySlug,
  getMapCases,
  getPublishedCountryProfiles,
  getPublishedCases,
  getPublishedStories,
  getStoryBySlug,
} from "@/lib/api";
import {
  getDictionary,
  getLocalizedContentLists,
  getLocalizedCountries,
  localizeCase,
  localizeCases,
  localizeCategories,
  localizeMapCases,
  localizedPath,
  type Locale,
} from "@/lib/i18n";
import { normalizeFilterValue } from "@/lib/map-search";
import { mapFilterPath, type MapInitialFilters } from "@/lib/map-filters";
import { getCountrySlugFromName, organizations, type OrganizationLogo } from "@/lib/rise-content";
import type { ResilienceStory } from "@/types/stories";
import type { AdaptationCase } from "@/types/cases";

type PublicPageProps = {
  locale: Locale;
  currentPath: string;
};

type StorySection = ReturnType<typeof getDictionary>["stories"]["sections"][number];

function uniqueLabels(labels: Array<string | null | undefined>) {
  return labels.filter((label, index): label is string => Boolean(label) && labels.indexOf(label) === index);
}

function getCaseRiskLabel(item: AdaptationCase, locale: Locale) {
  return item.threat ?? getUiCopy(locale).unknownThreat;
}

function getCaseMeasureLabels(item: AdaptationCase) {
  return uniqueLabels([item.measureType, item.category.name]);
}

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function getRelatedStoryForCase(item: AdaptationCase, stories: ResilienceStory[]) {
  return stories.find((story) => story.caseId === item.id);
}

function getRelatedCasesForStory(story: ResilienceStory, cases: AdaptationCase[]) {
  return story.caseId ? cases.filter((item) => item.id === story.caseId) : [];
}

function StoryThemeIcon({ story }: { story: ResilienceStory }) {
  const context = normalizeText([story.title, story.summary, story.mainRisk, story.territory].filter(Boolean).join(" "));
  const iconProps = { "aria-hidden": true, size: 30, strokeWidth: 1.7 } as const;

  if (/(agua|hidric|water|seca|sequia|drought)/.test(context)) {
    return <Droplets {...iconProps} />;
  }

  if (/(inund|flood|enchente)/.test(context)) {
    return <Waves {...iconProps} />;
  }

  if (/(calor|heat|incend|fire|queimad)/.test(context)) {
    return <Flame {...iconProps} />;
  }

  if (/(desliz|landslide|montan|mountain)/.test(context)) {
    return <Mountain {...iconProps} />;
  }

  if (/(biodivers|restaur|nature|naturaleza|natureza|verde)/.test(context)) {
    return <Leaf {...iconProps} />;
  }

  return <UsersRound {...iconProps} />;
}

const collaboratorOrganizations = [...organizations.support, ...organizations.participants];
const homeIntroStyles = [
  { Icon: AlertTriangle, color: "bg-amber-100 text-amber-900" },
  { Icon: Leaf, color: "bg-emerald-100 text-emerald-900" },
  { Icon: BookOpen, color: "bg-sky-100 text-sky-900" },
];
const homeCardActionClassName =
  "rise-action inline-flex w-full items-center justify-center rounded-md border border-[color:var(--color-border)] bg-white px-5 py-3 text-sm font-semibold text-[color:var(--color-primary)] transition hover:border-[color:var(--color-primary)] hover:bg-[color:var(--color-surface-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-primary)]";
const storySectionIcons: LucideIcon[] = [AlertTriangle, Handshake, BookOpenText, Sprout];

function PublicChrome({ locale, currentPath, children }: PublicPageProps & { children: ReactNode }) {
  return (
    <div className="rise-public">
      <SiteHeader locale={locale} currentPath={currentPath} />
      <LanguageSwitcher locale={locale} currentPath={currentPath} />
      <nav aria-label="RISE" className="border-b border-[color:var(--color-border)] bg-white">
        <div className="page-shell flex flex-wrap gap-x-5 gap-y-2 py-3 text-sm font-semibold">
          {riseNavItems.map(({ href, label }) => (
            <Link key={href} href={localizedPath(href, locale)} aria-current={currentPath === href ? "page" : undefined}>
              {label[locale]}
              {href === "/informe-regional" && <ReportNavBadge locale={locale} />}
            </Link>
          ))}
        </div>
      </nav>
      {children}
      <SiteFooter locale={locale} />
    </div>
  );
}

function InstagramIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24">
      <rect width="18" height="18" x="3" y="3" stroke="currentColor" strokeWidth="2" rx="5" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.25" cy="6.75" r="1.25" fill="currentColor" />
    </svg>
  );
}

function SiteFooter({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);

  return (
    <footer className="bg-[color:var(--color-text)] py-8 text-[color:var(--color-brand-cream)]">
      <div className="page-shell flex flex-wrap items-center justify-between gap-5">
        <Link href="https://www.somosclaac.org/" aria-label="CLAAC">
          <Image
            src="/brand/organizations/claac.png"
            alt="CLAAC - Coalición para Latinoamérica de Acción Climática"
            width={1920}
            height={1080}
            className="h-auto w-40"
            style={{ filter: "brightness(0) invert(1)" }}
            loading="eager"
          />
        </Link>
        <nav aria-label={{ es: "Navegación del pie", en: "Footer navigation", pt: "Navegação do rodapé" }[locale]} className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold lg:flex-nowrap lg:whitespace-nowrap">
          {riseNavItems.filter(({ href }) => ["/mapa", "/perfiles", "/metodologia", "/informe-regional"].includes(href)).map(({ href, label }) => (
            <Link key={href} href={localizedPath(href, locale)} className="hover:underline">
              {href === "/mapa" ? dict.home.ctaMap : href === "/perfiles" ? dict.home.profilesEyebrow : label[locale]}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 text-sm font-semibold">
          <span>{dict.footer.findUsOn}</span>
          <Link
            href="https://www.instagram.com/claac_latam/"
            target="_blank"
            rel="noreferrer"
            className="rise-action grid h-10 w-10 place-items-center rounded-full border border-current text-[color:var(--color-brand-cream)]"
            aria-label="Instagram CLAAC"
          >
            <InstagramIcon />
          </Link>
        </div>
      </div>
    </footer>
  );
}

function LogoGroup({ title, items }: { title: string; items: OrganizationLogo[] }) {
  return (
    <div className="rise-logo-group">
      <h3 className="rise-logo-group__heading text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
        <span>{title}</span>
      </h3>
      <div
        className="rise-logo-grid rise-card-rail"
        role="region"
        aria-label={title}
        tabIndex={0}
      >
        {items.map((item) => (
          <div
            key={item.name}
            className="rise-logo-tile"
          >
            <Image
              src={item.logo}
              alt={item.name}
              width={240}
              height={120}
              className="rise-logo-tile__image"
              unoptimized={item.logo.endsWith(".svg")}
            />
            <p className="rise-logo-tile__name">{item.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function isLikelyImageUrl(url: string) {
  return /\.(avif|gif|jpe?g|png|webp)(\?.*)?$/i.test(url);
}

const featuredStoryVideoIds: Record<string, string | undefined> = {
  argentina: "3EtNcfeFxqQ",
  chile: "q5amDo_Q1Mk",
  honduras: "sHYtRV75aOU",
  colombia: "oTm1y5eN3vc",
  mexico: "JlucaQ7MAbQ",
  brasil: "8DRBRWMyLsw",
};

const videoTitles: Record<string, Record<Locale, string>> = {
  q5amDo_Q1Mk: {
    es: "Restauración de humedales urbanos frente a inundaciones",
    en: "Restoring urban wetlands to reduce flood risk",
    pt: "Restauração de áreas úmidas urbanas para reduzir o risco de inundações",
  },
  "3EtNcfeFxqQ": {
    es: "Alertas tempranas de incendios con satélites e IA en Argentina",
    en: "Early fire warnings using satellites and AI in Argentina",
    pt: "Alertas antecipados de incêndios com satélites e IA na Argentina",
  },
  sHYtRV75aOU: {
    es: "Jóvenes que protegen el bosque donde nace el agua en Honduras",
    en: "Young people protecting the forest where water springs in Honduras",
    pt: "Jovens que protegem a floresta onde nasce a água em Honduras",
  },
  oTm1y5eN3vc: {
    es: "Niños y niñas wayuu que siembran agua en La Guajira, Colombia",
    en: "Wayuu children sowing water in La Guajira, Colombia",
    pt: "Crianças wayuu que semeiam água em La Guajira, Colômbia",
  },
  JlucaQ7MAbQ: {
    es: "Las Chelemeras: mujeres que restauran manglares en Yucatán, México",
    en: "Las Chelemeras: women restoring mangroves in Yucatán, Mexico",
    pt: "Las Chelemeras: mulheres que restauram manguezais em Yucatán, México",
  },
  "8DRBRWMyLsw": {
    es: "Comunidades que escriben sus propios derechos climáticos en Brasil",
    en: "Communities writing their own climate rights in Brazil",
    pt: "Comunidades que escrevem seus próprios direitos climáticos no Brasil",
  },
};

function HomeStoryCover({ story, locale }: { story: ResilienceStory; locale: Locale }) {
  const videoId = featuredStoryVideoIds[story.slug];
  if (!videoId || story.mediaUrl) return <StoryMedia story={story} locale={locale} />;

  return (
    <Link href={localizedPath(`/perfiles/${story.slug}`, locale)} className="block overflow-hidden rounded-md">
      <Image
        src={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`}
        alt={{ es: `Ver video de ${story.country}`, en: `Watch the video from ${story.country}`, pt: `Ver vídeo de ${story.country}` }[locale]}
        width={1280}
        height={720}
        className="aspect-video w-full object-cover"
        unoptimized
      />
    </Link>
  );
}

function StoryMedia({
  locale,
  story,
}: {
  locale: Locale;
  story: ResilienceStory;
}) {
  const ui = getUiCopy(locale);
  if (story.mediaUrl && (story.mediaMetadata?.format === "image" || isLikelyImageUrl(story.mediaUrl))) {
    return (
      <div
        aria-label={story.mediaMetadata?.alt ?? story.mediaAlt ?? story.title}
        className="rise-story-thumbnail aspect-video bg-[color:var(--color-surface-muted)] bg-cover bg-center"
        role="img"
        style={{ backgroundImage: `url("${story.mediaUrl.replace(/"/g, '\\"')}")` }}
      />
    );
  }

  if (story.mediaUrl) {
    return (
      <div className="rise-story-thumbnail grid aspect-video place-items-center bg-[color:var(--color-surface-muted)] text-sm font-semibold text-[color:var(--color-muted)]">
        <Link href={story.mediaUrl} target="_blank" rel="noreferrer" className="text-[color:var(--color-primary)]">
          {/\.(mp4|webm|mov)(\?|$)/i.test(story.mediaUrl) || /https?:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\//i.test(story.mediaUrl) ? ui.video : /\.(mp3|wav|ogg|m4a)(\?|$)/i.test(story.mediaUrl) ? ui.audio : ui.material}
        </Link>
      </div>
    );
  }

  return (
    <div className="rise-story-thumbnail grid aspect-video place-items-center bg-[color:var(--color-surface-muted)] text-sm font-semibold text-[color:var(--color-muted)]">
      {ui.text}
    </div>
  );
}

function StoryBody({ story }: { story: ResilienceStory }) {
  const paragraphs = story.content
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <article className="rounded-lg border border-[color:var(--color-border)] bg-white p-5">
      <div className="space-y-4 text-base leading-8 text-[color:var(--color-muted)]">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}

function StorySectionHighlights({ sections }: { sections: readonly StorySection[] }) {
  return (
    <section className="page-shell grid gap-4 py-10 md:grid-cols-2 lg:grid-cols-4">
      {sections.map((section, index) => {
        const Icon = storySectionIcons[index] ?? BookOpenText;

        return (
          <article key={section.title} className="rounded-lg border border-[color:var(--color-border)] bg-white p-5 shadow-sm">
            <div className="grid h-12 w-12 place-items-center rounded-md bg-[color:var(--color-surface-muted)] text-[color:var(--color-primary)]">
              <Icon aria-hidden="true" size={24} strokeWidth={1.8} />
            </div>
            <h2 className="mt-4 text-lg font-semibold leading-snug">{section.title}</h2>
            <p className="mt-3 text-sm leading-6 text-[color:var(--color-muted)]">{section.text}</p>
          </article>
        );
      })}
    </section>
  );
}

export async function HomePageView({ locale, currentPath }: PublicPageProps) {
  const dict = getDictionary(locale);
  const content = getLocalizedContentLists(locale);
  const countries = getLocalizedCountries(locale);
  const [publishedCases, originalStories, mapCases] = await Promise.all([
    getPublishedCases(),
    getPublishedStories(),
    getMapCases(),
  ]);
  const storyPriority = new Map([["chile", 0], ["argentina", 1]]);
  const stories = originalStories
    .map((item) => localizeRecord(item, locale))
    .sort((a, b) => (storyPriority.get(a.slug) ?? 2) - (storyPriority.get(b.slug) ?? 2));
  const featuredCases = [["argentina", "chile"], ["colombia"], ["mexico", "honduras"]].flatMap((countries) => {
    const item = publishedCases.find((entry) => countries.includes(getCountrySlugFromName(entry.country) ?? ""));
    return item ? [localizeCase(item, locale)] : [];
  });
  const localizedMapCases = localizeMapCases(mapCases, locale);

  return (
    <PublicChrome locale={locale} currentPath={currentPath}>
      <main className="rise-home">
        <section className="rise-hero bg-white">
          <div className="page-shell grid gap-10 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="space-y-7">
              <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                {dict.home.eyebrow}
              </p>
              <div className="space-y-3">
                <h1>
                  <RiseLogo
                    locale={locale}
                    preload
                    className="h-auto w-full max-w-[430px]"
                  />
                </h1>
              </div>
              <p className="max-w-2xl text-lg leading-8 text-[color:var(--color-muted)]">
                {dict.home.intro}
              </p>
              <form action={localizedPath("/mapa", locale)} method="get" className="space-y-3">
                <label className="grid gap-2 text-lg font-semibold">
                  {{ es: "Encuentra experiencias para adaptar tu territorio", en: "Find experiences to adapt your territory", pt: "Encontre experiências para adaptar seu território" }[locale]}
                  <input name="q" type="search" className="min-w-0 w-full rounded border border-[color:var(--color-border)] bg-white px-3 py-3 text-base font-normal" placeholder={dict.mapExplorer.searchPlaceholder} />
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="submit" className="rise-action rounded bg-[color:var(--color-primary)] px-4 py-3 text-sm font-semibold text-white">{dict.mapExplorer.search}</button>
                  {{ es: ["Sequía", "Manglar", "Calor"], en: ["Drought", "Mangrove", "Heat"], pt: ["Seca", "Mangue", "Calor"] }[locale].map((term) => (
                    <Link key={term} href={localizedPath(`/mapa?q=${encodeURIComponent(term)}`, locale)} className="rounded-full border px-2.5 py-1 text-sm font-semibold hover:underline">
                      {term}
                    </Link>
                  ))}
                </div>
              </form>
            </div>
            <article className="rise-map-card overflow-hidden rounded-lg border border-[color:var(--color-border)] bg-white shadow-sm">
              <Link href={localizedPath("/mapa", locale)} className="rise-map-preview relative block aspect-[4/3] bg-[#a9d7e6]" aria-label={dict.home.mapCardTitle}>
                <MapPreviewLoader cases={localizedMapCases} locale={locale} />
              </Link>
              <div className="border-t border-[color:var(--color-border)] bg-[color:var(--color-brand-cream)] p-5">
                <p className="text-sm font-semibold text-[color:var(--color-primary)]">
                  {dict.common.latinAmerica}
                </p>
                <p className="mt-2 text-2xl font-semibold text-[color:var(--color-text)]">
                  {dict.home.mapCardTitle}
                </p>
                <p className="mt-3 text-sm leading-6 text-[color:var(--color-muted)]">
                  {dict.map.text}
                </p>
                <Link
                  href={localizedPath("/mapa", locale)}
                  className="rise-action mt-5 inline-flex rounded-md bg-[color:var(--color-primary)] px-5 py-3 text-sm font-semibold text-white"
                >
                  {dict.home.ctaMap}
                </Link>
              </div>
            </article>
          </div>
        </section>

        <section id="sobre-rise" className="rise-section rise-section--about page-shell grid gap-8 pb-14 pt-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
              {dict.home.aboutEyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-semibold">{dict.home.aboutTitle}</h2>
          </div>
          <div className="space-y-6">
            {dict.home.aboutText.map((text) => (
              <p key={text} className="text-lg leading-8 text-[color:var(--color-muted)]">
                {text}
              </p>
            ))}
          </div>
        </section>

        <section className="border-y border-[color:var(--color-border)] bg-white py-14">
          <div className="page-shell grid gap-5 md:grid-cols-3">
            {dict.home.introCards.map((card, index) => {
              const { Icon, color } = homeIntroStyles[index];

              return (
                <Link
                  key={card.title}
                  href={localizedPath(card.href, locale)}
                  className="rise-card group rounded-lg border border-[color:var(--color-border)] p-5 transition hover:border-[color:var(--color-primary)] hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-primary)]"
                >
                  <span className={`mb-4 grid h-12 w-12 place-items-center rounded-md ${color}`}>
                    <Icon aria-hidden="true" className="h-7 w-7" strokeWidth={1.8} />
                  </span>
                  <h3 className="text-xl font-semibold">{card.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[color:var(--color-muted)]">{card.text}</p>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="rise-section rise-section--profiles page-shell space-y-6 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                {dict.home.profilesEyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-semibold">{dict.home.profilesTitle}</h2>
            </div>
            <Link href={localizedPath("/perfiles", locale)} className="text-sm font-semibold text-[color:var(--color-primary)]">
              {dict.home.viewProfiles}
            </Link>
          </div>
          <div
            className="rise-card-rail grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            role="region"
            aria-label={dict.home.profilesTitle}
            tabIndex={0}
          >
            {countries.map((country) => (
              <article key={country.slug} className="rise-card flex h-full flex-col rounded-lg border border-[color:var(--color-border)] bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                  {country.mainRisk}
                </p>
                <h3 className="mt-2 text-xl font-semibold">
                  <CountryLabel country={country.name} />
                </h3>
                <p className="mt-3 text-sm leading-6 text-[color:var(--color-muted)]">{country.summary}</p>
                <div className="mt-auto pt-5">
                  <Link
                    href={localizedPath(`/perfiles/${country.slug}`, locale)}
                    className={homeCardActionClassName}
                  >
                    {dict.home.viewProfile}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rise-section rise-section--stories bg-[color:var(--color-primary-strong)] py-14 text-white">
          <div className="page-shell space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-white/70">
                  {dict.home.storiesEyebrow}
                </p>
                <h2 className="mt-2 text-3xl font-semibold">{dict.home.storiesTitle}</h2>
              </div>
              <Link href={localizedPath("/historias", locale)} className="text-sm font-semibold text-white">
                {dict.home.viewStories}
              </Link>
            </div>
            <div
              className="rise-card-rail grid gap-5 md:grid-cols-2 lg:grid-cols-3"
              role="region"
              aria-label={dict.home.storiesTitle}
              tabIndex={0}
            >
              {stories.slice(0, 6).map((story) => (
                <article key={story.id} className="rounded-lg border border-white/15 p-4">
                  <HomeStoryCover locale={locale} story={story} />
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-white/70">
                    <CountryLabel country={story.country} fallback={dict.common.latinAmerica} />
                  </p>
                  <h3 className="mt-2 font-semibold">{story.mediaUrl ? story.title : videoTitles[featuredStoryVideoIds[story.slug] ?? ""]?.[locale] ?? story.title}</h3>
                  {(story.mediaUrl || !featuredStoryVideoIds[story.slug]) && (
                    <p className="mt-2 text-sm leading-6 text-white/75">{story.mainRisk ?? story.summary}</p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="rise-section rise-section--cases page-shell space-y-6 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                {dict.home.mapEyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-semibold">{dict.home.casesTitle}</h2>
            </div>
            <Link href={localizedPath("/mapa", locale)} className="text-sm font-semibold text-[color:var(--color-primary)]">
              {dict.home.exploreMap}
            </Link>
          </div>
          <div
            className="rise-card-rail grid gap-5 md:grid-cols-3"
            role="region"
            aria-label={dict.home.casesTitle}
            tabIndex={0}
          >
            {featuredCases.map((item) => (
              <CaseCard key={item.id} item={item} locale={locale} actionVariant="button" />
            ))}
          </div>
        </section>

        <section className="rise-report-band border-y border-[color:var(--color-border)] py-14">
          <div className="page-shell grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                {dict.home.reportEyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-semibold">{dict.home.reportTitle}</h2>
              <p className="mt-4 text-sm leading-6 text-[color:var(--color-muted)]">
                {dict.home.reportText}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={localizedPath("/informe-regional", locale)}
                  className="rise-action rounded-md bg-[color:var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
                >
                  {dict.home.readOnline}
                </Link>
                <Link
                  href={localizedPath("/metodologia", locale)}
                  className="rise-action rounded-md border border-[color:var(--color-border)] px-4 py-2 text-sm font-semibold"
                >
                  {dict.home.learnMethodology}
                </Link>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {dict.home.findings.map((finding) => (
                <div key={finding} className="rounded-lg border border-[color:var(--color-border)] bg-white p-4 text-sm leading-6 shadow-sm">
                  {finding}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rise-section rise-section--methodology page-shell space-y-6 py-14">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
              {dict.home.methodologyEyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-semibold">{dict.home.methodologyTitle}</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {content.methodologySteps.map((step, index) => (
              <article key={step.title} className="rounded-lg border border-[color:var(--color-border)] bg-white p-5">
                <p className="text-sm font-semibold text-[color:var(--color-primary)]">
                  {dict.common.stage} {index + 1}
                </p>
                <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[color:var(--color-muted)]">{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rise-organizations border-t border-[color:var(--color-border)] py-16">
          <div className="page-shell space-y-8">
            <div className="rise-organizations__intro">
              <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                {dict.home.organizationsEyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-semibold">{dict.home.organizationsTitle}</h2>
            </div>
            <div className="rise-organizations__layout">
              <article className="rise-organizations__lead">
                <h3 className="rise-logo-group__heading text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                  <span>{dict.home.projectBy.replace(/:$/, "")}</span>
                </h3>
                <Link
                  href="https://www.somosclaac.org/"
                  className="rise-organizations__lead-logo"
                  aria-label="CLAAC"
                >
                  <Image
                    src="/brand/organizations/claac.png"
                    alt="CLAAC - Coalición para Latinoamérica de Acción Climática"
                    width={1920}
                    height={1080}
                    className="rise-organizations__lead-image"
                    loading="eager"
                  />
                </Link>
              </article>
              <LogoGroup title={dict.home.collaborators} items={collaboratorOrganizations} />
            </div>
          </div>
        </section>
      </main>
    </PublicChrome>
  );
}

export async function MapPageView({
  locale,
  currentPath,
  initialFilters,
}: PublicPageProps & { initialFilters?: MapInitialFilters }) {
  const dict = getDictionary(locale);
  const [cases, categories] = await Promise.all([getMapCases(), getCategories()]);
  const localizedCases = localizeMapCases(cases, locale);
  const localizedCategories = localizeCategories(categories, locale)
    .filter((category) => localizedCases.some((item) => item.category.id === category.id))
    .map((category) => localizedCases.find((item) => item.category.id === category.id)?.category ?? category);

  return (
    <PublicChrome locale={locale} currentPath={currentPath}>
      <main className="mx-auto w-full max-w-[1440px] space-y-8 px-[var(--space-page-x)] py-10">
        <div className="rise-page-hero flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
              {dict.map.eyebrow}
            </p>
            <h1 className="mt-2 text-4xl font-semibold">{dict.map.title}</h1>
            <p className="mt-3 text-base leading-7 text-[color:var(--color-muted)]">
              {dict.map.text}
            </p>
          </div>
        </div>

        <MapExplorer
          key={JSON.stringify(initialFilters ?? {})}
          cases={localizedCases}
          categories={localizedCategories}
          locale={locale}
        />
      </main>
    </PublicChrome>
  );
}

export async function StoriesPageView({ locale, currentPath }: PublicPageProps) {
  const dict = getDictionary(locale);
  const stories = (await getPublishedStories()).map((item) => localizeRecord(item, locale));

  return (
    <PublicChrome locale={locale} currentPath={currentPath}>
      <main className="page-shell space-y-8 py-10">
        <div className="rise-page-hero max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
            {dict.stories.eyebrow}
          </p>
          <h1 className="mt-2 text-4xl font-semibold">{dict.stories.title}</h1>
          <p className="mt-3 text-base leading-7 text-[color:var(--color-muted)]">
            {dict.stories.text}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {stories.map((story) => (
            <article key={story.id} className="rise-card overflow-hidden rounded-lg border border-[color:var(--color-border)] bg-white">
              <StoryMedia locale={locale} story={story} />
              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                  <CountryLabel country={story.country} fallback={dict.common.latinAmerica} />
                </p>
                <h2 className="mt-2 text-xl font-semibold">{story.title}</h2>
                <p className="mt-3 text-sm leading-6 text-[color:var(--color-muted)]">
                  {story.summary}
                </p>
                <Link
                  href={localizedPath(`/historias/${story.slug}`, locale)}
                  className="rise-action mt-5 inline-flex rounded-md bg-[color:var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
                >
                  {dict.stories.viewStory}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>
    </PublicChrome>
  );
}

export async function StoryPageView({ locale, currentPath, slug }: PublicPageProps & { slug: string }) {
  const dict = getDictionary(locale);
  const [originalStory, publishedCases] = await Promise.all([getStoryBySlug(slug), getPublishedCases()]);
  const story = originalStory ? localizeRecord(originalStory, locale) : null;

  if (!story) {
    notFound();
  }

  const profileCountrySlug = getCountrySlugFromName(story.country);
  const profileCountry = profileCountrySlug
    ? getLocalizedCountries(locale).find((country) => country.slug === profileCountrySlug)
    : undefined;
  const relatedCases = getRelatedCasesForStory(story, localizeCases(publishedCases, locale));
  const countryMeasuresHref = story.country ? mapFilterPath(locale, "country", story.country) : localizedPath("/mapa", locale);

  return (
    <PublicChrome locale={locale} currentPath={currentPath}>
      <main>
        <TranslationNotice record={story} locale={locale} />
        <section className="rise-detail-hero bg-white">
          <div className="page-shell grid gap-8 py-10 lg:grid-cols-[0.95fr_1.05fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                {story.country || story.territory ? (
                  <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                    {story.country ? <CountryLabel country={story.country} /> : null}
                    {story.country && story.territory ? <span aria-hidden="true">·</span> : null}
                    {story.territory ? <span>{story.territory}</span> : null}
                  </span>
                ) : (
                  dict.stories.eyebrow
                )}
              </p>
              <div className="mt-5 grid h-14 w-14 place-items-center rounded-md bg-[color:var(--color-surface-muted)] text-[color:var(--color-primary)]">
                <StoryThemeIcon story={story} />
              </div>
              <h1 className="mt-2 text-4xl font-semibold">{story.title}</h1>
              <p className="mt-4 text-lg leading-8 text-[color:var(--color-muted)]">
                {story.summary}
              </p>
            </div>
            <div className="overflow-hidden rounded-lg">
              <StoryMedia locale={locale} story={story} />
            </div>
          </div>
        </section>

        <StorySectionHighlights sections={dict.stories.sections} />

        <section className="page-shell py-10">
          <StoryBody story={story} />
        </section>

        <section className="border-y border-[color:var(--color-border)] bg-white py-10">
          <div className="page-shell grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                {dict.stories.relatedMeasuresEyebrow}
              </p>
              <h2 className="text-2xl font-semibold">{dict.stories.relatedMeasuresTitle}</h2>
              <p className="text-sm leading-6 text-[color:var(--color-muted)]">
                {relatedCases.length > 0 ? dict.stories.relatedMeasuresText : dict.stories.relatedMeasuresFallback}
              </p>
              <Link
                href={countryMeasuresHref}
                className="rise-action inline-flex items-center gap-2 rounded-md bg-[color:var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
              >
                {dict.stories.viewCountryMeasures}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            {relatedCases.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {relatedCases.slice(0, 4).map((relatedCase) => (
                  <article key={relatedCase.id} className="rounded-lg border border-[color:var(--color-border)] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                      <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                        <CountryLabel country={relatedCase.country} fallback={dict.common.latinAmerica} />
                        <span aria-hidden="true">·</span>
                        <span>{getCaseRiskLabel(relatedCase, locale)}</span>
                      </span>
                    </p>
                    <h3 className="mt-2 text-lg font-semibold">{relatedCase.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[color:var(--color-muted)]">
                      {relatedCase.shortDescription}
                    </p>
                    <Link
                      href={localizedPath(`/casos/${relatedCase.slug}`, locale)}
                      className="rise-action mt-4 inline-flex items-center gap-2 rounded-md border border-[color:var(--color-border)] px-4 py-2 text-sm font-semibold text-[color:var(--color-primary)]"
                    >
                      {dict.stories.viewRelatedMeasure}
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              null
            )}
          </div>
        </section>

        <section className="page-shell pb-12">
          <div className="rounded-lg border border-[color:var(--color-border)] bg-white p-5">
            <h2 className="text-xl font-semibold">{dict.stories.technicalSheet}</h2>
            <dl className="mt-4 grid gap-4 text-sm md:grid-cols-3">
              <div>
                <dt className="font-semibold">{dict.common.country}</dt>
                <dd className="text-[color:var(--color-muted)]">
                  <CountryLabel country={story.country} fallback={dict.common.latinAmerica} />
                </dd>
              </div>
              <div>
                <dt className="font-semibold">{dict.common.mainRisk}</dt>
                <dd className="text-[color:var(--color-muted)]">{story.mainRisk ?? dict.stories.eyebrow}</dd>
              </div>
              <div>
                <dt className="font-semibold">{dict.common.involvedActors}</dt>
                <dd className="text-[color:var(--color-muted)]">{dict.common.youthCommunityAllies}</dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              {profileCountry ? (
                <Link href={localizedPath(`/perfiles/${profileCountry.slug}`, locale)} className="text-sm font-semibold text-[color:var(--color-primary)]">
                  {dict.stories.viewCountryProfile}
                </Link>
              ) : null}
              {story.sourceUrl ? (
                <Link href={story.sourceUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-[color:var(--color-primary)]">
                  {dict.case.viewSource}
                </Link>
              ) : null}
              <Link href={localizedPath("/historias", locale)} className="text-sm font-semibold text-[color:var(--color-primary)]">
                {dict.stories.viewOtherStories}
              </Link>
              <Link href={localizedPath("/mapa", locale)} className="text-sm font-semibold text-[color:var(--color-primary)]">
                {dict.stories.exploreMap}
              </Link>
            </div>
          </div>
        </section>
        <EditorialDetails record={story} locale={locale} />
      </main>
    </PublicChrome>
  );
}

export async function CountryProfilesPageView({ locale, currentPath }: PublicPageProps) {
  const dict = getDictionary(locale);
  const countries = (await getPublishedCountryProfiles()).map((item) => localizeRecord(item, locale));

  return (
    <PublicChrome locale={locale} currentPath={currentPath}>
      <main className="page-shell space-y-8 py-10">
        <div className="rise-page-hero max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
            {dict.profiles.eyebrow}
          </p>
          <h1 className="mt-2 text-4xl font-semibold">{dict.profiles.title}</h1>
          <p className="mt-3 text-base leading-7 text-[color:var(--color-muted)]">
            {dict.profiles.text}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {countries.map((country) => (
            <article key={country.slug} className="rise-card rounded-lg border border-[color:var(--color-border)] bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                {country.territory}
              </p>
              <h2 className="mt-2 text-2xl font-semibold">
                <CountryLabel country={country.name} />
              </h2>
              <p className="mt-3 text-sm leading-6 text-[color:var(--color-muted)]">{country.summary}</p>
              <dl className="mt-4 grid gap-3 text-sm">
                <div>
                  <dt className="font-semibold">{dict.common.mainRisk}</dt>
                  <dd className="text-[color:var(--color-muted)]">{country.mainRisk}</dd>
                </div>
                <div>
                  <dt className="font-semibold">{dict.common.mostAffectedSector}</dt>
                  <dd className="text-[color:var(--color-muted)]">{country.sector}</dd>
                </div>
              </dl>
              <Link
                href={localizedPath(`/perfiles/${country.slug}`, locale)}
                className="rise-action mt-5 inline-flex rounded-md bg-[color:var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
              >
                {dict.home.viewProfile}
              </Link>
            </article>
          ))}
        </div>
      </main>
    </PublicChrome>
  );
}

export async function CountryProfilePageView({ locale, currentPath, slug }: PublicPageProps & { slug: string }) {
  const dict = getDictionary(locale);
  const [originalCountry, mapCases] = await Promise.all([getCountryProfileBySlug(slug), getMapCases()]);
  const country = originalCountry ? localizeRecord(originalCountry, locale) : null;

  if (!country) {
    notFound();
  }

  const youtubeWatchUrl = /^https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})$/;
  const featuredVideo = country.referenceRecords?.find((source) => source.reviewed && youtubeWatchUrl.test(source.url ?? ""));
  const videoId = featuredVideo?.url?.match(youtubeWatchUrl)?.[1];
  const videoTitle = videoTitles[videoId ?? ""]?.[locale] ?? featuredVideo?.title ?? "Video";

  return (
    <PublicChrome locale={locale} currentPath={currentPath}>
      <main>
        <section className="rise-detail-hero bg-white">
          <div className="page-shell grid items-start gap-8 py-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                {dict.profiles.nationalProfile}
              </p>
              <TranslationNotice record={country} locale={locale} />
              <h1 className="mt-2 text-4xl font-semibold">
                <CountryLabel country={country.name} />
              </h1>
              <p className="mt-4 whitespace-pre-line break-words text-lg leading-8 text-[color:var(--color-muted)]">{country.summary}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={mapFilterPath(locale, "country", country.name)}
                  className="rise-action rounded-md bg-[color:var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
                >
                  {dict.profiles.viewCasesMap}
                </Link>
                {country.profilePdfUrl ? (
                  <a
                    href={country.profilePdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rise-action rounded-md border border-[color:var(--color-border)] px-4 py-2 text-sm font-semibold"
                  >
                    {dict.profiles.downloadPdf}
                  </a>
                ) : null}
              </div>
            </div>
            {featuredVideo && (
              <section className="overflow-hidden rounded-xl border border-[color:var(--color-border)] bg-white shadow-sm">
                <iframe
                  className="block aspect-video w-full bg-black"
                  src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                  title={videoTitle}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
                <div className="space-y-2 p-5">
                  <h2 className="text-xl font-semibold leading-tight">{videoTitle}</h2>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span>{featuredVideo.organization}</span>
                    <a href={featuredVideo.url} target="_blank" rel="noreferrer" className="font-semibold text-[color:var(--color-primary)] underline">
                      {{ es: "Ver en YouTube", en: "Watch on YouTube", pt: "Assistir no YouTube" }[locale]}
                    </a>
                  </div>
                </div>
              </section>
            )}
            <dl className={`${featuredVideo ? "lg:col-span-2 lg:grid-cols-4" : ""} grid min-w-0 gap-x-6 gap-y-6 rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface-muted)] p-5 sm:grid-cols-2 lg:p-6`}>
              <div>
                <dt className="text-sm font-semibold">{dict.common.mainRisk}</dt>
                <dd className="mt-1 text-sm text-[color:var(--color-muted)]">{country.mainRisk}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold">{dict.common.mostAffectedSector}</dt>
                <dd className="mt-1 text-sm text-[color:var(--color-muted)]">{country.sector}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold">{dict.common.prioritizedTerritory}</dt>
                <dd className="mt-1 text-sm text-[color:var(--color-muted)]">{country.territory}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold">{dict.common.identifiedMeasures}</dt>
                <dd className="mt-1 text-sm text-[color:var(--color-muted)]">{country.measuresCount}</dd>
              </div>
              <div className="border-t border-[color:var(--color-border)] pt-5 col-span-full">
                <dt className="text-sm font-semibold">{getUiCopy(locale).publishedCases}</dt>
                <dd className="mt-1 text-sm"><Link className="underline" href={mapFilterPath(locale, "country", country.name)}>{mapCases.filter((item) => normalizeFilterValue(item.country ?? "") === normalizeFilterValue(originalCountry?.name ?? country.name)).length}</Link></dd>
                <p className="mt-2 text-xs text-[color:var(--color-muted)]">{getUiCopy(locale).coverageNote}</p>
              </div>
            </dl>
          </div>
        </section>

        <section className="page-shell py-10">
          <CountryProfileSections profile={country} locale={locale} />
        </section>
        <EditorialDetails
          record={{ ...country, referenceRecords: country.referenceRecords?.filter((source) => source !== featuredVideo) }}
          locale={locale}
        />
        {countryReportPages[slug] && (
          <aside className="page-shell pb-10">
            <a className="flex items-center justify-between gap-4 rounded-lg bg-emerald-50 p-5 font-semibold text-emerald-900 hover:underline"
              href={`${regionalReportPdf}#page=${countryReportPages[slug]}`} target="_blank">
              {{ es: `Leé el análisis de ${country.name} en el Informe Regional RISE`, en: `Read the analysis of ${country.name} in the RISE Regional Report`, pt: `Leia a análise de ${country.name} no Relatório Regional RISE` }[locale]}
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          </aside>
        )}
      </main>
    </PublicChrome>
  );
}

export function RegionalReportPageView({ locale, currentPath }: PublicPageProps) {
  const dict = getDictionary(locale);
  const countries = getLocalizedCountries(locale);


  return (
    <PublicChrome locale={locale} currentPath={currentPath}>
      <main>
        <section className="rise-detail-hero bg-white">
          <div className="page-shell grid gap-8 py-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                {dict.report.eyebrow}
              </p>
              <h1 className="mt-2 text-4xl font-semibold">{dict.report.title}</h1>
              <p className="mt-4 whitespace-pre-line text-lg leading-8 text-[color:var(--color-muted)]">
                {dict.report.text}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={regionalReportPdf}
                  download
                  className="rise-action rounded-md bg-[color:var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
                >
                  {dict.report.downloadPdf}
                </a>
                <a
                  href={regionalReportPdf} target="_blank"
                  className="rise-action rounded-md border border-[color:var(--color-border)] px-4 py-2 text-sm font-semibold"
                >
                  {dict.report.readOnline}
                </a>
              </div>
            </div>
            <div className="rise-report-cover flex items-center justify-end rounded-lg">
              <Image
                src="/informes/portada-regional.jpg"
                alt={dict.report.coverAlt}
                width={564}
                height={790}
                sizes="(min-width: 1024px) 22rem, 100vw"
                className="h-auto w-full max-w-full object-contain lg:h-[clamp(16rem,36vw,30rem)] lg:w-auto lg:object-right"
              />
            </div>
          </div>
        </section>

        <section id="resumen" className="page-shell grid gap-8 py-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <h2 className="text-3xl font-semibold">{dict.report.summaryTitle}</h2>
            <p className="mt-4 text-sm leading-6 text-[color:var(--color-muted)]">
              {dict.report.summaryText}
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {reportFigures.map((finding) => (
              <article key={finding.page} className="flex flex-col items-start gap-3 rounded-lg border border-[color:var(--color-border)] bg-white p-4">
                <strong className="text-3xl text-[color:var(--color-primary)]">{finding.value}</strong>
                <p className="text-sm leading-6">{finding[locale]}</p>
                <a href={`${regionalReportPdf}#page=${finding.page}`} target="_blank" className="mt-auto text-sm font-semibold underline">
                  {{ es: "Ver pág.", en: "See p.", pt: "Ver pág." }[locale]} {finding.page}
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-[color:var(--color-border)] bg-white py-10">
          <div className="page-shell space-y-5">
            <h2 className="text-2xl font-semibold">{dict.report.linkedProfiles}</h2>
            <div className="flex flex-wrap gap-3">
              {countries.map((country) => (
                <Link
                  key={country.slug}
                  href={localizedPath(`/perfiles/${country.slug}`, locale)}
                  className="rise-action rounded-md border border-[color:var(--color-border)] px-4 py-2 text-sm font-semibold"
                >
                  <CountryLabel country={country.name} />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </PublicChrome>
  );
}

export function MethodologyPageView({ locale, currentPath }: PublicPageProps) {
  const dict = getDictionary(locale);
  const countries = getLocalizedCountries(locale);
  const content = getLocalizedContentLists(locale);

  return (
    <PublicChrome locale={locale} currentPath={currentPath}>
      <main className="page-shell space-y-10 py-10">
        <div className="rise-page-hero max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
            {dict.methodology.eyebrow}
          </p>
          <h1 className="mt-2 text-4xl font-semibold">{dict.methodology.title}</h1>
          <p className="mt-3 text-base leading-7 text-[color:var(--color-muted)]">
            {dict.methodology.text}
          </p>
        </div>

        <p className="rounded-lg border border-[color:var(--color-border)] bg-white p-5 text-sm leading-7">{{
          es: "RISE reúne casos documentados. La presencia de un caso no demuestra por sí sola que una intervención haya causado los resultados descritos. La ausencia de casos en un territorio no significa ausencia de iniciativas o de riesgo. Consulta las fuentes y sus fechas en cada ficha; el catálogo no es un censo ni una evaluación comparativa de los países.",
          en: "RISE brings together documented cases. A case does not by itself prove that an intervention caused the reported outcomes. An area without cases may still have initiatives or climate risks. Check the sources and dates on each record; this catalogue is neither a census nor a comparative assessment of countries.",
          pt: "O RISE reúne casos documentados. A presença de um caso não comprova por si só que uma intervenção tenha causado os resultados descritos. A ausência de casos em um território não significa ausência de iniciativas ou riscos. Consulte as fontes e datas de cada ficha; o catálogo não é um censo nem uma avaliação comparativa dos países.",
        }[locale]}</p>
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {content.methodologySteps.map((step, index) => (
            <article key={step.title} className="rounded-lg border border-[color:var(--color-border)] bg-white p-5">
              <p className="text-sm font-semibold text-[color:var(--color-primary)]">
                {dict.common.stage} {index + 1}
              </p>
              <h2 className="mt-2 text-xl font-semibold">{step.title}</h2>
              <p className="mt-3 text-sm leading-6 text-[color:var(--color-muted)]">{step.description}</p>
            </article>
          ))}
        </section>

        <section className="grid gap-8 rounded-lg border border-[color:var(--color-border)] bg-white p-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <h2 className="text-2xl font-semibold">{dict.methodology.criteriaTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-[color:var(--color-muted)]">
              {dict.methodology.criteriaText}
            </p>
          </div>
          <ul className="grid gap-3 text-sm leading-6 text-[color:var(--color-muted)]">
            {dict.methodology.criteria.map((item) => (
              <li key={item} className="rounded-md bg-[color:var(--color-surface-muted)] p-3">
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold">{dict.methodology.includedCountries}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {countries.map((country) => (
              <div key={country.slug} className="rounded-lg border border-[color:var(--color-border)] bg-white p-4">
                <h3 className="font-semibold">
                  <CountryLabel country={country.name} />
                </h3>
                <p className="mt-2 text-sm text-[color:var(--color-muted)]">{country.mainRisk}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </PublicChrome>
  );
}

export async function CasePageView({ locale, currentPath, slug }: PublicPageProps & { slug: string }) {
  const dict = getDictionary(locale);
  const [caseItem, originalStories] = await Promise.all([getCaseBySlug(slug), getPublishedStories()]);
  const item = localizeCase(caseItem, locale);

  if (!item) {
    notFound();
  }

  const cover = item.images.find((image) => image.isCover) ?? item.images[0];
  const caseRisk = getCaseRiskLabel(item, locale);
  const measureLabels = getCaseMeasureLabels(item);
  const relatedStory = getRelatedStoryForCase(item, originalStories.map((story) => localizeRecord(story, locale)));
  const classificationChips = [
    { href: mapFilterPath(locale, "risk", caseRisk), label: caseRisk, risk: true },
    ...measureLabels.map((label) => ({ href: mapFilterPath(locale, "measure", label), label, risk: false })),
  ];
  const baseSections = [
    [dict.case.measureSummary, item.shortDescription],
    [{ es: "Descripción completa", en: "Full description", pt: "Descrição completa" }[locale], item.fullDescription !== item.shortDescription ? item.fullDescription : null],
    [{ es: "Perfil de vulnerabilidad nacional", en: "National vulnerability profile", pt: "Perfil de vulnerabilidade nacional" }[locale], item.nationalVulnerabilityProfile],
    [dict.case.measureObjectives, item.objectives],
    [{ es: "Soluciones propuestas", en: "Proposed solutions", pt: "Soluções propostas" }[locale], item.proposedSolutions],
    [dict.case.beneficiaryCommunities, item.beneficiaryCommunities],
    [{ es: "Rol de la juventud", en: "Role of youth", pt: "Papel da juventude" }[locale], item.youthRole],
    [{ es: "Resultados obtenidos", en: "Results", pt: "Resultados obtidos" }[locale], item.results],
    [{ es: "Contacto con referente", en: "Contact", pt: "Contato" }[locale], item.contact],
  ].filter(([, value]) => value?.trim());
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: item.title,
    description: item.shortDescription,
    image: cover?.url,
    spatialCoverage: [item.country, item.region].filter(Boolean).join(", "),
  };

  return (
    <PublicChrome locale={locale} currentPath={currentPath}>
      <main className="rise-case-page pb-24 print:pb-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <TranslationNotice record={item} locale={locale} />
        <section className={`rise-detail-hero page-shell grid items-start gap-8 py-10 ${cover ? "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" : ""}`}>
          <div className="min-w-0 space-y-5">
            <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
              <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                {item.country?.trim() ? <CountryLabel country={item.country} /> : null}
                {item.country?.trim() ? <span aria-hidden="true">·</span> : null}
                <span>
                  {item.category.name} · {caseRisk}
                </span>
              </span>
            </p>
            <h1 className="break-words text-3xl font-semibold leading-tight sm:text-4xl">{item.title}</h1>
            <div className="min-w-0 space-y-5">
                <p className="text-lg leading-8 text-[color:var(--color-muted)]">
                  <LinkedText text={item.shortDescription} />
                </p>
                <div className="flex flex-wrap gap-2">
                  {classificationChips.map((chip) => (
                    <Link
                      key={`${chip.href}-${chip.label}`}
                      href={chip.href}
                      className={`rise-action inline-flex min-h-9 items-center rounded-full border px-3 py-1 text-sm font-semibold hover:underline ${chip.risk ? "border-amber-300 bg-amber-50 text-amber-900" : "border-emerald-300 bg-emerald-50 text-emerald-900"}`}
                    >
                      {chip.risk ? { es: "Amenaza", en: "Hazard", pt: "Ameaça" }[locale] : { es: "Medida", en: "Measure", pt: "Medida" }[locale]} · {chip.label}
                    </Link>
                  ))}
                </div>

            </div>
          </div>
              {cover ? (
                <Image
                  className="aspect-[4/3] w-full rounded-2xl object-cover lg:sticky lg:top-6"
                  src={cover.url}
                  alt={item.mediaMetadata?.alt ?? cover.altText}
                  width={960}
                  height={720}
                  priority
                  unoptimized
                />
              ) : null}
                <dl className="grid gap-x-10 gap-y-6 lg:col-span-full border-t border-[color:var(--color-border)] pt-5 text-sm sm:grid-cols-2">
                  {[
                    [getUiCopy(locale).problem, item.localClimateProblem || item.threat],
                    [getUiCopy(locale).action, item.proposedSolutions || item.measureType],
                    [getUiCopy(locale).place, [item.locality, item.region, item.country].filter(Boolean).join(", ")],
                    [getUiCopy(locale).stage, item.implementationStage],
                    [getUiCopy(locale).youthRole, item.youthRole],
                  ].filter((entry) => entry[1]?.trim()).map(([label, value]) => <div key={label}><dt className="font-semibold">{label}</dt><dd className="whitespace-pre-line text-[color:var(--color-muted)]"><LinkedText text={value ?? ""} /></dd></div>)}
                </dl>
        </section>
        <EditorialDetails record={item} locale={locale} />
        <CaseActions title={item.title} locale={locale} sourceUrl={item.referenceRecords?.find((source) => source.reviewed)?.url ?? item.sourceUrl} />
        <section className="page-shell pb-14">
          <div className="space-y-10">
            <aside className="rounded-2xl bg-[#eaf1ed] p-6 sm:p-8">
              <h2 className="text-xl font-semibold">{dict.case.classification}</h2>
              <dl className="mt-4 grid gap-x-8 gap-y-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
                {Boolean(item.locality?.trim() || item.region?.trim()) && <div>
                  <dt className="font-semibold">{dict.case.locality}</dt>
                  <dd className="text-[color:var(--color-muted)]">{item.locality?.trim() || item.region}</dd>
                </div>}
                {item.subnationalJurisdiction?.trim() ? <div><dt className="font-semibold">{ { es: "Jurisdicción subnacional", en: "Subnational jurisdiction", pt: "Jurisdição subnacional" }[locale]}</dt><dd><LinkedText text={item.subnationalJurisdiction} /></dd></div> : null}
                {item.country?.trim() ? <div>
                  <dt className="font-semibold">{dict.common.country}</dt>
                  <dd className="text-[color:var(--color-muted)]">
                    <CountryLabel country={item.country} fallback={dict.common.toComplete} />
                  </dd>
                </div> : null}
                {item.ecoregion?.trim() ? <div><dt className="font-semibold">{ { es: "Ecorregión", en: "Ecoregion", pt: "Ecorregião" }[locale]}</dt><dd><LinkedText text={item.ecoregion} /></dd></div> : null}
                {item.implementationDate?.trim() ? <div><dt className="font-semibold">{ { es: "Fecha de implementación", en: "Implementation date", pt: "Data de implementação" }[locale]}</dt><dd><LinkedText text={item.implementationDate} /></dd></div> : null}
                <div>
                  <dt className="font-semibold">{dict.case.threat}</dt>
                  <dd className="mt-1">
                    <Link
                      href={mapFilterPath(locale, "risk", caseRisk)}
                      className="rise-action inline-flex min-h-8 items-center rounded-full border border-[color:var(--color-primary)] px-3 py-1 text-xs font-semibold text-[color:var(--color-primary)] transition hover:bg-[color:var(--color-surface-muted)]"
                    >
                      {caseRisk}
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold">{dict.case.measureSector}</dt>
                  <dd className="mt-1 flex flex-wrap gap-2">
                    {measureLabels.map((label) => (
                      <Link
                        key={label}
                        href={mapFilterPath(locale, "measure", label)}
                        className="rise-action inline-flex min-h-8 items-center rounded-full border border-[color:var(--color-primary)] px-3 py-1 text-xs font-semibold text-[color:var(--color-primary)] transition hover:bg-[color:var(--color-surface-muted)]"
                      >
                        {label}
                      </Link>
                    ))}
                  </dd>
                </div>
                {item.scope?.trim() ? <div><dt className="font-semibold">{ { es: "Alcance", en: "Scope", pt: "Abrangência" }[locale]}</dt><dd><LinkedText text={item.scope} /></dd></div> : null}
                {item.sourceUrl?.trim() ? <div>
                  <dt className="font-semibold">{dict.case.source}</dt>
                  <dd className="text-[color:var(--color-muted)]">
                    {item.sourceUrl ? (
                      <a href={item.sourceUrl} className="text-[color:var(--color-primary)]">
                        {dict.case.viewSource}
                      </a>
                    ) : (
                      dict.common.toComplete
                    )}
                  </dd>
                </div> : null}
              </dl>
            </aside>

            <div className="space-y-10">
              {baseSections.length ? <section className="rise-case-reading">
                <h2 className="text-2xl font-semibold">{dict.case.baseInfo}</h2>
                <div className="rise-case-base-grid mt-6">
                  {baseSections.map(([title, value]) => <article key={title} className={`rise-case-base-block ${value === item.results ? "rise-case-base-block--results" : ""}`}><h3 className="text-lg font-semibold">{title}</h3><p className="whitespace-pre-line leading-8 text-[color:var(--color-muted)]"><LinkedText text={value ?? ""} /></p></article>)}
                </div>
              </section> : null}

              {relatedStory ? <section className="rounded-2xl bg-[#eaf1ed] p-6 sm:p-8">
                <p className="text-sm font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                  {dict.case.relatedStoryEyebrow}
                </p>
                <h2 className="mt-2 text-2xl font-semibold">
                  {relatedStory ? dict.case.relatedStoryTitle : dict.case.relatedStoryFallbackTitle}
                </h2>
                <p className="mt-3 text-sm leading-6 text-[color:var(--color-muted)]">
                  {relatedStory ? dict.case.relatedStoryText : dict.case.relatedStoryFallbackText}
                </p>
                {relatedStory ? (
                  <div className="mt-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[color:var(--color-primary)]">
                      <CountryLabel country={relatedStory.country} fallback={dict.common.latinAmerica} />
                    </p>
                    <h3 className="mt-2 text-lg font-semibold">{relatedStory.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[color:var(--color-muted)]">
                      {relatedStory.summary}
                    </p>
                    <Link
                      href={localizedPath(`/historias/${relatedStory.slug}`, locale)}
                      className="rise-action mt-4 inline-flex items-center gap-2 rounded-md bg-[color:var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
                    >
                      <BookOpen size={16} aria-hidden="true" />
                      {dict.case.viewRelatedStory}
                    </Link>
                  </div>
                ) : (
                  <Link
                    href={localizedPath("/historias", locale)}
                    className="rise-action mt-5 inline-flex items-center gap-2 rounded-md border border-[color:var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[color:var(--color-primary)]"
                  >
                    {dict.case.viewStories}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </section> : null}

              {[
                ["financing", item.financingType], ["problem", item.localClimateProblem], ["context", item.nationalSocioPoliticalContext], ["benefits", item.coBenefits], ["documents", item.downloadableDocuments],
                [dict.case.complementarySections[0], item.strategicAlliances],
                [dict.case.complementarySections[1], item.enablingFactors],
                [dict.case.complementarySections[2], item.scalability],
                [dict.case.complementarySections[3], item.longTermSustainability],
              ].some((entry) => entry[1]?.trim()) ? <section className="rise-case-reading rounded-2xl bg-white p-6 sm:p-8">
                <h2 className="text-2xl font-semibold">{dict.case.complementaryInfo}</h2>
                <div className="mt-6 space-y-7">
                  {[
                    [{ es: "Tipo de financiamiento", en: "Funding type", pt: "Tipo de financiamento" }[locale], item.financingType],
                    [{ es: "Problemática climática local", en: "Local climate problem", pt: "Problema climático local" }[locale], item.localClimateProblem],
                    [{ es: "Contexto socio-político nacional", en: "National sociopolitical context", pt: "Contexto sociopolítico nacional" }[locale], item.nationalSocioPoliticalContext],
                    [{ es: "Alianzas estratégicas", en: "Strategic alliances", pt: "Alianças estratégicas" }[locale], item.strategicAlliances],
                    [{ es: "Factores habilitantes y condicionantes", en: "Enabling and limiting factors", pt: "Fatores facilitadores e limitantes" }[locale], item.enablingFactors],
                    [{ es: "Co-beneficios", en: "Co-benefits", pt: "Cobenefícios" }[locale], item.coBenefits],
                    [{ es: "Escalabilidad", en: "Scalability", pt: "Escalabilidade" }[locale], item.scalability],
                    [{ es: "Sostenibilidad en el tiempo", en: "Long-term sustainability", pt: "Sustentabilidade a longo prazo" }[locale], item.longTermSustainability],
                    [{ es: "Documentos descargables + referencias bibliográficas", en: "Documents and references", pt: "Documentos e referências" }[locale], item.downloadableDocuments],
                  ].filter((entry) => entry[1]?.trim()).map(([title, value]) => <article key={title} className="rise-case-reading-block"><h3 className="font-semibold">{title}</h3><p className="mt-2 whitespace-pre-line text-sm leading-6"><LinkedText text={value ?? ""} /></p></article>)}
                </div>
              </section> : null}
            </div>
          </div>
        </section>
      </main>
    </PublicChrome>
  );
}
