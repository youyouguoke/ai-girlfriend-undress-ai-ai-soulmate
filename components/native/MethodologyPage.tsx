import type { NativeRouteProps } from "@/components/native/registry";
import { SimplePage } from "@/components/native/SimplePage";

const SECTION_IDS = ["what-is-saved", "what-is-refused", "where-data-stays"] as const;

export function MethodologyPage(props: NativeRouteProps) {
  return <SimplePage {...props} sectionIds={SECTION_IDS} displayTitle />;
}
