import { ChatCard } from "@/components/native/ChatCard";
import { PageBody } from "@/components/native/PageBody";
import { PageShell } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "@/components/native/registry";
import { uiStringsFor } from "@/lib/ui-strings";

export function AiSoulmatePage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor(config.language);
  return (
    <PageShell config={config} currentPath="/ai-soulmate/">
      <section className="night-screen" id="tool" aria-labelledby="soul-title">
        <h1 id="soul-title">{content.h1}</h1>
        <ChatCard strings={strings} mode="soulmate" />
      </section>
      <PageBody content={content} toolHref="/ai-soulmate/#tool" toolLabel={strings.backToChat} />
    </PageShell>
  );
}
