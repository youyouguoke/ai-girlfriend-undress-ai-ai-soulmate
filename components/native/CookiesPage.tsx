import type { NativeRouteProps } from "@/components/native/registry";
import { SimplePage } from "@/components/native/SimplePage";

export function CookiesPage(props: NativeRouteProps) {
  return <SimplePage {...props} sectionIds={["cookies", "non-affiliation"]} />;
}
