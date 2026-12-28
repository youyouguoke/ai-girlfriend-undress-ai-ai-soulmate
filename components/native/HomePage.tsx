import { ChatCard } from "@/components/native/ChatCard";
import { PageBody } from "@/components/native/PageBody";
import { PageShell } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "@/components/native/registry";
import { uiStringsFor } from "@/lib/ui-strings";

export function HomePage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor(config.language);
  return (
    <PageShell config={config} currentPath="/">
      <section className="night-screen" id="tool" aria-labelledby="home-title">
        <h1 id="home-title">{content.h1}</h1>
        <ChatCard strings={strings} mode="girlfriend" />
      </section>
      <PageBody content={content} toolHref="/#tool" toolLabel={strings.backToChat} />
    </PageShell>
  );
}
