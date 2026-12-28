import { ContactForm } from "@/components/native/ContactForm";
import { SimplePage } from "@/components/native/SimplePage";
import type { NativeRouteProps } from "@/components/native/registry";
import { uiStringsFor } from "@/lib/ui-strings";

export function ContactPage(props: NativeRouteProps) {
  const strings = uiStringsFor(props.config.language);
  return (
    <SimplePage {...props}>
      <ContactForm strings={strings} />
    </SimplePage>
  );
}
