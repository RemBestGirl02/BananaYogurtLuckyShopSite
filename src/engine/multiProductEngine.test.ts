import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getBraceletStringConstraints,
  getRingStringConstraints,
} from '../shared/beadConstraints';
import { calculateItemPriceAndMeta } from '../shared/pricing';
import type {
  BeadCatalogRecord,
  ProductOptionRecord,
  ProductRecord,
} from '../shared/types';
import {
  addBeadWithConstraints,
  buildStarterBeadKeysForConstraints,
  canAddBeadWithConstraints,
  computeBeadStringMetrics,
} from './beadStringEngine';
import {
  buildBraceletSceneSpec,
  buildNecklaceSceneSpec,
  buildRingSceneSpec,
} from './previewScene';

const beads: BeadCatalogRecord[] = [
  { id: 1, beadKey: 'seed_glass_ivory_4', name: 'Ivory Glass Seed', beadType: 'Miyuki Glass Seed', sizeMm: 4, colorHex: '#F5EFE2', secondaryHex: null, priceCents: 100, isPlaceholderPrice: true, requiresMaterial: null, enabled: true, sortOrder: 1 },
  { id: 2, beadKey: 'seed_glass_coastal_4', name: 'Coastal Blue Seed', beadType: 'Miyuki Glass Seed', sizeMm: 4, colorHex: '#7BA5B6', secondaryHex: null, priceCents: 100, isPlaceholderPrice: true, requiresMaterial: null, enabled: true, sortOrder: 2 },
  { id: 3, beadKey: 'gold_spacer_6', name: 'Brushed Brass Spacer', beadType: 'Metal', sizeMm: 6, colorHex: '#C29A49', secondaryHex: null, priceCents: 150, isPlaceholderPrice: true, requiresMaterial: null, enabled: true, sortOrder: 3 },
  { id: 4, beadKey: 'jade_stone_8', name: 'Celadon Jade', beadType: 'Natural Stone', sizeMm: 8, colorHex: '#7B9477', secondaryHex: null, priceCents: 300, isPlaceholderPrice: true, requiresMaterial: null, enabled: true, sortOrder: 4 },
  { id: 5, beadKey: 'rose_quartz_10', name: 'Rose Quartz Sphere', beadType: 'Natural Stone', sizeMm: 10, colorHex: '#E0B4B8', secondaryHex: null, priceCents: 350, isPlaceholderPrice: true, requiresMaterial: null, enabled: true, sortOrder: 5 },
  { id: 6, beadKey: 'pet_fur_bead_10', name: 'Pet Fur Keepsake Bead', beadType: 'Resin Keepsake', sizeMm: 10, colorHex: '#E7DFD2', secondaryHex: '#7D6A5A', priceCents: 900, isPlaceholderPrice: true, requiresMaterial: 'Pet Fur', enabled: true, sortOrder: 6 },
];

const products: ProductRecord[] = [
  { id: 4, slug: 'necklace', name: 'Keepsake Necklace', subtitle: '925', description: '', basePriceCents: 3800, isPlaceholderPrice: true, enabled: true, sortOrder: 4 },
  { id: 5, slug: 'bracelet', name: 'Artisan Bracelet', subtitle: 'Wrist', description: '', basePriceCents: 2600, isPlaceholderPrice: true, enabled: true, sortOrder: 5 },
  { id: 6, slug: 'ring', name: 'Custom Ring', subtitle: 'Band', description: '', basePriceCents: 2200, isPlaceholderPrice: true, enabled: true, sortOrder: 6 },
];

