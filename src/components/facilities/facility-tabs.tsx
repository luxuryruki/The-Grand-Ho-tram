import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { FACILITY_MENU } from "@/data/facilities";
import { pickText } from "@/data/hotels";

/** 리조트 시설 페이지들(카지노 포함) 위쪽에 두는 이동 버튼 줄. current는 지금 페이지의 주소입니다. */
export function FacilityTabs({ current, locale }: { current: string; locale: string }) {
  const t = useTranslations("facilities");

  return (
    <nav aria-label={t("sectionNav")} className="flex flex-wrap gap-2 text-sm">
      {FACILITY_MENU.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.href === current ? "page" : undefined}
          className={`rounded-full border px-4 py-2 transition-colors ${
            item.href === current
              ? "border-accent bg-accent text-accent-fg"
              : "border-border text-fg-muted hover:border-accent hover:text-fg"
          }`}
        >
          {pickText(item.label, locale)}
        </Link>
      ))}
    </nav>
  );
}
