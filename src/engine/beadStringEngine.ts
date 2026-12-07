import type { BeadStringConstraints } from '../shared/beadConstraints';
import type { BeadCatalogRecord } from '../shared/types';
import type {
  BeadColourFamily,
  BeadMaterialCategory,
  BeadOrganisationMode,
  BeadStarterPreset,
  BeadStringMetrics,
  OrganisedBeadGroup,
  StringMutationResult,
} from './types';

export function classifyBeadMaterial(
  bead: BeadCatalogRecord
): Exclude<BeadMaterialCategory, 'all'> {
  if (bead.requiresMaterial || bead.beadType.toLowerCase().includes('keepsake')) {
    return 'Keepsake Resin';
  }
  const t = bead.beadType.toLowerCase();
  if (t.includes('pearl')) return 'Pearl';
  if (t.includes('stone')) return 'Natural Stone';
  if (t.includes('metal')) return 'Metal';
  return 'Glass & Ceramic';
}

export function classifyBeadColour(
  bead: BeadCatalogRecord
): Exclude<BeadColourFamily, 'all'> {
  if (bead.requiresMaterial) return 'Keepsake';
  const hex = bead.colorHex.replace('#', '').trim();
  if (hex.length !== 6) return 'Ivory & Cream';
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);

  if (r > 220 && g > 210 && b > 175) return 'Ivory & Cream';
  if (r > 195 && g > 140 && b > 140 && r - b >= 20 && r - g >= 15) return 'Blush & Rose';
  if (g > r + 8 && g >= b) return 'Greens & Sage';
  if (b > r + 15 && b >= g) return 'Blues & Slate';
  if (r > 170 && g >= 120 && b <= 130) return 'Warm Amber & Gold';
  return 'Charcoal & Silver';
}

export function computeBeadStringMetrics(
  beadKeys: string[],
  beads: BeadCatalogRecord[],
  constraints: BeadStringConstraints
): BeadStringMetrics {
  const beadCount = beadKeys.length;
  let totalLengthMm = 0;
  for (const key of beadKeys) {
    const bead = beads.find((b) => b.beadKey === key);
    totalLengthMm += bead ? bead.sizeMm : 8;
  }

  const remainingSlots = Math.max(0, constraints.maxBeads - beadCount);
  const remainingLengthMm = Math.max(0, constraints.maxLengthMm - totalLengthMm);
  const fillPercent = Math.min(
    100,
    Math.round((totalLengthMm / Math.max(1, constraints.maxLengthMm)) * 100)
  );

  let limitViolationMessage: string | null = null;
  if (beadCount < constraints.minBeads) {
    limitViolationMessage = `Add at least ${constraints.minBeads} bead to the ${constraints.noun}.`;
  } else if (beadCount > constraints.maxBeads) {
    limitViolationMessage = `Exceeds maximum ${constraints.maxBeads} beads allowed for ${constraints.fitLabel}.`;
  } else if (totalLengthMm > constraints.maxLengthMm) {
    limitViolationMessage = `Beads measure ${totalLengthMm} mm, exceeding the ${constraints.maxLengthMm} mm capacity for ${constraints.fitLabel}.`;
  }

  return {
    beadCount,
    maxBeadCount: constraints.maxBeads,
    remainingSlots,
    totalLengthMm,
    maxLengthMm: constraints.maxLengthMm,
    remainingLengthMm,
    fillPercent,
    isWithinLimit: limitViolationMessage === null,
    limitViolationMessage,
  };
}

export function canAddBeadWithConstraints(
  currentBeadKeys: string[],
  candidate: BeadCatalogRecord,
  beads: BeadCatalogRecord[],
  constraints: BeadStringConstraints
): { allowed: boolean; reason?: string } {
  if (!candidate.enabled) {
    return { allowed: false, reason: 'Unavailable' };
  }
  if (constraints.excludeKeepsakeBeads && candidate.requiresMaterial) {
    return { allowed: false, reason: `Not available on ${constraints.noun}` };
  }
  if (
    constraints.maxSingleBeadSizeMm !== undefined &&
    candidate.sizeMm > constraints.maxSingleBeadSizeMm
  ) {
    return {
      allowed: false,
      reason: `Max bead size ${constraints.maxSingleBeadSizeMm}mm`,
    };
  }
  if (currentBeadKeys.length >= constraints.maxBeads) {
    return {
      allowed: false,
      reason: `Max ${constraints.maxBeads} beads reached`,
    };
  }
  const metrics = computeBeadStringMetrics(currentBeadKeys, beads, constraints);
  if (metrics.totalLengthMm + candidate.sizeMm > constraints.maxLengthMm) {
    return {
      allowed: false,
      reason: `Needs ${candidate.sizeMm}mm (${metrics.remainingLengthMm}mm left)`,
    };
  }
  return { allowed: true };
}