const options: ProductOptionRecord[] = [
  { id: 1, productSlug: 'bracelet', groupKey: 'design_style', groupLabel: 'Style', optionKey: 'fully_beaded', label: 'Fully Beaded Design', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 2, productSlug: 'bracelet', groupKey: 'design_style', groupLabel: 'Style', optionKey: 'pendant_between_chains', label: 'Pendant Between Chains', description: '', colorHex: null, priceDeltaCents: 1100, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: 45, enabled: true, sortOrder: 2 },
  { id: 3, productSlug: 'bracelet', groupKey: 'chain_length', groupLabel: 'Fit', optionKey: '15cm', label: '15 cm (Petite)', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 4, productSlug: 'bracelet', groupKey: 'chain_length', groupLabel: 'Fit', optionKey: '17cm', label: '17 cm (Standard)', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 2 },
  { id: 5, productSlug: 'bracelet', groupKey: 'chain_length', groupLabel: 'Fit', optionKey: '21cm', label: '21 cm (Extended)', description: '', colorHex: null, priceDeltaCents: 300, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 4 },
  { id: 6, productSlug: 'bracelet', groupKey: 'keepsake_infill', groupLabel: 'Keepsake', optionKey: 'none', label: 'None', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },

  { id: 7, productSlug: 'ring', groupKey: 'design_style', groupLabel: 'Style', optionKey: 'diy_beaded', label: 'DIY Beaded Ring', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 8, productSlug: 'ring', groupKey: 'design_style', groupLabel: 'Style', optionKey: 'existing_design', label: 'Studio Silver Design', description: '', colorHex: null, priceDeltaCents: 1800, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: 45, enabled: true, sortOrder: 2 },
  { id: 9, productSlug: 'ring', groupKey: 'ring_size', groupLabel: 'Size', optionKey: 'us_5', label: 'US 5 (49.3 mm)', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 10, productSlug: 'ring', groupKey: 'ring_size', groupLabel: 'Size', optionKey: 'us_9', label: 'US 9 (59.5 mm)', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 5 },
  { id: 11, productSlug: 'ring', groupKey: 'existing_design', groupLabel: 'Design', optionKey: 'oval_signet_silver', label: 'Brushed Oval Signet', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: 45, enabled: true, sortOrder: 1 },

  { id: 12, productSlug: 'necklace', groupKey: 'pendant', groupLabel: 'Pendant', optionKey: 'heart_medallion', label: 'Heirloom Heart', description: '', colorHex: null, priceDeltaCents: 400, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 13, productSlug: 'necklace', groupKey: 'chain_material', groupLabel: 'Chain', optionKey: 'sterling_silver_925', label: '925 Sterling Silver Chain', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 14, productSlug: 'necklace', groupKey: 'chain_length', groupLabel: 'Length', optionKey: '40cm', label: '40 cm', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 15, productSlug: 'necklace', groupKey: 'chain_length', groupLabel: 'Length', optionKey: '55cm', label: '55 cm', description: '', colorHex: null, priceDeltaCents: 600, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 2 },
  { id: 16, productSlug: 'necklace', groupKey: 'keepsake_infill', groupLabel: 'Keepsake', optionKey: 'pet_ashes', label: 'Pet Ashes Memorial Resin', description: '', colorHex: null, priceDeltaCents: 1000, isPlaceholderPrice: true, requiresMaterial: 'Pet Ashes', leadTimeDays: null, enabled: true, sortOrder: 1 },
];

test('bracelet bead engine dynamically enforces wrist size capacity and prices keepsake beads', () => {
  const c15 = getBraceletStringConstraints('15cm');
  const c21 = getBraceletStringConstraints('21cm');
  assert.equal(c15.maxLengthMm, 144);
  assert.equal(c21.maxLengthMm, 204);

  // Build 150mm (15 x 10mm beads) -> valid on 21cm, invalid on 15cm without silent trimming
  const fifteenLarge = Array.from({ length: 15 }, (_, idx) =>
    idx === 0 ? 'pet_fur_bead_10' : 'rose_quartz_10'
  );

  const valid21 = calculateItemPriceAndMeta({
    item: {
      id: 'br-21',
      productSlug: 'bracelet',
      quantity: 1,
      config: {
        kind: 'bracelet',
        designStyle: 'fully_beaded',
        beadPalette: 'moss_agate',
        beadKeys: fifteenLarge,
        pendant: 'oval_keepsake',
        chainLength: '21cm',
        keepsakeInfill: 'none',
      },
    },
    products,
    options,
    beads,
    standardLeadTimeDays: 14,
  });
  assert.equal(valid21.isValid, true);
  // 2600 base + 300 (21cm) + 900 (pet fur) + 14 * 350 = 8700
  assert.equal(valid21.unitPriceCents, 8700);
  assert.equal(valid21.requiresCustomerMaterials, true);
  assert.deepEqual(valid21.requiredMaterials, ['Pet Fur']);

  const invalid15 = calculateItemPriceAndMeta({
    item: {
      id: 'br-15',
      productSlug: 'bracelet',
      quantity: 1,
      config: {
        kind: 'bracelet',
        designStyle: 'fully_beaded',
        beadPalette: 'moss_agate',
        beadKeys: fifteenLarge,
        pendant: 'oval_keepsake',
        chainLength: '15cm',
        keepsakeInfill: 'none',
      },
    },
    products,
    options,
    beads,
    standardLeadTimeDays: 14,
  });
  assert.equal(invalid15.isValid, false);
  assert.match(invalid15.validationErrors[0]?.message || '', /150 mm.*144 mm/);

  const scene = buildBraceletSceneSpec(
    {
      kind: 'bracelet',
      designStyle: 'fully_beaded',
      beadPalette: 'moss_agate',
      beadKeys: fifteenLarge,
      pendant: 'oval_keepsake',
      chainLength: '21cm',
      keepsakeInfill: 'none',
    },
    options,
    beads
  );
  assert.equal(scene.nodes.length, 15);
  assert.equal(scene.usedCordLengthMm, 150);
  assert.equal(typeof scene.nodes[0].position.z, 'number');
});

