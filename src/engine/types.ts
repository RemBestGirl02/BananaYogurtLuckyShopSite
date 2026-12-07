import type { BeadStringConstraints } from '../shared/beadConstraints';
import type {
  BeadCatalogRecord,
  ItemQuoteResult,
  KeepsakeMaterial,
  ProductConfiguration,
  ProductOptionRecord,
  ProductRecord,
  ProductSlug,
} from '../shared/types';

export type PreviewRendererMode = '2d' | '3d';

export type BeadMaterialCategory =
  | 'all'
  | 'Pearl'
  | 'Natural Stone'
  | 'Glass & Ceramic'
  | 'Metal'
  | 'Keepsake Resin';

export type BeadColourFamily =
  | 'all'
  | 'Ivory & Cream'
  | 'Greens & Sage'
  | 'Warm Amber & Gold'
  | 'Blush & Rose'
  | 'Blues & Slate'
  | 'Charcoal & Silver'
  | 'Keepsake';

export type BeadOrganisationMode = 'material' | 'size' | 'colour';

export interface BeadStringMetrics {
  beadCount: number;
  maxBeadCount: number;
  remainingSlots: number;
  totalLengthMm: number;
  maxLengthMm: number;
  remainingLengthMm: number;
  fillPercent: number;
  isWithinLimit: boolean;
  limitViolationMessage: string | null;
}

export type PhoneBeadLengthMetrics = BeadStringMetrics;

export interface StringMutationResult {
  ok: boolean;
  beadKeys: string[];
  nextSelectedIndex: number;
  reason?: string;
}

export interface OrganisedBeadGroup {
  groupKey: string;
  groupLabel: string;
  beads: BeadCatalogRecord[];
}

export interface BeadStarterPreset {
  key: string;
  label: string;
  subtitle: string;
  swatches: string[];
}

export interface PreviewBeadNode {
  index: number;
  beadKey: string;
  name: string;
  sizeMm: number;
  materialFinish: 'pearl' | 'stone' | 'glass' | 'ceramic' | 'metal' | 'resin';
  colorHex: string;
  secondaryHex: string | null;
  requiresMaterial: KeepsakeMaterial | null;
  enabled: boolean;
  /** Normalised 3D-ready world coordinates (units ~ px/mm) */
  position: { x: number; y: number; z: number };
  /** Radius in visual coordinate space */
  radius: number;
  /** Arc fraction along the fixed-length cord (0..1) */
  cordProgress: number;
}

export interface PhoneBeadsSceneSpec {
  kind: 'phone_beads';
  fixedCordLengthMm: number;
  usedCordLengthMm: number;
  maxBeadCount: number;
  cordGeometry: {
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    startAngleRad: number;
    endAngleRad: number;
  };
  nodes: PreviewBeadNode[];
}

export interface BraceletSceneSpec {
  kind: 'bracelet';
  designStyle: 'fully_beaded' | 'pendant_between_chains' | string;
  fitLabel: string;
  fixedCordLengthMm: number;
  usedCordLengthMm: number;
  maxBeadCount: number;
  keepsakeInfill: string;
  pendantKey: string;
  pendantLabel: string;
  cordGeometry: {
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    startAngleRad: number;
    endAngleRad: number;
  };
  /** Populated in fully_beaded mode with individual clickable beads */
  nodes: PreviewBeadNode[];
  /** 3D-ready anchor for pendant-between-chains mode */
  pendantAnchor: { x: number; y: number; z: number };
}

export interface NecklaceSceneSpec {
  kind: 'necklace';
  pendantKey: string;
  pendantLabel: string;
  chainMaterialLabel: string;
  chainLengthKey: string;
  chainLengthLabel: string;
  keepsakeInfill: string;
  keepsakeLabel: string;
  requiresMaterial: KeepsakeMaterial | null;
  leadTimeDays: number;
  dropY: number;
  /** 3D-ready points along the chain catenary + bail + pendant */
  chainCurve: Array<{ x: number; y: number; z: number }>;
  pendantAnchor: { x: number; y: number; z: number };
}

export interface RingSceneSpec {
  kind: 'ring';
  designStyle: 'diy_beaded' | 'existing_design' | string;
  ringSizeKey: string;
  ringSizeLabel: string;
  fixedCordLengthMm: number;
  usedCordLengthMm: number;
  maxBeadCount: number;
  existingDesignKey: string;
  existingDesignLabel: string;
  leadTimeDays: number;
  bandGeometry: {
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    startAngleRad: number;
    endAngleRad: number;
  };
  /** Populated in diy_beaded mode with individual clickable beads */
  nodes: PreviewBeadNode[];
  /** 3D-ready bezel/signet crest coordinates */
  crestAnchor: { x: number; y: number; z: number };
}

export interface GenericProductSceneSpec {
  kind: Extract<ProductSlug, 'perfume' | 'pet_choker'>;
  config: ProductConfiguration;
}

export type PreviewSceneSpec =
  | PhoneBeadsSceneSpec
  | BraceletSceneSpec
  | NecklaceSceneSpec
  | RingSceneSpec
  | GenericProductSceneSpec;

export type { BeadStringConstraints };

export interface CustomisationEngineSchema<
  TConfig extends ProductConfiguration = ProductConfiguration,
> {
  slug: ProductSlug;
  supports3DPreviewLater: boolean;
  createDefault: (
    options: ProductOptionRecord[],
    beads: BeadCatalogRecord[]
  ) => TConfig;
  quote: (params: {
    id: string;
    quantity: number;
    config: TConfig;
    products: ProductRecord[];
    options: ProductOptionRecord[];
    beads: BeadCatalogRecord[];
    standardLeadTimeDays: number;
  }) => ItemQuoteResult;
  buildSceneSpec: (params: {
    config: TConfig;
    options: ProductOptionRecord[];
    beads: BeadCatalogRecord[];
  }) => PreviewSceneSpec;
}
