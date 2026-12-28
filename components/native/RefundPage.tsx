import type { NativeRouteProps } from "@/components/native/registry";
import { SimplePage } from "@/components/native/SimplePage";

const SECTION_IDS = [
  "what-to-send",
  "what-can-be-reviewed",
  "cancel-is-separate",
  "what-stays-on-the-device",
  "who-reviews-it",
] as const;

export function RefundPage(props: NativeRouteProps) {
  return <SimplePage {...props} sectionIds={SECTION_IDS} />;
}