test('ring bead engine enforces ring-size mm limits, blocks bulky >8mm/keepsake beads, and generates starter patterns', () => {
  const cUs5 = getRingStringConstraints('us_5');
  const cUs9 = getRingStringConstraints('us_9');
  assert.equal(cUs5.maxLengthMm, 60);
  assert.equal(cUs9.maxLengthMm, 76);

  // Bulky 10mm stone & keepsake beads must be rejected on delicate DIY ring bands
  const block10mm = canAddBeadWithConstraints([], beads[4], beads, cUs5);
  assert.equal(block10mm.allowed, false);
  assert.match(block10mm.reason || '', /Max bead size 8mm/i);

  const blockKeepsake = canAddBeadWithConstraints([], beads[5], beads, cUs5);
  assert.equal(blockKeepsake.allowed, false);

  const starterKeys = buildStarterBeadKeysForConstraints('coastal_glass', beads, cUs5);
  assert.ok(starterKeys.length >= 6);
  const metrics = computeBeadStringMetrics(starterKeys, beads, cUs5);
  assert.equal(metrics.isWithinLimit, true);

  // Adding 4mm bead respects remaining capacity
  const added = addBeadWithConstraints(
    Array.from({ length: 14 }, () => 'seed_glass_ivory_4'), // 56mm
    beads[0], // 4mm -> 60mm exact
    beads,
    cUs5
  );
  assert.equal(added.ok, true);
  // 16th bead fails by both bead count (15 max) and mm (60/60)
  const over = addBeadWithConstraints(added.beadKeys, beads[0], beads, cUs5);
  assert.equal(over.ok, false);

  const ringScene = buildRingSceneSpec(
    {
      kind: 'ring',
      designStyle: 'diy_beaded',
      beadedPalette: 'coastal_glass',
      beadKeys: added.beadKeys,
      existingDesign: 'oval_signet_silver',
      ringSize: 'us_5',
    },
    options,
    beads
  );
  assert.equal(ringScene.nodes.length, 15);
  assert.equal(ringScene.usedCordLengthMm, 60);
});

test('necklace scene spec tracks drop depth, 3D chain points, and keepsake material status', () => {
  const shortScene = buildNecklaceSceneSpec(
    {
      kind: 'necklace',
      pendant: 'heart_medallion',
      chainMaterial: 'sterling_silver_925',
      chainLength: '40cm',
      keepsakeInfill: 'pet_ashes',
    },
    options
  );
  const longScene = buildNecklaceSceneSpec(
    {
      kind: 'necklace',
      pendant: 'heart_medallion',
      chainMaterial: 'sterling_silver_925',
      chainLength: '55cm',
      keepsakeInfill: 'pet_ashes',
    },
    options
  );

  assert.ok(longScene.dropY > shortScene.dropY);
  assert.equal(shortScene.chainCurve.length, 17);
  assert.equal(shortScene.requiresMaterial, 'Pet Ashes');
  assert.equal(typeof shortScene.pendantAnchor.z, 'number');
});
