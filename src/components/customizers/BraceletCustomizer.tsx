import { Clock } from 'lucide-react';
import { useMemo } from 'react';
import { createDefaultBraceletBeadKeys } from '../../data/defaultConfigs';
import {
  BRACELET_STARTER_PRESETS,
  buildStarterBeadKeysForConstraints,
} from '../../engine/beadStringEngine';
import { getBraceletStringConstraints } from '../../shared/beadConstraints';
import { formatCurrency } from '../../shared/pricing';
import type {
  BeadCatalogRecord,
  BraceletConfig,
  ProductOptionRecord,
  StoreSettings,
} from '../../shared/types';
import { BeadStringStudio } from './BeadStringStudio';
import { DisabledOptionNotice } from './DisabledOptionNotice';

interface BraceletCustomizerProps {
  config: BraceletConfig;
  options: ProductOptionRecord[];
  beads: BeadCatalogRecord[];
  settings: StoreSettings;
  activeBeadSlot: number;
  onSelectBeadSlot: (slotIndex: number) => void;
  onChange: (patch: Partial<BraceletConfig>) => void;
}

export function BraceletCustomizer({
  config,
  options,
  beads,
  settings,
  activeBeadSlot,
  onSelectBeadSlot,
  onChange,
}: BraceletCustomizerProps) {
  const byGroup = (groupKey: string) =>
    options.filter((o) => o.productSlug === 'bracelet' && o.groupKey === groupKey);

  const styles = byGroup('design_style');
  const pendants = byGroup('pendant');
  const lengths = byGroup('chain_length');
  const keepsakes = byGroup('keepsake_infill');

  const selectedStyle = styles.find((o) => o.optionKey === config.designStyle);
  const selectedPendant = pendants.find((o) => o.optionKey === config.pendant);
  const selectedLength = lengths.find((o) => o.optionKey === config.chainLength);
  const selectedKeepsake = keepsakes.find((o) => o.optionKey === config.keepsakeInfill);

  const constraints = useMemo(
    () => getBraceletStringConstraints(config.chainLength),
    [config.chainLength]
  );

  const beadKeys = useMemo(() => {
    if (Array.isArray(config.beadKeys)) return config.beadKeys;
    return createDefaultBraceletBeadKeys(beads, config.chainLength, config.beadPalette);
  }, [config.beadKeys, config.chainLength, config.beadPalette, beads]);

  const isPendantChain = config.designStyle === 'pendant_between_chains';

  return (
    <div className="space-y-7">
      {/* 1. Construction Switcher */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            1. Bracelet Construction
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
                    <span>{opt.leadTimeDays}-day craft schedule</span>
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Wrist / Chain Fit */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            2. {isPendantChain ? 'Chain Fit Length' : 'Wrist Fit & Bead Capacity'}
          </span>
          {selectedLength && (
            <span className="text-xs font-medium text-[#3E2733]">{selectedLength.label}</span>
          )}
        </div>
        <DisabledOptionNotice selectedOption={selectedLength} />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {lengths.map((opt) => {
            const isSelected = opt.optionKey === config.chainLength;
            const isDisabled = !opt.enabled;
            const fitSpec = getBraceletStringConstraints(opt.optionKey);
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => !isDisabled && onChange({ chainLength: opt.optionKey })}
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
                <div className="text-sm font-semibold text-[#3E2733]">{opt.label}</div>
                <div className="text-[11px] text-[#7A5C6B] mt-0.5">
                  {isPendantChain ? opt.description : `Up to ${fitSpec.maxLengthMm} mm`}
                </div>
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

      {/* 3+: Conditional Bead-by-Bead Studio vs Pendant Between Dual Chains */}
      {isPendantChain ? (
        <>
          <section className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
                3. Center Keepsake Pendant (Between Dual Chains)
              </span>
              {selectedPendant && (
                <span className="text-xs font-medium text-[#3E2733]">{selectedPendant.label}</span>
              )}
            </div>
            <DisabledOptionNotice selectedOption={selectedPendant} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {pendants.map((opt) => {
                const isSelected = opt.optionKey === config.pendant;
                const isDisabled = !opt.enabled;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isDisabled && !isSelected}
                    onClick={() => !isDisabled && onChange({ pendant: opt.optionKey })}
                    aria-pressed={isSelected}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-colors ${
                      isSelected
                        ? isDisabled
                          ? 'border-[#D98A1A] bg-[#FFF4D4]'
                          : 'border-[#D64572] bg-[#FFF0F4]'
                        : isDisabled
                        ? 'border-[#F3D9E2] bg-[#FFF9F0] opacity-55 cursor-not-allowed'
                        : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6] cursor-pointer'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#3E2733]">{opt.label}</div>
                    <div className="text-xs text-[#7A5C6B] mt-0.5">{opt.description}</div>
                    <div className="text-xs font-mono tabular-nums font-medium text-[#3E2733] mt-2">
                      {opt.priceDeltaCents > 0
                        ? `+${formatCurrency(opt.priceDeltaCents, settings.currency)}`
                        : 'Included'}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
                4. Optional Keepsake Inclusion
              </span>
              {selectedKeepsake && (
                <span className="text-xs font-medium text-[#3E2733]">{selectedKeepsake.label}</span>
              )}
            </div>
            <DisabledOptionNotice selectedOption={selectedKeepsake} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {keepsakes.map((opt) => {
                const isSelected = opt.optionKey === config.keepsakeInfill;
                const isDisabled = !opt.enabled;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isDisabled && !isSelected}
                    onClick={() => !isDisabled && onChange({ keepsakeInfill: opt.optionKey })}
                    aria-pressed={isSelected}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-colors ${
                      isSelected
                        ? isDisabled
                          ? 'border-[#D98A1A] bg-[#FFF4D4]'
                          : 'border-[#D64572] bg-[#FFF0F4]'
                        : isDisabled
                        ? 'border-[#F3D9E2] bg-[#FFF9F0] opacity-55 cursor-not-allowed'
                        : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6] cursor-pointer'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#3E2733]">{opt.label}</div>
                    <div className="text-xs text-[#7A5C6B] mt-0.5">{opt.description}</div>
                    {opt.requiresMaterial && (
                      <div className="text-[11px] font-semibold text-[#B86E10] mt-1">
                        Requires {opt.requiresMaterial.toLowerCase()}
                      </div>
                    )}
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
        </>
      ) : (
        <>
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
                beadKeys: createDefaultBraceletBeadKeys(
                  beads,
                  config.chainLength,
                  config.beadPalette
                ),
              });
              onSelectBeadSlot(0);
            }}
            starterPresets={BRACELET_STARTER_PRESETS}
            activePresetKey={config.beadPalette}
            onApplyPreset={(presetKey) => {
              onChange({
                beadPalette: presetKey,
                beadKeys: buildStarterBeadKeysForConstraints(presetKey, beads, constraints),
              });
              onSelectBeadSlot(0);
            }}
            stepStartNumber={3}
            capacityHeading="Bracelet Strand Capacity"
            sequenceHeading="Bracelet Bead Sequence — Select, Rearrange or Remove"
            libraryHeading="Bead Library (Includes Pet Fur & Confetti Keepsakes)"
          />

          <section className="space-y-2.5 pt-3 border-t-2 border-dashed border-[#F4D5DF]">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
                6. Optional Clasp Keepsake Charm
              </span>
              {selectedKeepsake && (
                <span className="text-xs font-medium text-[#3E2733]">{selectedKeepsake.label}</span>
              )}
            </div>
            <DisabledOptionNotice selectedOption={selectedKeepsake} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {keepsakes.map((opt) => {
                const isSelected = opt.optionKey === config.keepsakeInfill;
                const isDisabled = !opt.enabled;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isDisabled && !isSelected}
                    onClick={() => !isDisabled && onChange({ keepsakeInfill: opt.optionKey })}
                    aria-pressed={isSelected}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-colors ${
                      isSelected
                        ? isDisabled
                          ? 'border-[#D98A1A] bg-[#FFF4D4]'
                          : 'border-[#D64572] bg-[#FFF0F4]'
                        : isDisabled
                        ? 'border-[#F3D9E2] bg-[#FFF9F0] opacity-55 cursor-not-allowed'
                        : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6] cursor-pointer'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#3E2733]">{opt.label}</div>
                    <div className="text-xs text-[#7A5C6B] mt-0.5">{opt.description}</div>
                    {opt.requiresMaterial && (
                      <div className="text-[11px] font-semibold text-[#B86E10] mt-1">
                        Requires {opt.requiresMaterial.toLowerCase()}
                      </div>
                    )}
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
        </>
      )}
    </div>
  );
}
