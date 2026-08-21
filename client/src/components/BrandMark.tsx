/**
 * Morning Paper Care: a large, calm brand marker anchors clear daily navigation.
 */
import { ASSET_URLS } from "@/lib/medicine";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand-mark" aria-label="PillPoint home">
      <img src={ASSET_URLS.logo} alt="" className="brand-logo" />
      {!compact && (
        <div>
          <div className="brand-name">PillPoint</div>
          <div className="brand-subtitle">your daily medicine companion</div>
        </div>
      )}
    </div>
  );
}
