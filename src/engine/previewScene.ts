import {
  PHONE_BEADS_CONSTRAINTS,
  getBraceletStringConstraints,
  getRingStringConstraints,
  type BeadStringConstraints,
} from '../shared/beadConstraints';
import type {
  BeadCatalogRecord,
  BraceletConfig,
  NecklaceConfig,
  PhoneBeadsConfig,
  ProductConfiguration,
  ProductOptionRecord,
  RingConfig,
} from '../shared/types';
import {
  buildStarterBeadKeysForConstraints,
  computeBeadStringMetrics,
} from './beadStringEngine';
import type {
  BraceletSceneSpec,
  NecklaceSceneSpec,
  PhoneBeadsSceneSpec,
  PreviewBeadNode,
  PreviewSceneSpec,
  RingSceneSpec,
} from './types';

function resolveMaterialFinish(
  bead: BeadCatalogRecord | undefined
): PreviewBeadNode['materialFinish'] {
  if (!bead) return 'stone';
  if (bead.requiresMaterial) return 'resin';
  const t = bead.beadType.toLowerCase();
  if (t.includes('pearl')) return 'pearl';
  if (t.includes('metal')) return 'metal';
  if (t.includes('ceramic')) return 'ceramic';
  if (t.includes('glass')) return 'glass';
  return 'stone';
}

function getOpt(
  options: ProductOptionRecord[],
  productSlug: string,
  groupKey: string,
  optionKey: string
): ProductOptionRecord | undefined {
  return options.find(
    (o) =>
      o.productSlug === productSlug &&
      o.groupKey === groupKey &&
      o.optionKey === optionKey
  );
}

function buildBeadNodesOnLoop(params: {
  beadKeys: string[];
  beads: BeadCatalogRecord[];
  constraints: BeadStringConstraints;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  startAngleRad: number;
  endAngleRad: number;
  zDepth: number;
  radiusScale?: number;
}): { nodes: PreviewBeadNode[]; usedLengthMm: number } {
  const {
    beadKeys,
    beads,
    constraints,
    cx,
    cy,
    rx,
    ry,
    startAngleRad,
    endAngleRad,
    zDepth,
    radiusScale = 1,
  } = params;

  const metrics = computeBeadStringMetrics(beadKeys, beads, constraints);
  const resolvedBeads = beadKeys.map((key) => beads.find((b) => b.beadKey === key));
  const totalSpanRad = endAngleRad - startAngleRad;
  const usedFraction = Math.min(1, metrics.totalLengthMm / Math.max(1, constraints.maxLengthMm));
  const occupiedSpanRad = totalSpanRad * usedFraction;
  const loopCenterRad = (startAngleRad + endAngleRad) / 2;
  const firstBeadStartRad = loopCenterRad - occupiedSpanRad / 2;

  let accumulatedMm = 0;
  const nodes: PreviewBeadNode[] = beadKeys.map((beadKey, index) => {
    const bead = resolvedBeads[index];
    const sizeMm = bead?.sizeMm ?? 8;
    const centerMm = accumulatedMm + sizeMm / 2;
    accumulatedMm += sizeMm;

    const localFraction =
      metrics.totalLengthMm > 0 ? centerMm / metrics.totalLengthMm : 0.5;
    const angle = firstBeadStartRad + localFraction * occupiedSpanRad;

    const x = cx + rx * Math.cos(angle);
    const y = cy + ry * Math.sin(angle);
    const z = Math.sin(localFraction * Math.PI) * zDepth;

    const baseRadius =
      sizeMm <= 4 ? 7.2 : sizeMm <= 6 ? 10 : sizeMm >= 10 ? 15.2 : 12.2;
    const radius = Number((baseRadius * radiusScale).toFixed(2));

    return {
      index,
      beadKey,
      name: bead?.name || beadKey,
      sizeMm,
      materialFinish: resolveMaterialFinish(bead),
      colorHex: bead?.colorHex || '#E8E1D6',
      secondaryHex: bead?.secondaryHex || null,
      requiresMaterial: bead?.requiresMaterial || null,
      enabled: bead ? bead.enabled : false,
      position: { x, y, z },
      radius,
      cordProgress:
        constraints.maxLengthMm > 0 ? centerMm / constraints.maxLengthMm : 0,
    };
  });

  return { nodes, usedLengthMm: metrics.totalLengthMm };
}

