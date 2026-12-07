import { Clock } from 'lucide-react';
import { useMemo } from 'react';
import { createDefaultRingBeadKeys } from '../../data/defaultConfigs';
import {
  RING_STARTER_PRESETS,
  buildStarterBeadKeysForConstraints,
} from '../../engine/beadStringEngine';
import { getRingStringConstraints } from '../../shared/beadConstraints';
import { formatCurrency } from '../../shared/pricing';
import type {
  BeadCatalogRecord,
  ProductOptionRecord,
  RingConfig,
  StoreSettings,
} from '../../shared/types';
import { BeadStringStudio } from './BeadStringStudio';
import { DisabledOptionNotice } from './DisabledOptionNotice';

interface RingCustomizerProps {
  config: RingConfig;
  options: ProductOptionRecord[];
  beads: BeadCatalogRecord[];
  settings: StoreSettings;
  activeBeadSlot: number;
  onSelectBeadSlot: (slotIndex: number) => void;
  onChange: (patch: Partial<RingConfig>) => void;
}

function SilverRingIcon({ designKey }: { designKey: string }) {
  if (designKey === 'twisted_band_silver') {
    return (
      <svg width="34" height="28" viewBox="0 0 34 28" className="shrink-0 text-[#D64572]" aria-hidden="true">
        <ellipse cx="17" cy="14" rx="12" ry="9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3 2" />
      </svg>
    );
  }
  if (designKey === 'bezel_solitaire') {
    return (
      <svg width="34" height="28" viewBox="0 0 34 28" className="shrink-0 text-[#D64572]" aria-hidden="true">
        <ellipse cx="17" cy="16" rx="11" ry="8" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="17" cy="7" r="4" fill="#FFF0F4" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg width="34" height="28" viewBox="0 0 34 28" className="shrink-0 text-[#D64572]" aria-hidden="true">
      <ellipse cx="17" cy="15" rx="11" ry="8" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <ellipse cx="17" cy="8" rx="6" ry="3.5" fill="#FFF0F4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function RingCustomizer({
  config,
  options,
  beads,
  settings,
  activeBeadSlot,
  onSelectBeadSlot,
  onChange,
}: RingCustomizerProps) {
  const byGroup = (groupKey: string) =>
    options.filter((o) => o.productSlug === 'ring' && o.groupKey === groupKey);

  const styles = byGroup('design_style');
  const existingDesigns = byGroup('existing_design');
  const sizes = byGroup('ring_size');

  const selectedStyle = styles.find((o) => o.optionKey === config.designStyle);
  const selectedDesign = existingDesigns.find((o) => o.optionKey === config.existingDesign);
  const selectedSize = sizes.find((o) => o.optionKey === config.ringSize);

  const constraints = useMemo(
    () => getRingStringConstraints(config.ringSize),
    [config.ringSize]
  );

  const beadKeys = useMemo(() => {
    if (Array.isArray(config.beadKeys)) return config.beadKeys;
    return createDefaultRingBeadKeys(beads, config.ringSize, config.beadedPalette);
  }, [config.beadKeys, config.ringSize, config.beadedPalette, beads]);

  const isExisting = config.designStyle === 'existing_design';

  return (
    <div className="space-y-7">
      {/* 1. Ring Type Switcher */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            1. Ring Craft Style
          </span>
          {selectedStyle && (
            <span className="text-xs font-medium text-[#3E2733]">{selectedStyle.label}</span>
          )}
        </div>
        <DisabledOptionNotice selectedOption={selectedStyle} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {styles.map((opt) => {
            const isSelected = opt.optionKey === config.designStyle;
            const isDisabled = !opt.enabled;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => !isDisabled && onChange({ designStyle: opt.optionKey })}
                aria-pressed={isSelected}
                className={`p-4 rounded-2xl border-2 text-left transition-colors ${
                  isSelected
                    ? isDisabled
                      ? 'border-[#D98A1A] bg-[#FFF4D4]'
                      : 'border-[#D64572] bg-[#FFF0F4]'
                    : isDisabled
                    ? 'border-[#F3D9E2] bg-[#FFF9F0] opacity-55 cursor-not-allowed'
                    : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6] cursor-pointer'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-semibold text-[#3E2733]">{opt.label}</div>
                  <span className="text-xs font-mono tabular-nums text-[#7A5C6B] shrink-0">
                    {opt.priceDeltaCents > 0
                      ? `+${formatCurrency(opt.priceDeltaCents, settings.currency)}`
                      : 'Included'}
                  </span>
                </div>
                <p className="text-xs text-[#7A5C6B] mt-1 leading-snug">{opt.description}</p>
                {opt.leadTimeDays && opt.leadTimeDays >= 45 && (
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#B86E10]">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    <span>{opt.leadTimeDays}-day studio silver lead time</span>
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Ring Size Matrix */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            2. {isExisting ? 'Ring Size' : 'Ring Size & Band Capacity'}
          </span>
          {selectedSize && (
            <span className="text-xs font-medium text-[#3E2733]">{selectedSize.label}</span>
          )}
        </div>
        <DisabledOptionNotice selectedOption={selectedSize} />

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {sizes.map((opt) => {
            const isSelected = opt.optionKey === config.ringSize;
            const isDisabled = !opt.enabled;
            const ringConstraint = getRingStringConstraints(opt.optionKey);
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => !isDisabled && onChange({ ringSize: opt.optionKey })}
                aria-pressed={isSelected}
                className={`p-3 rounded-2xl border-2 text-center transition-colors ${
                  isSelected
                    ? isDisabled
                      ? 'border-[#D98A1A] bg-[#FFF4D4]'
                      : 'border-[#D64572] bg-[#FFF0F4]'
                    : isDisabled
                    ? 'border-[#F3D9E2] bg-[#FFF9F0] opacity-55 cursor-not-allowed'
                    : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6] cursor-pointer'
                }`}
              >
                <div className="text-sm font-semibold text-[#3E2733]">
                  {opt.label.split(' ')[0]} {opt.label.split(' ')[1]}
                </div>
                <div className="text-[11px] text-[#7A5C6B] mt-0.5">
                  {isExisting
                    ? opt.label.match(/\(([^)]+)\)/)?.[1] || opt.description
                    : `${ringConstraint.maxLengthMm} mm band`}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3+: Conditional Existing Studio Silver Design vs DIY Beaded Band Studio */}
      {isExisting ? (
        <section className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
              3. Studio Silver Design (45-Day Craft)
            </span>
            {selectedDesign && (
              <span className="text-xs font-medium text-[#3E2733]">{selectedDesign.label}</span>
            )}
          </div>
          <DisabledOptionNotice selectedOption={selectedDesign} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {existingDesigns.map((opt) => {
              const isSelected = opt.optionKey === config.existingDesign;
              const isDisabled = !opt.enabled;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isDisabled && !isSelected}
                  onClick={() => !isDisabled && onChange({ existingDesign: opt.optionKey })}
                  aria-pressed={isSelected}
                  className={`p-3.5 rounded-2xl border-2 text-left space-y-2 transition-colors ${
                    isSelected
                      ? isDisabled
                        ? 'border-[#D98A1A] bg-[#FFF4D4]'
                        : 'border-[#D64572] bg-[#FFF0F4]'
                      : isDisabled
                      ? 'border-[#F3D9E2] bg-[#FFF9F0] opacity-55 cursor-not-allowed'
                      : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6] cursor-pointer'
                  }`}
                >
                  <SilverRingIcon designKey={opt.optionKey} />
                  <div>
                    <div className="text-sm font-semibold text-[#3E2733]">{opt.label}</div>
                    <div className="text-xs text-[#7A5C6B] mt-0.5">{opt.description}</div>
                  </div>
                  <div className="text-xs font-mono tabular-nums font-medium text-[#3E2733]">
                    {opt.priceDeltaCents > 0
                      ? `+${formatCurrency(opt.priceDeltaCents, settings.currency)}`
                      : 'Included'}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <BeadStringStudio
          constraints={constraints}
          beadKeys={beadKeys}
          beads={beads}
          settings={settings}
          activeBeadSlot={activeBeadSlot}
          onSelectBeadSlot={onSelectBeadSlot}
          onChangeBeadKeys={(nextKeys) => onChange({ beadKeys: nextKeys })}
          onResetDefault={() => {
            onChange({
              beadKeys: createDefaultRingBeadKeys(
                beads,
                config.ringSize,
                config.beadedPalette
              ),
            });
            onSelectBeadSlot(0);
          }}
          starterPresets={RING_STARTER_PRESETS}
          activePresetKey={config.beadedPalette}
          onApplyPreset={(presetKey) => {
            onChange({
              beadedPalette: presetKey,
              beadKeys: buildStarterBeadKeysForConstraints(presetKey, beads, constraints),
            });
            onSelectBeadSlot(0);
          }}
          stepStartNumber={3}
          capacityHeading="Ring Band Capacity"
          sequenceHeading="Ring Bead Sequence — Select, Rearrange or Remove"
          libraryHeading="Ring Bead Library (4mm–8mm Seed, Stone & Metal Beads)"
        />
      )}
    </div>
  );
}
