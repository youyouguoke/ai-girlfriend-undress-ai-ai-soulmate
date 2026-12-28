import type { ReactNode } from "react";
import { PageBody } from "@/components/native/PageBody";
import { PageShell } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "@/components/native/registry";

export function SimplePage({
  content,
  config,
  route,
  children,
  sectionIds,
  displayTitle = false,
}: NativeRouteProps & { children?: ReactNode; sectionIds: readonly string[]; displayTitle?: boolean }) {
  const ordered = sectionIds
    .map((id) => (content.sections ?? []).find((section) => section.id === id))
    .filter((section): section is NonNullable<typeof section> => Boolean(section));
  return (
    <PageShell config={config} currentPath={route.path}>
      <article className="reading-page">
        <h1 className={displayTitle ? "text-display" : undefined}>{content.h1}</h1>
        <PageBody content={{ ...content, sections: ordered }} toolHref="/#tool" toolLabel="Send a message">
          {children}
        </PageBody>
      </article>
    </PageShell>
  );
}
