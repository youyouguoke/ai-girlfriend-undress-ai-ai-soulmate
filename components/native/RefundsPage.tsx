import type { NativeRouteProps } from "@/components/native/registry";
import { SimplePage } from "@/components/native/SimplePage";

const SECTION_IDS = ["cancel-renewal", "when-refunded"] as const;

export function RefundsPage(props: NativeRouteProps) {
  return <SimplePage {...props} sectionIds={SECTION_IDS} />;
}