/**
 * Pure geometry builder for Phone Bead String.
 * Produces both 2D ellipse/cord coordinates and 3D-ready (x, y, z) positions
 * spaced proportionally to each bead's physical diameter (sizeMm) along the fixed 104 mm cord.
 */
export function buildPhoneBeadsSceneSpec(
  config: PhoneBeadsConfig,
  beads: BeadCatalogRecord[]
): PhoneBeadsSceneSpec {
  const beadKeys = Array.isArray(config.beadKeys) ? config.beadKeys : [];
  const cx = 210;
  const cy = 150;
  const rx = 114;
  const ry = 88;
  const startAngleRad = Math.PI * 0.60;
  const endAngleRad = Math.PI * 2.40;

  const { nodes, usedLengthMm } = buildBeadNodesOnLoop({
    beadKeys,
    beads,
    constraints: PHONE_BEADS_CONSTRAINTS,
    cx,
    cy,
    rx,
    ry,
    startAngleRad,
    endAngleRad,
    zDepth: 14,
  });

  return {
    kind: 'phone_beads',
    fixedCordLengthMm: PHONE_BEADS_CONSTRAINTS.maxLengthMm,
    usedCordLengthMm: usedLengthMm,
    maxBeadCount: PHONE_BEADS_CONSTRAINTS.maxBeads,
    cordGeometry: { cx, cy, rx, ry, startAngleRad, endAngleRad },
    nodes,
  };
}

export function buildBraceletSceneSpec(
  config: BraceletConfig,
  options: ProductOptionRecord[],
  beads: BeadCatalogRecord[]
): BraceletSceneSpec {
  const constraints = getBraceletStringConstraints(config.chainLength);
  const effectiveBeadKeys = Array.isArray(config.beadKeys)
    ? config.beadKeys
    : buildStarterBeadKeysForConstraints(config.beadPalette, beads, constraints);

  const lengthOpt = getOpt(options, 'bracelet', 'chain_length', config.chainLength);
  const pendantOpt = getOpt(options, 'bracelet', 'pendant', config.pendant);

  const cx = 210;
  const cy = 160;
  const rx = 90;
  const ry = 90;
  // Bracelet loop centered at top (12 o'clock = 1.5*PI), leaving clasp space at bottom
  const startAngleRad = Math.PI * 0.56;
  const endAngleRad = Math.PI * 2.44;

  const isPendantChain = config.designStyle === 'pendant_between_chains';
  const { nodes, usedLengthMm } = isPendantChain
    ? { nodes: [], usedLengthMm: 0 }
    : buildBeadNodesOnLoop({
        beadKeys: effectiveBeadKeys,
        beads,
        constraints,
        cx,
        cy,
        rx,
        ry,
        startAngleRad,
        endAngleRad,
        zDepth: 16,
        radiusScale: 0.9,
      });

  return {
    kind: 'bracelet',
    designStyle: config.designStyle,
    fitLabel: lengthOpt?.label || constraints.fitLabel,
    fixedCordLengthMm: constraints.maxLengthMm,
    usedCordLengthMm: usedLengthMm,
    maxBeadCount: constraints.maxBeads,
    keepsakeInfill: config.keepsakeInfill,
    pendantKey: config.pendant,
    pendantLabel: pendantOpt?.label || 'Center Pendant',
    cordGeometry: { cx, cy, rx, ry, startAngleRad, endAngleRad },
    nodes,
    pendantAnchor: { x: 210, y: 234, z: 12 },
  };
}

