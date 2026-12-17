import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Clock, MapPin } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Container } from "@/components/site/container";
import { FacilityTabs } from "@/components/facilities/facility-tabs";
import { Reveal } from "@/components/motion/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { FACILITY_SECTIONS } from "@/data/facilities";
import { pickText } from "@/data/hotels";
import { breadcrumbLd } from "@/lib/seo";

type Params = Promise<{ locale: string; section: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return FACILITY_SECTIONS.map((s) => ({ section: s.id }));
}

const findSection = (id: string) => FACILITY_SECTIONS.find((s) => s.id === id);

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, section: id } = await params;
  const section = findSection(id);
  if (!section) return {};
  return {
    title: `호짬 리조트 ${pickText(section.title, locale)}`,
    description: pickText(section.description, locale),
    alternates: { canonical: `/facilities/${section.id}` },
  };
}

export default async function FacilitySectionPage({ params }: { params: Params }) {
  const { locale, section: id } = await params;
  setRequestLocale(locale);
  const section = findSection(id);
  if (!section) notFound();
  const t = await getTranslations({ locale, namespace: "facilities" });
  const text = (value: Parameters<typeof pickText>[0]) => pickText(value, locale);
  const path = `/facilities/${section.id}`;

  return (
    <Container className="py-12 sm:py-20">
      <JsonLd
        data={breadcrumbLd([
          { name: "홈", path: "/" },
          { name: "리조트 시설", path: "/casino" },
          { name: text(section.title), path },
        ])}
      />
      <FacilityTabs current={path} locale={locale} />

      <Reveal>
        <h1 className="mt-10 text-3xl font-semibold text-fg sm:text-4xl">{text(section.title)}</h1>
        <p className="mt-3 max-w-2xl break-keep text-sm leading-relaxed text-fg-muted sm:text-base">
          {text(section.description)}
        </p>
      </Reveal>

      <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {section.items.map((item) => (
          <li
            key={`${item.name.en}-${item.place.en}`}
            className="overflow-hidden rounded-2xl border border-border bg-bg-elevated"
          >
            <div className="relative aspect-[16/10] w-full bg-bg-elevated-2">
              {item.image ? (
                <Image
                  src={item.image}
                  alt={`${text(item.name)} (${text(item.place)})`}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              ) : (
                <p className="flex h-full items-center justify-center text-xs text-fg-subtle">{t("photoPending")}</p>
              )}
            </div>
            <div className="p-5">
              {item.kind && <p className="text-xs font-medium text-accent">{text(item.kind)}</p>}
              <h2 className="mt-1 text-base font-semibold text-fg">{text(item.name)}</h2>
              <p className="mt-3 flex items-start gap-2 text-sm text-fg-muted">
                <MapPin size={15} aria-hidden className="mt-0.5 shrink-0 text-fg-subtle" />
                {text(item.place)}
              </p>
              <p className="mt-1.5 flex items-start gap-2 text-sm text-fg-muted">
                <Clock size={15} aria-hidden className="mt-0.5 shrink-0 text-fg-subtle" />
                <span className="break-keep">{text(item.hours)}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-10 break-keep text-xs text-fg-subtle">{t("hoursNote")}</p>
    </Container>
  );
}
