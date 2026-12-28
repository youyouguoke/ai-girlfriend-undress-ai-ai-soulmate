import type { NativeRouteProps } from "@/components/native/registry";
import { SimplePage } from "@/components/native/SimplePage";

const SECTION_IDS = ["what-the-site-receives", "your-requests"] as const;

export function PrivacyPage(props: NativeRouteProps) {
  return <SimplePage {...props} sectionIds={SECTION_IDS} />;
}
