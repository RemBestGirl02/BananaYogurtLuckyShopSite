/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Sparkles } from 'lucide-react';
import { PERFUME_TRAIT_PROMPTS } from '../../data/catalogData';
import { formatCurrency } from '../../shared/pricing';
import type { PerfumeConfig, ProductOptionRecord, StoreSettings } from '../../shared/types';
import { DisabledOptionNotice } from './DisabledOptionNotice';

interface PerfumeCustomizerProps {
  config: PerfumeConfig;
  options: ProductOptionRecord[];
  settings: StoreSettings;
  onChange: (patch: Partial<PerfumeConfig>) => void;
}

function BottleSilhouetteIcon({ sizeKey }: { sizeKey: string }) {
  const height = sizeKey === '15ml' ? 22 : sizeKey === '30ml' ? 28 : 34;
  const width = sizeKey === '15ml' ? 14 : sizeKey === '30ml' ? 18 : 22;
  return (
    <svg
      width="32"
      height="40"
      viewBox="0 0 32 40"
      className="shrink-0 text-[#D64572]"
      aria-hidden="true"
    >
      <rect x="13" y="2" width="6" height="5" rx="2" fill="currentColor" opacity="0.65" />
      <rect x="14" y="7" width="4" height="3" fill="currentColor" opacity="0.4" />
      <rect
        x={(32 - width) / 2}
        y={38 - height + 10}
        width={width}
        height={height - 10}
        rx="5"
        fill="#FFF0F4"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function PerfumeCustomizer({
  config,
  options,
  settings,
  onChange,
}: PerfumeCustomizerProps) {
  const sizeOptions = options.filter(
    (o) => o.productSlug === 'perfume' && o.groupKey === 'bottle_size'
  );
  const liquidOptions = options.filter(
    (o) => o.productSlug === 'perfume' && o.groupKey === 'liquid_color'
  );

  const selectedSize = sizeOptions.find((o) => o.optionKey === config.bottleSize);
  const selectedLiquid = liquidOptions.find((o) => o.optionKey === config.liquidColor);

  const bottleMaterial = config.bottleMaterial || 'clear_glass';
  const printStyle = config.printStyle || 'label';

  const appendPrompt = (prompt: string) => {
    const current = (config.bespokeRequest || '').trim();
    if (!current) {
      onChange({ bespokeRequest: prompt });
      return;
    }
    if (current.toLowerCase().includes(prompt.toLowerCase())) return;
    const joined = `${current}. ${prompt}`.slice(0, 1000);
    onChange({ bespokeRequest: joined });
  };

  return (
    <div className="space-y-7">
      {/* Bespoke 1-of-1 Context Note */}
      <div className="p-4 rounded-2xl bg-[#FFF4D4] border-2 border-[#F2D399] flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-[#D98A1A] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-[#6E4409]">
          <span className="font-semibold text-[#3E2733]">1-of-1 Bespoke Formula:</span>{' '}
          Unlike fixed scent menus, every perfume is formulated from scratch around your personality traits and notes. Choose your bottle size, liquid tint, glass material, sticker name, and written scent brief below.
        </p>
      </div>

      {/* 1. Bottle Size Flacon Cards */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            1. Bottle Size
          </span>
          {selectedSize && (
            <span className="text-xs font-medium text-[#3E2733]">{selectedSize.label}</span>
          )}
        </div>
        <DisabledOptionNotice selectedOption={selectedSize} />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {sizeOptions.map((opt) => {
            const isSelected = opt.optionKey === config.bottleSize;
            const isDisabled = !opt.enabled;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => !isDisabled && onChange({ bottleSize: opt.optionKey })}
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
                <BottleSilhouetteIcon sizeKey={opt.optionKey} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[#3E2733]">{opt.label}</div>
                  <div className="text-[11px] text-[#7A5C6B] mt-0.5">{opt.description}</div>
                  <div className="text-xs font-mono tabular-nums font-medium text-[#3E2733] mt-1.5">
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

      {/* 2. Liquid Colour Droplet Palette */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            2. Liquid Colour
          </span>
          {selectedLiquid && (
            <span className="text-xs font-medium text-[#3E2733]">{selectedLiquid.label}</span>
          )}
        </div>
        <DisabledOptionNotice selectedOption={selectedLiquid} />

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {liquidOptions.map((opt) => {
            const isSelected = opt.optionKey === config.liquidColor;
            const isDisabled = !opt.enabled;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled && !isSelected}
                onClick={() => !isDisabled && onChange({ liquidColor: opt.optionKey })}
                aria-pressed={isSelected}
                className={`p-3 rounded-2xl border-2 text-left flex items-center gap-3 transition-colors ${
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
                  className="w-7 h-7 rounded-full border border-[#3E2733]/20 shrink-0 shadow-inner"
                  style={{ backgroundColor: opt.colorHex || '#EAD9B0' }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#3E2733] truncate">
                    {opt.label}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-[#7A5C6B]">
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

      {/* 3. Bottle Material & Print Style (3D Preview Sync) */}
      <section className="space-y-4">
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
            3. Glass Material &amp; Print Style (3D Preview)
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { key: 'clear_glass', label: 'Clear Optical Glass' },
              { key: 'frosted_glass', label: 'Frosted Satin' },
              { key: 'amber_glass', label: 'Vintage Amber' },
              { key: 'pink_glass', label: 'Pastel Rose' },
            ].map((mat) => (
              <button
                key={mat.key}
                type="button"
                onClick={() => onChange({ bottleMaterial: mat.key })}
                className={`p-2.5 text-xs font-semibold rounded-2xl border-2 transition-colors cursor-pointer text-center ${
                  bottleMaterial === mat.key
                    ? 'border-[#D64572] bg-[#FFF0F4] text-[#3E2733]'
                    : 'border-[#F3D9E2] bg-white text-[#7A5C6B] hover:border-[#E58AA6]'
                }`}
              >
                {mat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {[
              { key: 'label', label: 'Scalloped Sticker Label' },
              { key: 'direct_print', label: 'Direct Silk-Screen Print' },
            ].map((ps) => (
              <button
                key={ps.key}
                type="button"
                onClick={() => onChange({ printStyle: ps.key as 'label' | 'direct_print' })}
                className={`flex-1 p-2.5 text-xs font-semibold rounded-2xl border-2 transition-colors cursor-pointer text-center ${
                  printStyle === ps.key
                    ? 'border-[#D64572] bg-[#FFF0F4] text-[#3E2733]'
                    : 'border-[#F3D9E2] bg-white text-[#7A5C6B] hover:border-[#E58AA6]'
                }`}
              >
                {ps.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Name on Sticker */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <label
            htmlFor="perfume-bottle-name"
            className="block text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]"
          >
            4. Name on Bottle (Max 28 characters)
          </label>
          <span className="text-[11px] font-mono tabular-nums text-[#7A5C6B]">
            {(config.customBottleName || '').length}/28
          </span>
        </div>
        <input
          id="perfume-bottle-name"
          type="text"
          maxLength={28}
          value={config.customBottleName}
          onChange={(e) => onChange({ customBottleName: e.target.value })}
          placeholder="e.g. Mochi Morning"
          className="w-full px-4 py-2.5 text-sm bg-white border-2 border-[#F4D5DF] rounded-2xl text-[#3E2733] focus:outline-none focus:border-[#D64572]"
        />
      </section>

      {/* 5. Traits & 1-of-1 Bespoke Scent Request */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <label
            htmlFor="perfume-bespoke-request"
            className="block text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]"
          >
            5. Your Traits &amp; 1-of-1 Bespoke Request
          </label>
          <span className="text-[11px] font-mono tabular-nums text-[#7A5C6B]">
            {(config.bespokeRequest || '').length}/1000
          </span>
        </div>
        <p className="text-xs text-[#7A5C6B] leading-relaxed">
          Describe personality traits, mood, memories, notes you love or want avoided, or the recipient&apos;s character. One unique perfume is composed solely for this brief.
        </p>
        <textarea
          id="perfume-bespoke-request"
          rows={4}
          maxLength={1000}
          value={config.bespokeRequest}
          onChange={(e) => onChange({ bespokeRequest: e.target.value })}
          placeholder="Describe traits, atmosphere, botanical/gourmand/woody inspirations, or anything we should translate into your 1-of-1 scent..."
          className="w-full px-4 py-2.5 text-sm bg-white border-2 border-[#F4D5DF] rounded-2xl text-[#3E2733] focus:outline-none focus:border-[#D64572]"
        />

        <div className="space-y-1.5">
          <span className="text-[11px] text-[#7A5C6B] block">
            Need inspiration? Click a trait prompt to add it to your request:
          </span>
          <div className="flex flex-wrap gap-2">
            {PERFUME_TRAIT_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => appendPrompt(prompt)}
                className="text-left text-xs font-medium px-3 py-1.5 rounded-full border-2 border-[#F3D9E2] bg-white hover:border-[#D64572] hover:bg-[#FFF0F4] text-[#7A5C6B] hover:text-[#3E2733] transition-colors cursor-pointer"
              >
                + {prompt}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
