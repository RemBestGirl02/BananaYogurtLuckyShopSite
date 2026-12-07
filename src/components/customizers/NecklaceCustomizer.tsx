import { useState } from 'react';
import { formatCurrency } from '../../shared/pricing';
import type { NecklaceConfig, ProductOptionRecord, StoreSettings } from '../../shared/types';
import { DisabledOptionNotice } from './DisabledOptionNotice';

interface NecklaceCustomizerProps {
  config: NecklaceConfig;
  options: ProductOptionRecord[];
  settings: StoreSettings;
  activeZone: 'pendant' | 'chain' | 'keepsake';
  onSelectZone: (zone: 'pendant' | 'chain' | 'keepsake') => void;
  onChange: (patch: Partial<NecklaceConfig>) => void;
}

function PendantSilhouetteIcon({ pendantKey }: { pendantKey: string }) {
  switch (pendantKey) {
    case 'botanical_locket':
      return (
        <svg width="28" height="32" viewBox="0 0 28 32" className="shrink-0 text-[#D64572]" aria-hidden="true">
          <circle cx="14" cy="4" r="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <ellipse cx="14" cy="18" rx="8" ry="11" fill="#FFF0F4" stroke="currentColor" strokeWidth="1.5" />
          <ellipse cx="14" cy="18" rx="4.5" ry="7" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
        </svg>
      );
    case 'teardrop_cabochon':
      return (
        <svg width="28" height="32" viewBox="0 0 28 32" className="shrink-0 text-[#D64572]" aria-hidden="true">
          <circle cx="14" cy="4" r="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M 14 7 C 21 15 22 28 14 28 C 6 28 7 15 14 7 Z" fill="#FFF0F4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'heart_medallion':
      return (
        <svg width="28" height="32" viewBox="0 0 28 32" className="shrink-0 text-[#D64572]" aria-hidden="true">
          <circle cx="14" cy="4" r="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M 14 27 C 6 21 5 12 10 10 C 12.5 9 14 11.5 14 12.5 C 14 11.5 15.5 9 18 10 C 23 12 22 21 14 27 Z"
            fill="#FFF0F4"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'minimalist_bar':
      return (
        <svg width="28" height="32" viewBox="0 0 28 32" className="shrink-0 text-[#D64572]" aria-hidden="true">
          <circle cx="14" cy="4" r="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <rect x="11" y="7" width="6" height="21" rx="2.5" fill="#FFF0F4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    default:
      return (
        <svg width="28" height="32" viewBox="0 0 28 32" className="shrink-0 text-[#D64572]" aria-hidden="true">
          <circle cx="14" cy="4" r="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="14" cy="18" r="10" fill="#FFF0F4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
  }
}

export function NecklaceCustomizer({
  config,
  options,
  settings,
  activeZone,
  onSelectZone,
  onChange,
}: NecklaceCustomizerProps) {
  const [keepsakeFilter, setKeepsakeFilter] = useState<'all' | 'materials_only'>('all');

  const byGroup = (groupKey: string) =>
    options.filter((o) => o.productSlug === 'necklace' && o.groupKey === groupKey);

  const pendants = byGroup('pendant');
  const chainMaterials = byGroup('chain_material');
  const chainLengths = byGroup('chain_length');
  const allKeepsakeInfills = byGroup('keepsake_infill');
  const keepsakeInfills =
    keepsakeFilter === 'materials_only'
      ? allKeepsakeInfills.filter((o) => Boolean(o.requiresMaterial))
      : allKeepsakeInfills;

  const selectedPendant = pendants.find((o) => o.optionKey === config.pendant);
  const selectedMaterial = chainMaterials.find((o) => o.optionKey === config.chainMaterial);
  const selectedLength = chainLengths.find((o) => o.optionKey === config.chainLength);
  const selectedKeepsake = allKeepsakeInfills.find((o) => o.optionKey === config.keepsakeInfill);

  return (
    <div className="space-y-7">
      {/* Interactive Preview Zone Selector */}
      <div className="bg-white border-2 border-[#F3D9E2] rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-medium text-[#7A5C6B]">
          Click the pendant or silver chain in the live preview to highlight sections:
        </div>
        <div className="inline-flex items-center gap-1 p-1 bg-[#FFF0F4] rounded-full border-2 border-[#F4D5DF]">
          {(
            [
              { key: 'pendant', label: 'Pendant' },
              { key: 'chain', label: '925 Chain' },
              { key: 'keepsake', label: 'Keepsake' },
            ] as const
          ).map((z) => (
            <button
              key={z.key}
              type="button"
              onClick={() => onSelectZone(z.key)}
              className={`px-3 py-1 text-[11px] font-semibold rounded-full transition-colors cursor-pointer ${
                activeZone === z.key
                  ? 'bg-[#D64572] text-white shadow-xs'
                  : 'text-[#7A5C6B] hover:text-[#3E2733]'
              }`}
            >
              {z.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Pendant Silhouette Gallery */}
      <section
        className={`space-y-2.5 rounded-3xl transition-colors ${
          activeZone === 'pendant' ? 'ring-2 ring-[#E58AA6] p-3.5 bg-[#FFF0F4]/45' : ''
        }`}
      >
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            1. Pendant Silhouette
          </span>
          {selectedPendant && (
            <span className="text-xs font-medium text-[#3E2733]">{selectedPendant.label}</span>
          )}
        </div>
        <DisabledOptionNotice selectedOption={selectedPendant} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {pendants.map((opt) => {
            const isSelected = opt.optionKey === config.pendant;
            const isDisabled = !opt.enabled;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => {
                  if (isDisabled) return;
                  onSelectZone('pendant');
                  onChange({ pendant: opt.optionKey });
                }}
                aria-pressed={isSelected}
                className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 transition-colors ${
                  isSelected
                    ? isDisabled
                      ? 'border-[#D98A1A] bg-[#FFF4D4]'
                      : 'border-[#D64572] bg-[#FFF0F4]'
                    : isDisabled
                    ? 'border-[#F3D9E2] bg-[#FFF9F0] opacity-55 cursor-not-allowed'
                    : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6] cursor-pointer'
                }`}
              >
                <PendantSilhouetteIcon pendantKey={opt.optionKey} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[#3E2733]">{opt.label}</div>
                  <div className="text-xs text-[#7A5C6B] mt-0.5">{opt.description}</div>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#7A5C6B] shrink-0">
                  {opt.priceDeltaCents > 0
                    ? `+${formatCurrency(opt.priceDeltaCents, settings.currency)}`
                    : 'Included'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Silver Chain Metal & Adjustable Drop Length */}
      <section
        className={`space-y-3 rounded-3xl transition-colors ${
          activeZone === 'chain' ? 'ring-2 ring-[#E58AA6] p-3.5 bg-[#FFF0F4]/45' : ''
        }`}
      >
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            2. Silver Chain &amp; Adjustable Length
          </span>
          {selectedLength && (
            <span className="text-xs font-medium text-[#3E2733]">{selectedLength.label}</span>
          )}
        </div>
        <DisabledOptionNotice selectedOption={selectedMaterial} />
        <DisabledOptionNotice selectedOption={selectedLength} />

        <div className="grid grid-cols-1 gap-2">
          {chainMaterials.map((opt) => {
            const isSelected = opt.optionKey === config.chainMaterial;
            const isDisabled = !opt.enabled;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => {
                  if (isDisabled) return;
                  onSelectZone('chain');
                  onChange({ chainMaterial: opt.optionKey });
                }}
                aria-pressed={isSelected}
                className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'border-[#D64572] bg-[#FFF0F4]'
                    : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6] cursor-pointer'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-[#3E2733]">{opt.label}</div>
                  <div className="text-xs text-[#7A5C6B]">{opt.description}</div>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#7A5C6B]">
                  {opt.priceDeltaCents > 0
                    ? `+${formatCurrency(opt.priceDeltaCents, settings.currency)}`
                    : 'Included'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {chainLengths.map((opt) => {
            const isSelected = opt.optionKey === config.chainLength;
            const isDisabled = !opt.enabled;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => {
                  if (isDisabled) return;
                  onSelectZone('chain');
                  onChange({ chainLength: opt.optionKey });
                }}
                aria-pressed={isSelected}
                className={`p-3 rounded-2xl border-2 text-left transition-colors ${
                  isSelected
                    ? isDisabled
                      ? 'border-[#D98A1A] bg-[#FFF4D4]'
                      : 'border-[#D64572] bg-[#FFF0F4]'
                    : isDisabled
                    ? 'border-[#F3D9E2] bg-[#FFF9F0] opacity-55 cursor-not-allowed'
                    : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6] cursor-pointer'
                }`}
              >
                <div className="text-sm font-semibold text-[#3E2733]">{opt.optionKey}</div>
                <div className="text-[11px] text-[#7A5C6B] mt-0.5 leading-snug">{opt.description}</div>
                <div className="text-xs font-mono tabular-nums font-medium text-[#3E2733] mt-1.5">
                  {opt.priceDeltaCents > 0
                    ? `+${formatCurrency(opt.priceDeltaCents, settings.currency)}`
                    : 'Included'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Keepsake Preservation Inlay */}
      <section
        className={`space-y-2.5 rounded-3xl transition-colors ${
          activeZone === 'keepsake' ? 'ring-2 ring-[#E58AA6] p-3.5 bg-[#FFF0F4]/45' : ''
        }`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            3. Keepsake Preservation Inlay
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setKeepsakeFilter((prev) =>
                  prev === 'all' ? 'materials_only' : 'all'
                )
              }
              className="text-[11px] font-semibold text-[#D64572] underline hover:text-[#B9325E] cursor-pointer"
            >
              {keepsakeFilter === 'all'
                ? 'Show Fur / Ashes / Confetti Only'
                : 'Show All Finishes'}
            </button>
            {selectedKeepsake && (
              <span className="text-xs font-medium text-[#3E2733]">· {selectedKeepsake.label}</span>
            )}
          </div>
        </div>
        <DisabledOptionNotice selectedOption={selectedKeepsake} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {keepsakeInfills.map((opt) => {
            const isSelected = opt.optionKey === config.keepsakeInfill;
            const isDisabled = !opt.enabled;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => {
                  if (isDisabled) return;
                  onSelectZone('keepsake');
                  onChange({ keepsakeInfill: opt.optionKey });
                }}
                aria-pressed={isSelected}
                className={`p-3.5 rounded-2xl border-2 text-left flex items-start justify-between gap-3 transition-colors ${
                  isSelected
                    ? isDisabled
                      ? 'border-[#D98A1A] bg-[#FFF4D4]'
                      : 'border-[#D64572] bg-[#FFF0F4]'
                    : isDisabled
                    ? 'border-[#F3D9E2] bg-[#FFF9F0] opacity-55 cursor-not-allowed'
                    : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6] cursor-pointer'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-[#3E2733]">{opt.label}</div>
                  <div className="text-xs text-[#7A5C6B] mt-0.5 leading-snug">{opt.description}</div>
                  {opt.requiresMaterial && (
                    <div className="text-[11px] font-semibold text-[#B86E10] mt-1">
                      Requires customer {opt.requiresMaterial.toLowerCase()}
                    </div>
                  )}
                </div>
                <span className="text-xs font-mono tabular-nums text-[#7A5C6B] shrink-0">
                  {opt.priceDeltaCents > 0
                    ? `+${formatCurrency(opt.priceDeltaCents, settings.currency)}`
                    : 'Included'}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
