import { ArrowLeft, ArrowRight, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  addBeadWithConstraints,
  canAddBeadWithConstraints,
  canReplaceBeadWithConstraints,
  classifyBeadColour,
  computeBeadStringMetrics,
  fillRemainingWithConstraints,
  filterBeadCatalog,
  organiseBeadLibrary,
  removeBeadFromString,
  reorderBeadInString,
  replaceBeadWithConstraints,
} from '../../engine/beadStringEngine';
import type {
  BeadColourFamily,
  BeadMaterialCategory,
  BeadOrganisationMode,
  BeadStarterPreset,
  BeadStringConstraints,
  StringMutationResult,
} from '../../engine/types';
import { formatCurrency } from '../../shared/pricing';
import type { BeadCatalogRecord, StoreSettings } from '../../shared/types';

interface BeadStringStudioProps {
  constraints: BeadStringConstraints;
  beadKeys: string[];
  beads: BeadCatalogRecord[];
  settings: StoreSettings;
  activeBeadSlot: number;
  onSelectBeadSlot: (slotIndex: number) => void;
  onChangeBeadKeys: (nextKeys: string[]) => void;
  onResetDefault: () => void;
  starterPresets?: BeadStarterPreset[];
  activePresetKey?: string;
  onApplyPreset?: (presetKey: string) => void;
  stepStartNumber?: number;
  capacityHeading?: string;
  sequenceHeading?: string;
  libraryHeading?: string;
}

const ALL_MATERIAL_FILTERS: Array<{ key: BeadMaterialCategory; label: string }> = [
  { key: 'all', label: 'All Materials' },
  { key: 'Pearl', label: 'Pearl' },
  { key: 'Natural Stone', label: 'Natural Stone' },
  { key: 'Glass & Ceramic', label: 'Glass & Ceramic' },
  { key: 'Metal', label: 'Metal' },
  { key: 'Keepsake Resin', label: 'Pet Fur & Confetti' },
];

const ALL_SIZE_FILTERS: Array<{ key: number | 'all'; value: number; label: string }> = [
  { key: 4, value: 4, label: '4 mm' },
  { key: 6, value: 6, label: '6 mm' },
  { key: 8, value: 8, label: '8 mm' },
  { key: 10, value: 10, label: '10 mm' },
];

const ALL_COLOUR_FILTERS: Array<{ key: BeadColourFamily; label: string }> = [
  { key: 'all', label: 'All Colours' },
  { key: 'Ivory & Cream', label: 'Ivory & Cream' },
  { key: 'Warm Amber & Gold', label: 'Amber & Gold' },
  { key: 'Blush & Rose', label: 'Blush & Rose' },
  { key: 'Greens & Sage', label: 'Greens & Sage' },
  { key: 'Blues & Slate', label: 'Blues & Slate' },
  { key: 'Charcoal & Silver', label: 'Charcoal & Silver' },
  { key: 'Keepsake', label: 'Keepsake' },
];

const ORGANISE_MODES: Array<{ key: BeadOrganisationMode; label: string }> = [
  { key: 'material', label: 'Material & Type' },
  { key: 'size', label: 'Size (mm)' },
  { key: 'colour', label: 'Colour' },
];

