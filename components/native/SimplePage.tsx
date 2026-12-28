import type { ReactNode } from "react";
import { PageBody } from "@/components/native/PageBody";
import { PageShell } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "@/components/native/registry";

export function SimplePage({ content, config, route, children }: NativeRouteProps & { children?: ReactNode }) {
  return (
    <PageShell config={config} currentPath={route.path}>
      <article className="reading-page">
        <h1>{content.h1}</h1>
        <PageBody content={content} toolHref="/#tool" toolLabel="Send a message">
          {children}
        </PageBody>
      </article>
    </PageShell>
  );
}