export function canReplaceBeadWithConstraints(
  currentBeadKeys: string[],
  slotIndex: number,
  candidate: BeadCatalogRecord,
  beads: BeadCatalogRecord[],
  constraints: BeadStringConstraints
): { allowed: boolean; reason?: string } {
  if (!candidate.enabled) {
    return { allowed: false, reason: 'Unavailable' };
  }
  if (constraints.excludeKeepsakeBeads && candidate.requiresMaterial) {
    return { allowed: false, reason: `Not available on ${constraints.noun}` };
  }
  if (
    constraints.maxSingleBeadSizeMm !== undefined &&
    candidate.sizeMm > constraints.maxSingleBeadSizeMm
  ) {
    return {
      allowed: false,
      reason: `Max bead size ${constraints.maxSingleBeadSizeMm}mm`,
    };
  }
  if (slotIndex < 0 || slotIndex >= currentBeadKeys.length) {
    return canAddBeadWithConstraints(currentBeadKeys, candidate, beads, constraints);
  }
  const existing = beads.find((b) => b.beadKey === currentBeadKeys[slotIndex]);
  const existingSize = existing ? existing.sizeMm : 8;
  const metrics = computeBeadStringMetrics(currentBeadKeys, beads, constraints);
  const nextLength = metrics.totalLengthMm - existingSize + candidate.sizeMm;
  if (nextLength > constraints.maxLengthMm) {
    return {
      allowed: false,
      reason: `Swapping adds +${candidate.sizeMm - existingSize}mm (exceeds ${constraints.maxLengthMm}mm)`,
    };
  }
  return { allowed: true };
}

export function addBeadWithConstraints(
  currentBeadKeys: string[],
  candidate: BeadCatalogRecord,
  beads: BeadCatalogRecord[],
  constraints: BeadStringConstraints,
  insertAtIndex?: number
): StringMutationResult {
  const check = canAddBeadWithConstraints(currentBeadKeys, candidate, beads, constraints);
  if (!check.allowed) {
    return {
      ok: false,
      beadKeys: currentBeadKeys,
      nextSelectedIndex: Math.max(0, Math.min(currentBeadKeys.length - 1, insertAtIndex ?? 0)),
      reason: check.reason,
    };
  }
  const next = [...currentBeadKeys];
  const targetIdx =
    insertAtIndex !== undefined && insertAtIndex >= 0 && insertAtIndex <= next.length
      ? insertAtIndex
      : next.length;
  next.splice(targetIdx, 0, candidate.beadKey);
  return {
    ok: true,
    beadKeys: next,
    nextSelectedIndex: targetIdx,
  };
}

export function replaceBeadWithConstraints(
  currentBeadKeys: string[],
  slotIndex: number,
  candidate: BeadCatalogRecord,
  beads: BeadCatalogRecord[],
  constraints: BeadStringConstraints
): StringMutationResult {
  if (currentBeadKeys.length === 0 || slotIndex < 0 || slotIndex >= currentBeadKeys.length) {
    return addBeadWithConstraints(currentBeadKeys, candidate, beads, constraints);
  }
  const check = canReplaceBeadWithConstraints(
    currentBeadKeys,
    slotIndex,
    candidate,
    beads,
    constraints
  );
  if (!check.allowed) {
    return {
      ok: false,
      beadKeys: currentBeadKeys,
      nextSelectedIndex: slotIndex,
      reason: check.reason,
    };
  }
  const next = [...currentBeadKeys];
  next[slotIndex] = candidate.beadKey;
  return {
    ok: true,
    beadKeys: next,
    nextSelectedIndex: slotIndex,
  };
}