export function BeadStringStudio({
  constraints,
  beadKeys,
  beads,
  settings,
  activeBeadSlot,
  onSelectBeadSlot,
  onChangeBeadKeys,
  onResetDefault,
  starterPresets,
  activePresetKey,
  onApplyPreset,
  stepStartNumber = 1,
  capacityHeading = 'Fixed Cord Capacity',
  sequenceHeading = 'String Sequence — Select, Rearrange or Remove',
  libraryHeading = 'Bead Library — Organised by Material, Size & Colour',
}: BeadStringStudioProps) {
  const [organiseBy, setOrganiseBy] = useState<BeadOrganisationMode>('material');
  const [materialFilter, setMaterialFilter] = useState<BeadMaterialCategory>('all');
  const [sizeFilter, setSizeFilter] = useState<number | 'all'>('all');
  const [colourFilter, setColourFilter] = useState<BeadColourFamily>('all');
  const [actionMode, setActionMode] = useState<'add' | 'swap'>('add');
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [limitFeedback, setLimitFeedback] = useState<string | null>(null);

  const metrics = useMemo(
    () => computeBeadStringMetrics(beadKeys, beads, constraints),
    [beadKeys, beads, constraints]
  );

  const safeSelectedSlot =
    beadKeys.length === 0
      ? -1
      : Math.max(0, Math.min(activeBeadSlot, beadKeys.length - 1));

  const selectedBead =
    safeSelectedSlot >= 0
      ? beads.find((b) => b.beadKey === beadKeys[safeSelectedSlot])
      : undefined;

  const sizeOptions = useMemo(() => {
    const allowed = ALL_SIZE_FILTERS.filter(
      (s) =>
        constraints.maxSingleBeadSizeMm === undefined ||
        s.value <= constraints.maxSingleBeadSizeMm
    );
    return [{ key: 'all' as const, label: 'All Sizes' }, ...allowed];
  }, [constraints.maxSingleBeadSizeMm]);

  const materialOptions = useMemo(
    () =>
      constraints.excludeKeepsakeBeads
        ? ALL_MATERIAL_FILTERS.filter((m) => m.key !== 'Keepsake Resin')
        : ALL_MATERIAL_FILTERS,
    [constraints.excludeKeepsakeBeads]
  );

  const colourOptions = useMemo(
    () =>
      constraints.excludeKeepsakeBeads
        ? ALL_COLOUR_FILTERS.filter((c) => c.key !== 'Keepsake')
        : ALL_COLOUR_FILTERS,
    [constraints.excludeKeepsakeBeads]
  );

  const filteredBeads = useMemo(
    () =>
      filterBeadCatalog(beads, {
        sizeMm: sizeFilter,
        materialCategory: materialFilter,
        colourFamily: colourFilter,
        excludeKeepsakeBeads: constraints.excludeKeepsakeBeads,
        maxSingleBeadSizeMm: constraints.maxSingleBeadSizeMm,
      }),
    [
      beads,
      sizeFilter,
      materialFilter,
      colourFilter,
      constraints.excludeKeepsakeBeads,
      constraints.maxSingleBeadSizeMm,
    ]
  );

  const organisedGroups = useMemo(
    () => organiseBeadLibrary(filteredBeads, organiseBy),
    [filteredBeads, organiseBy]
  );

  const applyMutation = (result: StringMutationResult) => {
    if (!result.ok) {
      setLimitFeedback(result.reason || 'Physical capacity limit reached.');
      return;
    }
    setLimitFeedback(null);
    onChangeBeadKeys(result.beadKeys);
    onSelectBeadSlot(result.nextSelectedIndex);
  };

  const handleCatalogClick = (bead: BeadCatalogRecord) => {
    if (actionMode === 'swap' && safeSelectedSlot >= 0) {
      applyMutation(
        replaceBeadWithConstraints(beadKeys, safeSelectedSlot, bead, beads, constraints)
      );
      return;
    }
    const insertAt = safeSelectedSlot >= 0 ? safeSelectedSlot + 1 : beadKeys.length;
    applyMutation(
      addBeadWithConstraints(beadKeys, bead, beads, constraints, insertAt)
    );
  };

  const handleRemoveSelected = () => {
    if (safeSelectedSlot < 0) return;
    applyMutation(removeBeadFromString(beadKeys, safeSelectedSlot));
  };

  const handleMoveSelected = (delta: -1 | 1) => {
    if (safeSelectedSlot < 0) return;
    const target = safeSelectedSlot + delta;
    applyMutation(reorderBeadInString(beadKeys, safeSelectedSlot, target));
  };

  const handleClearString = () => {
    setLimitFeedback(null);
    onChangeBeadKeys([]);
    onSelectBeadSlot(0);
  };

  const step1 = stepStartNumber;
  const step2 = stepStartNumber + 1;
  const step3 = stepStartNumber + 2;

  return (
    <div className="space-y-6">
      {/* Optional Starter Pattern Quick-Loaders */}
      {starterPresets && starterPresets.length > 0 && onApplyPreset && (
        <section className="space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7A5C6B]">
              Starter Patterns (Customise Any Bead Below)
            </span>
            <span className="text-[11px] font-medium text-[#7A5C6B]">
              Loads a starter sequence sized to {constraints.fitLabel}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {starterPresets.map((preset) => {
              const isSelected = activePresetKey === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => {
                    setLimitFeedback(null);
                    onApplyPreset(preset.key);
                  }}
                  aria-pressed={isSelected}
                  className={`p-3 rounded-2xl border-2 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#D64572] bg-[#FFF0F4]'
                      : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#3E2733] truncate">
                      {preset.label}
                    </div>
                    <div className="text-[11px] text-[#7A5C6B] truncate">
                      {preset.subtitle}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                    {preset.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="w-3.5 h-3.5 rounded-full border border-[#3E2733]/20"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Physical Length & Bead Capacity Gauge */}
      <section className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-4 sm:p-5 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#7A5C6B]">
              {step1}. {capacityHeading}
            </span>
            <p className="text-xs text-[#7A5C6B] mt-0.5">
              Physical limit for {constraints.fitLabel}: max {constraints.maxBeads} beads or{' '}
              {constraints.maxLengthMm} mm
              {constraints.maxSingleBeadSizeMm
                ? ` · max ${constraints.maxSingleBeadSizeMm} mm bead diameter`
                : ''}
            </p>
          </div>
          <div className="text-right font-mono tabular-nums text-xs text-[#3E2733]">
            <span data-testid="cord-length-readout" className="font-bold">
              {metrics.totalLengthMm} / {metrics.maxLengthMm} mm
            </span>
            <span className="text-[#7A5C6B]">
              {' '}
              · {metrics.beadCount}/{metrics.maxBeadCount} beads
            </span>
          </div>
        </div>

        <div
          className="w-full h-3 bg-[#FFF0F4] rounded-full overflow-hidden border-2 border-[#F4D5DF]"
          role="progressbar"
          aria-valuenow={metrics.totalLengthMm}
          aria-valuemin={0}
          aria-valuemax={metrics.maxLengthMm}
          aria-label="Physical bead length filled"
        >
          <div
            className={`h-full transition-all duration-200 rounded-full ${
              metrics.totalLengthMm > metrics.maxLengthMm ||
              metrics.beadCount > metrics.maxBeadCount
                ? 'bg-[#C53057]'
                : metrics.fillPercent >= 90
                ? 'bg-[#D98A1A]'
                : 'bg-[#D64572]'
            }`}
            style={{ width: `${metrics.fillPercent}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7A5C6B]">
          <span className="font-medium">
            {metrics.totalLengthMm > metrics.maxLengthMm
              ? `Exceeds by ${metrics.totalLengthMm - metrics.maxLengthMm} mm — remove or swap smaller beads`
              : `${metrics.remainingLengthMm} mm remaining (${metrics.remainingSlots} bead slots left)`}
          </span>
          <div className="flex items-center gap-3 font-semibold">
            <button
              type="button"
              onClick={() => {
                setLimitFeedback(null);
                onResetDefault();
              }}
              className="inline-flex items-center gap-1 hover:text-[#D64572] underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset Starter</span>
            </button>
            {beadKeys.length > 0 && (
              <button
                type="button"
                onClick={handleClearString}
                className="inline-flex items-center gap-1 hover:text-[#B9325E] underline cursor-pointer"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" />
                <span>Clear String</span>
              </button>
            )}
          </div>
        </div>

        {(limitFeedback || (metrics.limitViolationMessage && beadKeys.length > 0)) && (
          <div
            role="status"
            className="p-3 rounded-2xl bg-[#FFF4D4] border-2 border-[#F2D399] text-xs font-medium text-[#6E4409]"
          >
            {limitFeedback || metrics.limitViolationMessage}
          </div>
        )}
      </section>

      {/* Interactive Individual Bead Sequence & Rearrange Bar */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#7A5C6B]">
            {step2}. {sequenceHeading}
          </span>
          <span className="text-[11px] font-medium text-[#7A5C6B]">
            Click or drag beads to rearrange
          </span>
        </div>

        {beadKeys.length === 0 ? (
          <div className="p-5 rounded-2xl border-2 border-dashed border-[#F4D5DF] bg-[#FFF0F4]/50 text-center text-xs font-medium text-[#7A5C6B]">
            No beads placed yet. Pick any bead from the library below to begin designing.
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {beadKeys.map((beadKey, idx) => {
              const bead = beads.find((b) => b.beadKey === beadKey);
              const isSelected = safeSelectedSlot === idx;
              const isUnavailable = bead ? !bead.enabled : true;

              return (
                <button
                  key={`${idx}-${beadKey}`}
                  type="button"
                  draggable
                  onDragStart={() => setDraggedIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedIdx !== null && draggedIdx !== idx) {
                      applyMutation(reorderBeadInString(beadKeys, draggedIdx, idx));
                    }
                    setDraggedIdx(null);
                  }}
                  onClick={() => onSelectBeadSlot(idx)}
                  aria-pressed={isSelected}
                  aria-label={`Select bead #${idx + 1}: ${bead?.name || beadKey}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#D64572] bg-[#FFF0F4] text-[#3E2733] font-bold'
                      : isUnavailable
                      ? 'border-[#E8B84E] bg-[#FFF4D4] text-[#6E4409]'
                      : 'border-[#F3D9E2] bg-white text-[#3E2733] hover:border-[#E58AA6]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-[#3E2733]/20 shrink-0"
                    style={{ backgroundColor: bead?.colorHex || '#F3D9E2' }}
                  />
                  <span className="font-mono text-[11px]">#{idx + 1}</span>
                  <span className="text-[10px] text-[#7A5C6B] hidden sm:inline">
                    {bead?.sizeMm || 8}mm
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {safeSelectedSlot >= 0 && selectedBead && (
          <div className="p-3.5 rounded-2xl border-2 border-[#F4D5DF] bg-[#FFF0F4]/65 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-8 h-8 rounded-full border-2 border-[#3E2733]/20 shrink-0"
                style={{
                  background: selectedBead.secondaryHex
                    ? `linear-gradient(135deg, ${selectedBead.colorHex} 50%, ${selectedBead.secondaryHex} 50%)`
                    : selectedBead.colorHex,
                }}
              />
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#3E2733] truncate">
                  Selected Bead #{safeSelectedSlot + 1}: {selectedBead.name}
                </div>
                <div className="text-xs text-[#7A5C6B]">
                  {selectedBead.sizeMm}mm · {selectedBead.beadType} ·{' '}
                  {classifyBeadColour(selectedBead)} ·{' '}
                  {formatCurrency(selectedBead.priceCents, settings.currency)}
                  {selectedBead.requiresMaterial &&
                    ` · Requires ${selectedBead.requiresMaterial}`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={safeSelectedSlot === 0}
                onClick={() => handleMoveSelected(-1)}
                aria-label="Move selected bead left"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full border-2 border-[#F4D5DF] bg-white text-[#3E2733] hover:border-[#D64572] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Left</span>
              </button>
              <button
                type="button"
                disabled={safeSelectedSlot >= beadKeys.length - 1}
                onClick={() => handleMoveSelected(1)}
                aria-label="Move selected bead right"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full border-2 border-[#F4D5DF] bg-white text-[#3E2733] hover:border-[#D64572] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Right</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleRemoveSelected}
                aria-label={`Remove bead #${safeSelectedSlot + 1}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full border-2 border-[#F4C4D3] bg-white text-[#B9325E] hover:bg-[#FFF0F4] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Organised Bead Library (by Size, Colour & Material/Type) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t-2 border-dashed border-[#F7E3EA]">
          <span className="text-xs font-bold uppercase tracking-wider text-[#7A5C6B]">
            {step3}. {libraryHeading}
          </span>

          <div className="inline-flex items-center gap-1 p-1 bg-[#FFF0F4] rounded-full border-2 border-[#F4D5DF] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActionMode('add')}
              className={`px-3 py-1 text-[11px] font-bold rounded-full transition-colors cursor-pointer ${
                actionMode === 'add'
                  ? 'bg-[#D64572] text-white shadow-xs'
                  : 'text-[#7A5C6B] hover:text-[#3E2733]'
              }`}
            >
              Add Beads
            </button>
            <button
              type="button"
              disabled={safeSelectedSlot < 0}
              onClick={() => setActionMode('swap')}
              className={`px-3 py-1 text-[11px] font-bold rounded-full transition-colors disabled:opacity-40 cursor-pointer ${
                actionMode === 'swap'
                  ? 'bg-[#D64572] text-white shadow-xs'
                  : 'text-[#7A5C6B] hover:text-[#3E2733]'
              }`}
            >
              {safeSelectedSlot >= 0 ? `Swap #${safeSelectedSlot + 1}` : 'Swap Bead'}
            </button>
          </div>
        </div>

        <div className="bg-[#FFF0F4]/60 border-2 border-[#F4D5DF] rounded-2xl p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#7A5C6B]">Organise library by:</span>
            <div className="flex flex-wrap gap-1.5">
              {ORGANISE_MODES.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setOrganiseBy(m.key)}
                  className={`px-3 py-1 text-[11px] font-semibold rounded-full border-2 transition-colors cursor-pointer ${
                    organiseBy === m.key
                      ? 'bg-[#D64572] text-white border-[#D64572]'
                      : 'bg-white text-[#7A5C6B] border-[#F4D5DF] hover:border-[#E58AA6] hover:text-[#3E2733]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor={`bead-filter-size-${constraints.productSlug}`}
                className="block text-[11px] font-semibold text-[#7A5C6B] mb-1"
              >
                Filter by Size
              </label>
              <select
                id={`bead-filter-size-${constraints.productSlug}`}
                value={String(sizeFilter)}
                onChange={(e) =>
                  setSizeFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="w-full px-3 py-1.5 text-xs bg-white border-2 border-[#F4D5DF] rounded-xl text-[#3E2733] focus:outline-none focus:border-[#D64572]"
              >
                {sizeOptions.map((s) => (
                  <option key={String(s.key)} value={String(s.key)}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`bead-filter-colour-${constraints.productSlug}`}
                className="block text-[11px] font-semibold text-[#7A5C6B] mb-1"
              >
                Filter by Colour
              </label>
              <select
                id={`bead-filter-colour-${constraints.productSlug}`}
                value={colourFilter}
                onChange={(e) => setColourFilter(e.target.value as BeadColourFamily)}
                className="w-full px-3 py-1.5 text-xs bg-white border-2 border-[#F4D5DF] rounded-xl text-[#3E2733] focus:outline-none focus:border-[#D64572]"
              >
                {colourOptions.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`bead-filter-material-${constraints.productSlug}`}
                className="block text-[11px] font-semibold text-[#7A5C6B] mb-1"
              >
                Filter by Material / Type
              </label>
              <select
                id={`bead-filter-material-${constraints.productSlug}`}
                value={materialFilter}
                onChange={(e) => setMaterialFilter(e.target.value as BeadMaterialCategory)}
                className="w-full px-3 py-1.5 text-xs bg-white border-2 border-[#F4D5DF] rounded-xl text-[#3E2733] focus:outline-none focus:border-[#D64572]"
              >
                {materialOptions.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {organisedGroups.length === 0 ? (
          <div className="p-6 rounded-2xl border-2 border-[#F3D9E2] bg-white text-center text-xs font-medium text-[#7A5C6B]">
            No beads match the selected size, colour, and material filters.
          </div>
        ) : (
          <div className="space-y-5">
            {organisedGroups.map((group) => (
              <div key={group.groupKey} className="space-y-2.5">
                <div className="flex items-center justify-between border-b-2 border-dashed border-[#F7E3EA] pb-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#7A5C6B]">
                    {group.groupLabel}
                  </h3>
                  <span className="text-[11px] font-mono text-[#7A5C6B]">
                    {group.beads.length} {group.beads.length === 1 ? 'option' : 'options'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {group.beads.map((bead) => {
                    const check =
                      actionMode === 'swap' && safeSelectedSlot >= 0
                        ? canReplaceBeadWithConstraints(
                            beadKeys,
                            safeSelectedSlot,
                            bead,
                            beads,
                            constraints
                          )
                        : canAddBeadWithConstraints(beadKeys, bead, beads, constraints);

                    const canFill =
                      bead.enabled &&
                      !bead.requiresMaterial &&
                      metrics.remainingSlots > 0 &&
                      metrics.remainingLengthMm >= bead.sizeMm;

                    return (
                      <div
                        key={bead.id}
                        className={`p-3 rounded-2xl border-2 flex items-center justify-between gap-3 transition-colors ${
                          !bead.enabled
                            ? 'border-[#F3D9E2] bg-[#FFF9F0] opacity-55'
                            : !check.allowed
                            ? 'border-[#F3D9E2] bg-[#FFF9F0]'
                            : 'border-[#F3D9E2] bg-white hover:border-[#E58AA6]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-7 h-7 rounded-full border border-[#3E2733]/20 shrink-0"
                            style={{
                              background: bead.secondaryHex
                                ? `linear-gradient(135deg, ${bead.colorHex} 50%, ${bead.secondaryHex} 50%)`
                                : bead.colorHex,
                            }}
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#3E2733] truncate">
                              {bead.name}
                            </div>
                            <div className="text-xs text-[#7A5C6B]">
                              {bead.sizeMm}mm · {bead.beadType} · {classifyBeadColour(bead)}
                            </div>
                            {bead.requiresMaterial && (
                              <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B86E10] mt-0.5">
                                <Sparkles className="w-3 h-3" aria-hidden="true" />
                                <span>Requires customer {bead.requiresMaterial.toLowerCase()}</span>
                              </div>
                            )}
                            {!check.allowed && check.reason && (
                              <div className="text-[11px] font-semibold text-[#B86E10] mt-0.5">
                                {check.reason}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <span className="text-xs font-mono tabular-nums font-bold text-[#3E2733]">
                            {formatCurrency(bead.priceCents, settings.currency)}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {canFill && (
                              <button
                                type="button"
                                onClick={() =>
                                  applyMutation(
                                    fillRemainingWithConstraints(
                                      beadKeys,
                                      bead,
                                      beads,
                                      constraints
                                    )
                                  )
                                }
                                className="text-[11px] font-semibold text-[#7A5C6B] underline hover:text-[#D64572] cursor-pointer"
                              >
                                Fill cord
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={!check.allowed}
                              onClick={() => handleCatalogClick(bead)}
                              aria-label={`${
                                actionMode === 'swap' && safeSelectedSlot >= 0
                                  ? `Swap bead #${safeSelectedSlot + 1} with`
                                  : 'Add'
                              } ${bead.name}`}
                              className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-full bg-[#D64572] text-white hover:bg-[#B9325E] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                              <span>
                                {actionMode === 'swap' && safeSelectedSlot >= 0
                                  ? `Swap #${safeSelectedSlot + 1}`
                                  : 'Add'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
