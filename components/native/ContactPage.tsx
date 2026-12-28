import { ContactForm } from "@/components/native/ContactForm";
import { SimplePage } from "@/components/native/SimplePage";
import type { NativeRouteProps } from "@/components/native/registry";
import { uiStringsFor } from "@/lib/ui-strings";

const SECTION_IDS = ["what-to-include", "cannot-help"] as const;

export function ContactPage(props: NativeRouteProps) {
  const strings = uiStringsFor(props.config.language);
  return (
    <SimplePage {...props} sectionIds={SECTION_IDS}>
      <ContactForm strings={strings} />
    </SimplePage>
  );
}