export function removeBeadFromString(
  currentBeadKeys: string[],
  slotIndex: number
): StringMutationResult {
  if (slotIndex < 0 || slotIndex >= currentBeadKeys.length) {
    return {
      ok: false,
      beadKeys: currentBeadKeys,
      nextSelectedIndex: Math.max(0, currentBeadKeys.length - 1),
      reason: 'No bead selected to remove.',
    };
  }
  const next = currentBeadKeys.filter((_, idx) => idx !== slotIndex);
  return {
    ok: true,
    beadKeys: next,
    nextSelectedIndex: Math.max(0, Math.min(slotIndex, next.length - 1)),
  };
}

export function reorderBeadInString(
  currentBeadKeys: string[],
  fromIndex: number,
  toIndex: number
): StringMutationResult {
  if (
    fromIndex < 0 ||
    fromIndex >= currentBeadKeys.length ||
    toIndex < 0 ||
    toIndex >= currentBeadKeys.length ||
    fromIndex === toIndex
  ) {
    return {
      ok: false,
      beadKeys: currentBeadKeys,
      nextSelectedIndex: Math.max(0, Math.min(currentBeadKeys.length - 1, fromIndex)),
    };
  }
  const next = [...currentBeadKeys];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return {
    ok: true,
    beadKeys: next,
    nextSelectedIndex: toIndex,
  };
}

export function fillRemainingWithConstraints(
  currentBeadKeys: string[],
  candidate: BeadCatalogRecord,
  beads: BeadCatalogRecord[],
  constraints: BeadStringConstraints
): StringMutationResult {
  if (!candidate.enabled) {
    return {
      ok: false,
      beadKeys: currentBeadKeys,
      nextSelectedIndex: Math.max(0, currentBeadKeys.length - 1),
      reason: 'Bead is unavailable.',
    };
  }
  if (
    (constraints.excludeKeepsakeBeads && candidate.requiresMaterial) ||
    (constraints.maxSingleBeadSizeMm !== undefined &&
      candidate.sizeMm > constraints.maxSingleBeadSizeMm)
  ) {
    return {
      ok: false,
      beadKeys: currentBeadKeys,
      nextSelectedIndex: Math.max(0, currentBeadKeys.length - 1),
      reason: `Bead does not fit ${constraints.noun} constraints.`,
    };
  }

  const next = [...currentBeadKeys];
  let metrics = computeBeadStringMetrics(next, beads, constraints);
  while (
    next.length < constraints.maxBeads &&
    metrics.totalLengthMm + candidate.sizeMm <= constraints.maxLengthMm
  ) {
    next.push(candidate.beadKey);
    metrics = computeBeadStringMetrics(next, beads, constraints);
  }
  if (next.length === currentBeadKeys.length) {
    return {
      ok: false,
      beadKeys: currentBeadKeys,
      nextSelectedIndex: Math.max(0, currentBeadKeys.length - 1),
      reason: `Maximum capacity for ${constraints.fitLabel} is already full.`,
    };
  }
  return {
    ok: true,
    beadKeys: next,
    nextSelectedIndex: next.length - 1,
  };
}

export function filterBeadCatalog(
  beads: BeadCatalogRecord[],
  filters: {
    sizeMm: number | 'all';
    materialCategory: BeadMaterialCategory;
    colourFamily: BeadColourFamily;
    excludeKeepsakeBeads?: boolean;
    maxSingleBeadSizeMm?: number;
  }
): BeadCatalogRecord[] {
  return beads.filter((bead) => {
    if (filters.excludeKeepsakeBeads && bead.requiresMaterial) return false;
    if (
      filters.maxSingleBeadSizeMm !== undefined &&
      bead.sizeMm > filters.maxSingleBeadSizeMm
    ) {
      return false;
    }
    if (filters.sizeMm !== 'all' && bead.sizeMm !== filters.sizeMm) return false;
    if (
      filters.materialCategory !== 'all' &&
      classifyBeadMaterial(bead) !== filters.materialCategory
    ) {
      return false;
    }
    if (
      filters.colourFamily !== 'all' &&
      classifyBeadColour(bead) !== filters.colourFamily
    ) {
      return false;
    }
    return true;
  });
}

