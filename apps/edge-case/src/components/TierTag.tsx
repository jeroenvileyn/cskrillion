import { tierInfo } from "@shared/edge-case/tiers";
import type { TierKey } from "@shared/edge-case/types";

export function TierTag({ tier, big = false }: { tier: TierKey | "miss"; big?: boolean }) {
  return (
    <span className={big ? "tier-tag big" : "tier-tag"} data-tier={tier}>
      {tierInfo(tier).name}
    </span>
  );
}
