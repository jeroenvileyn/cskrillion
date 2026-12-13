import { tierInfo } from "../../shared/tiers";
import type { TierKey } from "../../shared/types";

export function TierTag({ tier, big = false }: { tier: TierKey | "miss"; big?: boolean }) {
  return (
    <span className={big ? "tier-tag big" : "tier-tag"} data-tier={tier}>
      {tierInfo(tier).name}
    </span>
  );
}