export function organiseBeadLibrary(
  beads: BeadCatalogRecord[],
  mode: BeadOrganisationMode
): OrganisedBeadGroup[] {
  const groups = new Map<string, { label: string; order: number; items: BeadCatalogRecord[] }>();

  const materialOrder: Record<Exclude<BeadMaterialCategory, 'all'>, number> = {
    Pearl: 1,
    'Natural Stone': 2,
    'Glass & Ceramic': 3,
    Metal: 4,
    'Keepsake Resin': 5,
  };

  const colourOrder: Record<Exclude<BeadColourFamily, 'all'>, number> = {
    'Ivory & Cream': 1,
    'Warm Amber & Gold': 2,
    'Blush & Rose': 3,
    'Greens & Sage': 4,
    'Blues & Slate': 5,
    'Charcoal & Silver': 6,
    Keepsake: 7,
  };

  for (const bead of beads) {
    let key: string;
    let label: string;
    let order: number;

    if (mode === 'size') {
      key = `${bead.sizeMm}mm`;
      label = `${bead.sizeMm} mm Diameter`;
      order = bead.sizeMm;
    } else if (mode === 'colour') {
      const fam = classifyBeadColour(bead);
      key = fam;
      label = fam;
      order = colourOrder[fam];
    } else {
      const mat = classifyBeadMaterial(bead);
      key = mat;
      label = mat === 'Keepsake Resin' ? 'Keepsake Resin (Pet Fur & Confetti)' : mat;
      order = materialOrder[mat];
    }

    const bucket = groups.get(key);
    if (bucket) {
      bucket.items.push(bead);
    } else {
      groups.set(key, { label, order, items: [bead] });
    }
  }

  return Array.from(groups.entries())
    .sort((a, b) => a[1].order - b[1].order)
    .map(([groupKey, data]) => ({
      groupKey,
      groupLabel: data.label,
      beads: data.items,
    }));
}

export const BRACELET_STARTER_PRESETS: BeadStarterPreset[] = [
  {
    key: 'moss_agate',
    label: 'Moss Agate & Pearl',
    subtitle: 'Celadon jade, pearls & warm brass',
    swatches: ['#7B9477', '#F6F1E7', '#C29A49', '#8DB6AC'],
  },
  {
    key: 'honey_citrine',
    label: 'Golden Citrine & Pearl',
    subtitle: 'Honey amber, buttercream & gold',
    swatches: ['#C8893A', '#F6F1E7', '#E8D9B5', '#C9A154'],
  },
  {
    key: 'rose_morganite',
    label: 'Rose Quartz & Seafoam',
    subtitle: 'Soft rose quartz, pearl & silver',
    swatches: ['#E0B4B8', '#F6F1E7', '#8DB6AC', '#C4C8CC'],
  },
  {
    key: 'slate_labradorite',
    label: 'Obsidian & Slate',
    subtitle: 'Charcoal onyx, cobalt & 925 silver',
    swatches: ['#2E2B29', '#4F728F', '#C4C8CC', '#F6F1E7'],
  },
];

export const RING_STARTER_PRESETS: BeadStarterPreset[] = [
  {
    key: 'coastal_glass',
    label: 'Coastal Sea-Glass',
    subtitle: '4mm sky blue, ivory & gold seeds',
    swatches: ['#7BA5B6', '#F5EFE2', '#C9A154', '#8DB6AC'],
  },
  {
    key: 'warm_honey',
    label: 'Warm Honey & Pearl',
    subtitle: 'Ivory seed beads & honey amber',
    swatches: ['#C9A154', '#F5EFE2', '#C8893A', '#EFE8DA'],
  },
  {
    key: 'pearl_sage',
    label: 'Sage & Seed Pearl',
    subtitle: 'Celadon sage seeds & seed pearls',
    swatches: ['#889C83', '#EFE8DA', '#7B9477', '#C9A154'],
  },
  {
    key: 'midnight_seed',
    label: 'Midnight & Silver',
    subtitle: 'Onyx, coastal blue & silver accents',
    swatches: ['#2E2B29', '#7BA5B6', '#C4C8CC', '#F5EFE2'],
  },
];

