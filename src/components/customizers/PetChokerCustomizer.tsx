/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { createDefaultPetChokerBeadKeys } from '../../data/defaultConfigs';
import {
  BRACELET_STARTER_PRESETS,
  buildStarterBeadKeysForConstraints,
} from '../../engine/beadStringEngine';
import { getPetChokerStringConstraints } from '../../shared/beadConstraints';
import { formatCurrency } from '../../shared/pricing';
import type {
  BeadCatalogRecord,
  PetChokerConfig,
  ProductOptionRecord,
  StoreSettings,
} from '../../shared/types';
import { BeadStringStudio } from './BeadStringStudio';
import { DisabledOptionNotice } from './DisabledOptionNotice';

interface PetChokerCustomizerProps {
  config: PetChokerConfig;
  options: ProductOptionRecord[];
  beads: BeadCatalogRecord[];
  settings: StoreSettings;
  activeBeadSlot: number;
  onSelectBeadSlot: (slotIndex: number) => void;
  onChange: (patch: Partial<PetChokerConfig>) => void;
}

function CollarStructureDiagram({ styleKey }: { styleKey: string }) {
  if (styleKey === 'full_collar_loose_strand') {
    return (
      <svg width="56" height="36" viewBox="0 0 56 36" className="shrink-0" aria-hidden="true">
        <ellipse cx="28" cy="14" rx="20" ry="9" fill="none" stroke="#6E4658" strokeWidth="3" />
        <path d="M 12 19 Q 28 33 44 19" fill="none" stroke="#D64572" strokeWidth="2.5" strokeDasharray="3 3" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="56" height="36" viewBox="0 0 56 36" className="shrink-0" aria-hidden="true">
      <path d="M 10 18 A 18 10 0 0 1 46 18" fill="none" stroke="#6E4658" strokeWidth="3" strokeLinecap="round" />
      <path d="M 10 18 A 18 10 0 0 0 46 18" fill="none" stroke="#D64572" strokeWidth="3" strokeDasharray="3 3" strokeLinecap="round" />
    </svg>
  );
}

export function PetChokerCustomizer({
  config,
  options,
  beads,
  settings,
  activeBeadSlot,
  onSelectBeadSlot,
  onChange,
}: PetChokerCustomizerProps) {
  const byGroup = (groupKey: string) =>
    options.filter((o) => o.productSlug === 'pet_choker' && o.groupKey === groupKey);

  const designStyles = byGroup('design_style');
  const leatherColors = byGroup('leather_color');
  const collarSizes = byGroup('collar_size');
  const matchingOptions = byGroup('matching_bracelet');

  const selectedStyle = designStyles.find((o) => o.optionKey === config.designStyle);
  const selectedLeather = leatherColors.find((o) => o.optionKey === config.leatherColor);
  const selectedSize = collarSizes.find((o) => o.optionKey === config.collarSize);
  const selectedMatch = matchingOptions.find((o) => o.optionKey === config.matchingBracelet);

  const constraints = useMemo(
    () => getPetChokerStringConstraints(config.collarSize),
    [config.collarSize]
  );

  const beadKeys = useMemo(() => {
    if (Array.isArray(config.beadKeys)) return config.beadKeys;
    return createDefaultPetChokerBeadKeys(beads, config.collarSize, config.beadPalette);
  }, [config.beadKeys, config.collarSize, config.beadPalette, beads]);

  return (
    <div className="space-y-7">
      {/* 1. Collar Architecture */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            1. Collar Architecture
          </span>
          {selectedStyle && (
            <span className="text-xs font-medium text-[#3E2733]">{selectedStyle.label}</span>
          )}
        </div>
        <DisabledOptionNotice selectedOption={selectedStyle} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {designStyles.map((opt) => {
            const isSelected = opt.optionKey === config.designStyle;
            const isDisabled = !opt.enabled;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => !isDisabled && onChange({ designStyle: opt.optionKey })}
                aria-pressed={isSelected}
                className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3.5 transition-colors ${
                  isSelected
                    ? isDisabled
                      ? 'border-[#D98A1A] bg-[#FFF4D4]'
                      : 'border-[#D64572] bg-[#FFF0F4]'
                    : isDisabled
                    ? 'border-[#F3D9E2] bg-[#FFF9F0] opacity-55 cursor-not-allowed'
                    : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6] cursor-pointer'
                }`}
              >
                <CollarStructureDiagram styleKey={opt.optionKey} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[#3E2733]">{opt.label}</div>
                  <p className="text-xs text-[#7A5C6B] mt-1 leading-snug">{opt.description}</p>
                  <div className="text-xs font-mono tabular-nums font-medium text-[#3E2733] mt-2">
                    {opt.priceDeltaCents > 0
                      ? `+${formatCurrency(opt.priceDeltaCents, settings.currency)}`
                      : 'Included'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Leather Hide Swatches */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            2. Leather Hide
          </span>
          {selectedLeather && (
            <span className="text-xs font-medium text-[#3E2733]">
              {selectedLeather.label} · {selectedLeather.description}
            </span>
          )}
        </div>
        <DisabledOptionNotice selectedOption={selectedLeather} />

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {leatherColors.map((opt) => {
            const isSelected = opt.optionKey === config.leatherColor;
            const isDisabled = !opt.enabled;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => !isDisabled && onChange({ leatherColor: opt.optionKey })}
                aria-pressed={isSelected}
                className={`p-3 rounded-2xl border-2 flex flex-col items-center text-center gap-2 transition-colors ${
                  isSelected
                    ? isDisabled
                      ? 'border-[#D98A1A] bg-[#FFF4D4]'
                      : 'border-[#D64572] bg-[#FFF0F4]'
                    : isDisabled
                    ? 'border-[#F3D9E2] bg-[#FFF9F0] opacity-55 cursor-not-allowed'
                    : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6] cursor-pointer'
                }`}
              >
                <span
                  className="w-7 h-7 rounded-full border border-[#3E2733]/25"
                  style={{ backgroundColor: opt.colorHex || '#9F6438' }}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-[#3E2733] leading-tight">
                  {opt.label}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-[#7A5C6B]">
                  {opt.priceDeltaCents > 0
                    ? `+${formatCurrency(opt.priceDeltaCents, settings.currency)}`
                    : 'Included'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Pet Neck Fit */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            3. Pet Neck Fit & Bead Capacity
          </span>
          {selectedSize && (
            <span className="text-xs font-medium text-[#3E2733]">{selectedSize.label}</span>
          )}
        </div>
        <DisabledOptionNotice selectedOption={selectedSize} />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {collarSizes.map((opt) => {
            const isSelected = opt.optionKey === config.collarSize;
            const isDisabled = !opt.enabled;
            const sizeConstraint = getPetChokerStringConstraints(opt.optionKey);
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => !isDisabled && onChange({ collarSize: opt.optionKey })}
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
                <div className="text-[11px] text-[#7A5C6B] mt-0.5">{sizeConstraint.maxLengthMm} mm bead max</div>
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

      {/* 4. Bead-by-Bead Custom Studio */}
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
            beadKeys: createDefaultPetChokerBeadKeys(beads, config.collarSize, config.beadPalette),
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
        stepStartNumber={4}
        capacityHeading="Collar Strand Capacity"
        sequenceHeading="Collar Gemstone Sequence — Select, Rearrange or Remove"
        libraryHeading="Collar Bead Library (Seed, Stone & Crystal Beads)"
      />

      {/* 5. Companion Matching Owner Bracelet */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            5. Matching Owner Bracelet
          </span>
          {selectedMatch && (
            <span className="text-xs font-medium text-[#3E2733]">{selectedMatch.label}</span>
          )}
        </div>
        <DisabledOptionNotice selectedOption={selectedMatch} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {matchingOptions.map((opt) => {
            const isSelected = opt.optionKey === config.matchingBracelet;
            const isDisabled = !opt.enabled;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => !isDisabled && onChange({ matchingBracelet: opt.optionKey })}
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
    </div>
  );
}
