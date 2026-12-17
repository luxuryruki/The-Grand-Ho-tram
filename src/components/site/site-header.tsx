"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { useConsult } from "@/components/consult/consult-provider";
import { CONSULT_ENABLED, ENGLISH_ENABLED } from "@/lib/features";
import { KAKAO_CHAT_URL } from "@/lib/contact";
import { BrandMark } from "./brand-mark";
import { Container } from "./container";
import { cn } from "@/lib/utils";

// 메뉴는 모바일에서도 한 줄에 들어가도록 5개로 유지합니다. 홈은 로고로 갑니다.
const NAV_LINKS = [
  { href: "/hotels", key: "hotels", match: ["/hotels"] },
  { href: "/golf", key: "golf", match: ["/golf"] },
  // 리조트 시설은 카지노 페이지부터 보여 주고, 다른 시설은 페이지 위쪽 버튼으로 옮겨 갑니다.
  { href: "/casino", key: "facilities", match: ["/casino", "/facilities"] },
  { href: "/guide", key: "guide", match: ["/guide"] },
  { href: "/events", key: "events", match: ["/events"] },
] as const;

export function SiteHeader() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const consult = useConsult();

  function switchLocale(nextLocale: string) {
    router.replace(pathname, { locale: nextLocale });
  }

  const links = NAV_LINKS.map((item) => {
    const active = item.match.some((path) => pathname === path || pathname.startsWith(`${path}/`));
    return (
      <Link
        key={item.key}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "py-2 transition-colors duration-200 hover:text-fg",
          active ? "font-medium text-accent" : "text-fg-muted"
        )}
      >
        {t(item.key)}
      </Link>
    );
  });
  const consultButton = CONSULT_ENABLED && (
    <button type="button" onClick={consult.open} className="py-2 text-fg-muted transition-colors hover:text-fg">
      {t("consult")}
    </button>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/80 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-3 lg:h-20">
        <Link href="/" aria-label="The Concierge Ho Tram" className="flex shrink-0 items-center">
          <BrandMark />
        </Link>

        <nav className="hidden items-center gap-6 whitespace-nowrap text-sm lg:flex xl:gap-8">
          {links}
          {consultButton}
        </nav>

        <div className="flex items-center gap-3 whitespace-nowrap">
          <a
            href={KAKAO_CHAT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg transition-opacity hover:opacity-90 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            {t("concierge")}
          </a>
          {ENGLISH_ENABLED && <LocaleSwitch locale={locale} onSwitch={switchLocale} />}
        </div>
      </Container>

      {/* 좁은 화면에서는 로고 아래 줄에 메뉴를 모두 펼쳐 둡니다. */}
      <nav className="border-t border-border lg:hidden">
        <Container className="flex h-11 items-center justify-between whitespace-nowrap text-[13px] sm:justify-center sm:gap-10 sm:text-sm">
          {links}
          {consultButton}
        </Container>
      </nav>
    </header>
  );
}

function LocaleSwitch({
  locale,
  onSwitch,
}: {
  locale: string;
  onSwitch: (locale: string) => void;
}) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-border p-1">
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => onSwitch(l)}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-medium uppercase tracking-wide transition-colors duration-200",
            locale === l
              ? "bg-accent text-accent-fg"
              : "text-fg-muted hover:text-fg"
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