const BRACELET_MOTIFS: Record<string, string[]> = {
  moss_agate: [
    'jade_stone_8',
    'freshwater_pearl_8',
    'gold_spacer_6',
    'jade_stone_8',
    'seafoam_glass_6',
    'freshwater_pearl_8',
  ],
  honey_citrine: [
    'honey_amber_8',
    'freshwater_pearl_8',
    'gold_spacer_6',
    'ceramic_butter_10',
    'seed_pearl_6',
    'honey_amber_8',
  ],
  rose_morganite: [
    'rose_quartz_10',
    'seed_pearl_6',
    'silver_spacer_6',
    'freshwater_pearl_8',
    'seafoam_glass_6',
    'rose_quartz_10',
  ],
  slate_labradorite: [
    'onyx_stone_6',
    'cobalt_glass_8',
    'silver_spacer_6',
    'freshwater_pearl_8',
    'cobalt_glass_8',
    'onyx_stone_6',
  ],
};

const RING_MOTIFS: Record<string, string[]> = {
  coastal_glass: [
    'seed_glass_coastal_4',
    'seed_glass_ivory_4',
    'gold_seed_4',
    'seed_glass_coastal_4',
    'seafoam_glass_6',
    'seed_glass_ivory_4',
  ],
  warm_honey: [
    'seed_glass_ivory_4',
    'gold_seed_4',
    'honey_amber_8',
    'gold_seed_4',
    'seed_glass_ivory_4',
    'seed_pearl_6',
  ],
  pearl_sage: [
    'seed_glass_sage_4',
    'seed_pearl_6',
    'seed_glass_ivory_4',
    'gold_seed_4',
    'seed_glass_sage_4',
    'jade_stone_8',
  ],
  midnight_seed: [
    'onyx_stone_6',
    'seed_glass_coastal_4',
    'silver_spacer_6',
    'seed_glass_ivory_4',
    'seed_glass_coastal_4',
  ],
};

/**
 * Generates a curated bead sequence tailored to a product preset while strictly
 * obeying active physical capacity limits (maxLengthMm, maxBeads, allowed sizes).
 */
export function buildStarterBeadKeysForConstraints(
  presetKey: string,
  beads: BeadCatalogRecord[],
  constraints: BeadStringConstraints
): string[] {
  const motifMap = constraints.productSlug === 'ring' ? RING_MOTIFS : BRACELET_MOTIFS;
  const rawMotif = motifMap[presetKey] || Object.values(motifMap)[0];
  const fallbackPool = beads.filter(
    (b) =>
      b.enabled &&
      (!constraints.excludeKeepsakeBeads || !b.requiresMaterial) &&
      (constraints.maxSingleBeadSizeMm === undefined ||
        b.sizeMm <= constraints.maxSingleBeadSizeMm)
  );
  if (fallbackPool.length === 0) return [];

  const resolvedMotif = rawMotif.map((key, idx) => {
    const exact = fallbackPool.find((b) => b.beadKey === key);
    return exact || fallbackPool[idx % fallbackPool.length];
  });

  const targetFillRatio = constraints.productSlug === 'ring' ? 0.92 : 0.94;
  const targetMm = Math.floor(constraints.maxLengthMm * targetFillRatio);
  const result: string[] = [];
  let currentMm = 0;

  let guard = 0;
  while (result.length < constraints.maxBeads && guard < 100) {
    const candidate = resolvedMotif[guard % resolvedMotif.length];
    guard += 1;
    if (currentMm + candidate.sizeMm > targetMm) {
      // Try finding a smaller fitting bead from fallbackPool (e.g. 4mm or 6mm spacer) to close symmetrically
      const smaller = fallbackPool.find(
        (b) => b.sizeMm <= 6 && currentMm + b.sizeMm <= constraints.maxLengthMm
      );
      if (smaller && result.length < constraints.maxBeads) {
        result.push(smaller.beadKey);
        currentMm += smaller.sizeMm;
      }
      break;
    }
    result.push(candidate.beadKey);
    currentMm += candidate.sizeMm;
  }

  return result;
}
