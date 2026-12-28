import type { NativeRouteProps } from "@/components/native/registry";
import { SimplePage } from "@/components/native/SimplePage";

const SECTION_IDS = ["who-may-use", "other-pages"] as const;

export function TermsPage(props: NativeRouteProps) {
  return <SimplePage {...props} sectionIds={SECTION_IDS} />;
}