export function buildNecklaceSceneSpec(
  config: NecklaceConfig,
  options: ProductOptionRecord[]
): NecklaceSceneSpec {
  const pendantOpt = getOpt(options, 'necklace', 'pendant', config.pendant);
  const materialOpt = getOpt(options, 'necklace', 'chain_material', config.chainMaterial);
  const lengthOpt = getOpt(options, 'necklace', 'chain_length', config.chainLength);
  const keepsakeOpt = getOpt(options, 'necklace', 'keepsake_infill', config.keepsakeInfill);

  const dropY =
    config.chainLength === '40cm'
      ? 185
      : config.chainLength === '45cm'
      ? 206
      : config.chainLength === '50cm'
      ? 226
      : 244;

  const chainCurve = Array.from({ length: 17 }, (_, i) => {
    const t = i / 16;
    const x = 122 + (298 - 122) * t;
    const parabolic = 1 - Math.pow(2 * t - 1, 2);
    const y = 44 + (dropY - 44) * parabolic;
    const z = parabolic * 18;
    return { x, y, z };
  });

  return {
    kind: 'necklace',
    pendantKey: config.pendant,
    pendantLabel: pendantOpt?.label || 'Round Medallion',
    chainMaterialLabel: materialOpt?.label || '925 Sterling Silver Chain',
    chainLengthKey: config.chainLength,
    chainLengthLabel: lengthOpt?.label || '45 cm',
    keepsakeInfill: config.keepsakeInfill,
    keepsakeLabel: keepsakeOpt?.label || 'Classic Solid Silver',
    requiresMaterial: keepsakeOpt?.requiresMaterial || null,
    leadTimeDays: Math.max(
      14,
      pendantOpt?.leadTimeDays || 0,
      keepsakeOpt?.leadTimeDays || 0
    ),
    dropY,
    chainCurve,
    pendantAnchor: { x: 210, y: dropY + 34, z: 20 },
  };
}

export function buildRingSceneSpec(
  config: RingConfig,
  options: ProductOptionRecord[],
  beads: BeadCatalogRecord[]
): RingSceneSpec {
  const constraints = getRingStringConstraints(config.ringSize);
  const effectiveBeadKeys = Array.isArray(config.beadKeys)
    ? config.beadKeys
    : buildStarterBeadKeysForConstraints(config.beadedPalette, beads, constraints);

  const sizeOpt = getOpt(options, 'ring', 'ring_size', config.ringSize);
  const designOpt = getOpt(options, 'ring', 'existing_design', config.existingDesign);
  const styleOpt = getOpt(options, 'ring', 'design_style', config.designStyle);

  // Subtle horizontal ellipse scaling with ring size US 5 -> US 9
  const sizeScale =
    config.ringSize === 'us_5'
      ? 0.92
      : config.ringSize === 'us_6'
      ? 0.96
      : config.ringSize === 'us_8'
      ? 1.04
      : config.ringSize === 'us_9'
      ? 1.08
      : 1.0;

  const cx = 210;
  const cy = 178;
  const rx = Math.round(68 * sizeScale);
  const ry = Math.round(46 * sizeScale);
  const startAngleRad = -Math.PI * 0.5;
  const endAngleRad = Math.PI * 1.5;

  const isExisting = config.designStyle === 'existing_design';
  const { nodes, usedLengthMm } = isExisting
    ? { nodes: [], usedLengthMm: 0 }
    : buildBeadNodesOnLoop({
        beadKeys: effectiveBeadKeys,
        beads,
        constraints,
        cx,
        cy,
        rx,
        ry,
        startAngleRad,
        endAngleRad,
        zDepth: 12,
        radiusScale: 0.92,
      });

  return {
    kind: 'ring',
    designStyle: config.designStyle,
    ringSizeKey: config.ringSize,
    ringSizeLabel: sizeOpt?.label || constraints.fitLabel,
    fixedCordLengthMm: constraints.maxLengthMm,
    usedCordLengthMm: usedLengthMm,
    maxBeadCount: constraints.maxBeads,
    existingDesignKey: config.existingDesign,
    existingDesignLabel: designOpt?.label || 'Brushed Oval Signet',
    leadTimeDays: isExisting ? Math.max(45, styleOpt?.leadTimeDays || 45) : 14,
    bandGeometry: { cx, cy, rx, ry, startAngleRad, endAngleRad },
    nodes,
    crestAnchor: { x: 210, y: 146, z: 16 },
  };
}

export function buildProductPreviewScene(params: {
  config: ProductConfiguration;
  options: ProductOptionRecord[];
  beads: BeadCatalogRecord[];
}): PreviewSceneSpec {
  switch (params.config.kind) {
    case 'phone_beads':
      return buildPhoneBeadsSceneSpec(params.config, params.beads);
    case 'bracelet':
      return buildBraceletSceneSpec(params.config, params.options, params.beads);
    case 'necklace':
      return buildNecklaceSceneSpec(params.config, params.options);
    case 'ring':
      return buildRingSceneSpec(params.config, params.options, params.beads);
    default:
      return {
        kind: params.config.kind,
        config: params.config,
      };
  }
}
