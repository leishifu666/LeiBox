"use client";

import { LayoutGrid, List, Search, X } from "lucide-react";
import { useQueryState } from "nuqs";
import Link from "next/link";
import { memo, useMemo, type Ref } from "react";
import { InteractionPreview } from "@/components/common/interaction-preview";
import { T, useLanguage } from "@/components/common/language-provider";
import { PreviewVideo } from "@/components/common/preview-video";
import { COMPONENT_CATALOG_GROUPS, type CatalogEntry } from "@/data/component-catalog";
import { COMPONENT_CATEGORY_LABELS, componentCategories } from "@/data/component-categories";
import { useComponentCategory } from "@/hooks/use-component-category";
import { translateText } from "@/lib/i18n/translate";
import { usesViewportMotionPlayback } from "@/lib/site-motion";
import { useCatalogMotion } from "./use-catalog-motion";

function matches(entry: CatalogEntry, words: string[]) {
  if (!words.length) return true;
  const terms = [entry.name, translateText(entry.name, "zh"), entry.description, translateText(entry.description, "zh"),
    entry.kind === "interaction" ? entry.keywords : "", entry.href.split("/").pop()];
  const text = terms.join(" ").toLowerCase();
  return words.every(word => text.includes(word));
}

// Switching the parent list's layout must not re-render every live preview.
const CatalogCard = memo(function CatalogCard({ component, category, motionLayout }: {
  component: CatalogEntry;
  category: string | null;
  motionLayout?: string;
}) {
  const Heading = category ? "h2" : "h3";
  const { href, name, description } = component;
  const { primary } = componentCategories(href);
  const whitePreview = component.kind === "interaction" && usesViewportMotionPlayback(component.slug);
  return (
    <li data-preview-card data-component-card={href} data-component-doc-layout={motionLayout} className="group relative min-w-0">
      <div className={`relative flex aspect-4/3 shrink-0 items-center justify-center overflow-hidden rounded-xl ${whitePreview ? "bg-white" : "bg-[#f4f4f4]"}`}>
        {component.kind === "interaction" ? (
          <InteractionPreview
            slug={component.slug}
            poster={component.preview}
            source={component.sourceFile ? `/motion/${component.slug}.html` : undefined}
            width={component.canvasWidth}
            height={component.canvasHeight}
          />
        ) : (
          <PreviewVideo src={component.video} className="absolute inset-0 size-full object-cover" />
        )}
      </div>
      <Link prefetch={false} href={href} className="block min-w-0 after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4">
        <Heading className="font-medium"><T>{name}</T></Heading>
        <p className="mt-1 text-sm leading-6 text-muted-foreground [.catalog-grid_&]:sr-only"><T>{description}</T></p>
        {category && primary !== category && (
          <span className="mt-1 block text-xs text-muted-foreground">
            <T>Main category</T> · <T>{COMPONENT_CATEGORY_LABELS.get(primary)}</T>
          </span>
        )}
      </Link>
    </li>
  );
});

export function ComponentCatalogView({ motionLayouts: groups }: { motionLayouts: [string, string[]][] }) {
  const motionLayouts = useMemo(() => Object.fromEntries(
    groups.flatMap(([layout, slugs]) => slugs.map(slug => [slug, layout] as const))
  ), [groups]);
  const [category] = useComponentCategory();
  const group = COMPONENT_CATALOG_GROUPS.find(({ id }) => id === category);
  const [filter, setFilter] = useQueryState("q", { defaultValue: "" });
  const [view, setView] = useQueryState("view");
  const list = view === "list";
  const query = filter.toLowerCase().trim();
  const words = query ? query.split(/\s+/) : [];
  const { root, capture } = useCatalogMotion(list, query, category);

  function switchLayout(next: boolean) {
    if (list === next) return;
    capture();
    void setView(next ? "list" : null);
  }

  function filterCards(value: string) {
    if (value.toLowerCase().trim() !== query) capture();
    void setFilter(value || null);
  }

  const sections = (group ? [group] : COMPONENT_CATALOG_GROUPS).map(({ id, label, entries, primary }) => ({
    id, label, entries: (group ? entries : primary).filter(entry => matches(entry, words)),
  })).filter(section => section.entries.length);

  return <CatalogContents root={root} sections={sections} group={group} list={list} filter={filter}
    switchLayout={switchLayout} filterCards={filterCards} motionLayouts={motionLayouts} />;
}

type CatalogGroup = (typeof COMPONENT_CATALOG_GROUPS)[number];

/** The homepage shows the first rows without binding the demo to the visitor's URL. */
export function CatalogContents({ root, sections, group, list = false, filter = "", switchLayout, filterCards, motionLayouts }: {
  root?: Ref<HTMLElement>;
  sections: Pick<CatalogGroup, "id" | "label" | "entries">[];
  group?: CatalogGroup;
  list?: boolean;
  filter?: string;
  switchLayout?: (list: boolean) => void;
  filterCards?: (filter: string) => void;
  motionLayouts?: Record<string, string | undefined>;
}) {
  const { t } = useLanguage();
  return (
    <section ref={root} id="interaction" className="scroll-mt-24" aria-labelledby="components-title">
      <h1 id="components-title" aria-live="polite"><T>{group?.label ?? "Component library"}</T></h1>
      <div className="catalog-tools">
        <div className="catalog-switch" role="group" aria-label={t("Layout")} data-list={list}
          onKeyDown={event => {
            if (event.altKey || event.ctrlKey || event.metaKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
            event.preventDefault();
            const next = event.key === "ArrowRight";
            event.currentTarget.querySelectorAll("button")[Number(next)].focus({ preventScroll: true });
            switchLayout?.(next);
          }}>
          <button type="button" aria-label={t("Grid view")} aria-pressed={!list} onClick={() => switchLayout?.(false)}>
            <LayoutGrid size={14} aria-hidden /><span>{t("Grid view")}</span>
          </button>
          <button type="button" aria-label={t("List view")} aria-pressed={list} onClick={() => switchLayout?.(true)}>
            <List size={16} aria-hidden /><span>{t("List view")}</span>
          </button>
        </div>
        <div className="catalog-filter">
          <Search size={16} aria-hidden />
          <input type="search" value={filter} placeholder={t("Filter components")} aria-label={t("Filter components")}
            readOnly={!filterCards} onChange={event => filterCards?.(event.target.value)} />
          {filter && <button type="button" aria-label={t("Clear filter")} onClick={event => {
            event.currentTarget.parentElement?.querySelector("input")?.focus();
            filterCards?.("");
          }}><X size={15} aria-hidden /></button>}
        </div>
      </div>
      {!sections.length && <p className="py-16 text-center text-muted-foreground" role="status">{t("No results")}</p>}
      {sections.map(({ id, label, entries }) => (
        <div className="catalog-section" key={id}>
          {!group && <h2 data-catalog-section id={id}><T>{label}</T></h2>}
          <ul className={list ? "catalog-list" : "catalog-grid"}>
            {entries.map(component => (
              <CatalogCard key={component.href} component={component} category={group?.id ?? null}
                motionLayout={component.kind === "interaction" ? motionLayouts?.[component.slug] : undefined} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
