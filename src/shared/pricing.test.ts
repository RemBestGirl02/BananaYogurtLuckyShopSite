import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHONE_BEADS_FIXED_LENGTH,
  calculateItemPriceAndMeta,
  calculateOrderQuote,
  computeProductionTimeline,
} from './pricing';
import type {
  BeadCatalogRecord,
  ProductOptionRecord,
  ProductRecord,
  StoreSettings,
} from './types';

const settings: StoreSettings = {
  id: 1,
  salesPaused: false,
  pauseMessage: '',
  whatsappNumber: '15551234567',
  shopEmail: 'studio@bananayogurtlucky.shop',
  standardLeadTimeDays: 14,
  shippingCents: 800,
  currency: 'USD',
  updatedAt: '2026-12-06T00:00:00.000Z',
};

const products: ProductRecord[] = [
  {
    id: 1,
    slug: 'perfume',
    name: 'Custom Perfume',
    subtitle: 'Bespoke scent & bottle',
    description: 'Custom fragrance',
    basePriceCents: 3000,
    isPlaceholderPrice: true,
    enabled: true,
    sortOrder: 1,
  },
  {
    id: 2,
    slug: 'phone_beads',
    name: 'Phone Bead String',
    subtitle: 'Fixed-length strap',
    description: 'Individual bead selection',
    basePriceCents: 1200,
    isPlaceholderPrice: true,
    enabled: true,
    sortOrder: 2,
  },
  {
    id: 3,
    slug: 'bracelet',
    name: 'Custom Bracelet',
    subtitle: 'Beaded or pendant chain',
    description: 'Artisan bracelet',
    basePriceCents: 1800,
    isPlaceholderPrice: true,
    enabled: true,
    sortOrder: 3,
  },
  {
    id: 4,
    slug: 'ring',
    name: 'Custom Ring',
    subtitle: 'DIY beaded or artisan ring',
    description: 'Handcrafted ring',
    basePriceCents: 1500,
    isPlaceholderPrice: true,
    enabled: true,
    sortOrder: 4,
  },
];

const options: ProductOptionRecord[] = [
  { id: 2, productSlug: 'perfume', groupKey: 'bottle_size', groupLabel: 'Size', optionKey: '30ml', label: '30ml', description: '', colorHex: null, priceDeltaCents: 500, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: 45, enabled: true, sortOrder: 1 },
  { id: 4, productSlug: 'perfume', groupKey: 'liquid_color', groupLabel: 'Liquid Colour', optionKey: 'champagne', label: 'Champagne', description: '', colorHex: '#E9C98B', priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },

  { id: 6, productSlug: 'bracelet', groupKey: 'design_style', groupLabel: 'Style', optionKey: 'fully_beaded', label: 'Fully Beaded', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 7, productSlug: 'bracelet', groupKey: 'design_style', groupLabel: 'Style', optionKey: 'pendant_between_chains', label: 'Pendant & Chains', description: '', colorHex: null, priceDeltaCents: 900, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: 45, enabled: true, sortOrder: 2 },
  { id: 8, productSlug: 'bracelet', groupKey: 'bead_palette', groupLabel: 'Beads', optionKey: 'moss_agate', label: 'Moss Agate', description: '', colorHex: '#6F856B', priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 9, productSlug: 'bracelet', groupKey: 'pendant', groupLabel: 'Pendant', optionKey: 'oval_keepsake', label: 'Oval Keepsake', description: '', colorHex: null, priceDeltaCents: 400, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 10, productSlug: 'bracelet', groupKey: 'chain_length', groupLabel: 'Length', optionKey: '17cm', label: '17cm', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 11, productSlug: 'bracelet', groupKey: 'keepsake_infill', groupLabel: 'Keepsake', optionKey: 'none', label: 'None', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 12, productSlug: 'bracelet', groupKey: 'keepsake_infill', groupLabel: 'Keepsake', optionKey: 'pet_fur', label: 'Pet Fur', description: '', colorHex: null, priceDeltaCents: 600, isPlaceholderPrice: true, requiresMaterial: 'Pet Fur', leadTimeDays: null, enabled: true, sortOrder: 2 },

  { id: 13, productSlug: 'ring', groupKey: 'design_style', groupLabel: 'Style', optionKey: 'diy_beaded', label: 'DIY Beaded', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 14, productSlug: 'ring', groupKey: 'design_style', groupLabel: 'Style', optionKey: 'existing_design', label: 'Existing Design', description: '', colorHex: null, priceDeltaCents: 1200, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: 45, enabled: true, sortOrder: 2 },
  { id: 15, productSlug: 'ring', groupKey: 'beaded_palette', groupLabel: 'Palette', optionKey: 'coastal', label: 'Coastal', description: '', colorHex: '#7A9EB1', priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 16, productSlug: 'ring', groupKey: 'existing_design', groupLabel: 'Design', optionKey: 'oval_signet', label: 'Oval Signet', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
  { id: 17, productSlug: 'ring', groupKey: 'ring_size', groupLabel: 'Size', optionKey: 'us_7', label: 'US 7', description: '', colorHex: null, priceDeltaCents: 0, isPlaceholderPrice: true, requiresMaterial: null, leadTimeDays: null, enabled: true, sortOrder: 1 },
];

const beads: BeadCatalogRecord[] = [
  { id: 1, beadKey: 'pearl_8mm', name: 'Freshwater Pearl', beadType: 'Pearl', sizeMm: 8, colorHex: '#F7F4EC', secondaryHex: null, priceCents: 200, isPlaceholderPrice: true, requiresMaterial: null, enabled: true, sortOrder: 1 },
  { id: 2, beadKey: 'pet_fur_10mm', name: 'Pet Fur Keepsake Bead', beadType: 'Resin Keepsake', sizeMm: 10, colorHex: '#E5DDD0', secondaryHex: '#8C7A6B', priceCents: 800, isPlaceholderPrice: true, requiresMaterial: 'Pet Fur', enabled: true, sortOrder: 2 },
  { id: 3, beadKey: 'disabled_jade', name: 'Rare Jade', beadType: 'Stone', sizeMm: 8, colorHex: '#6F856B', secondaryHex: null, priceCents: 300, isPlaceholderPrice: true, requiresMaterial: null, enabled: false, sortOrder: 3 },
];

test('perfume calculates server price, enforces 45-day lead time, and requires bespoke traits request', () => {
  const quote = calculateItemPriceAndMeta({
    item: {
      id: 'item-1',
      productSlug: 'perfume',
      quantity: 2,
      config: {
        kind: 'perfume',
        bottleSize: '30ml',
        liquidColor: 'champagne',
        customBottleName: 'Mochi Mist',
        bespokeRequest: 'Calm rainy Sunday morning, soft white tea, warm cedar, gentle and cosy.',
      },
    },
    products,
    options,
    beads,
    standardLeadTimeDays: settings.standardLeadTimeDays,
  });

  assert.equal(quote.isValid, true);
  assert.equal(quote.unitPriceCents, 3500);
  assert.equal(quote.lineTotalCents, 7000);
  assert.equal(quote.leadTimeDays, 45);
  assert.equal(quote.requiresCustomerMaterials, false);

  const missingTraits = calculateItemPriceAndMeta({
    item: {
      id: 'item-2',
      productSlug: 'perfume',
      quantity: 1,
      config: {
        kind: 'perfume',
        bottleSize: '30ml',
        liquidColor: 'champagne',
        customBottleName: 'Mochi Mist',
        bespokeRequest: '',
      },
    },
    products,
    options,
    beads,
    standardLeadTimeDays: settings.standardLeadTimeDays,
  });

  assert.equal(missingTraits.isValid, false);
  assert.equal(missingTraits.validationErrors[0]?.groupKey, 'bespoke_request');
});

test('phone bead string sums individual beads and flags Pet Fur material requirement', () => {
  const beadKeys = Array.from({ length: PHONE_BEADS_FIXED_LENGTH }, (_, idx) =>
    idx === 5 ? 'pet_fur_10mm' : 'pearl_8mm'
  );

  const orderQuote = calculateOrderQuote({
    items: [
      {
        id: 'pb-1',
        productSlug: 'phone_beads',
        quantity: 1,
        config: { kind: 'phone_beads', beadKeys },
      },
    ],
    settings,
    products,
    options,
    beads,
  });

  // 1200 base + 11 * 200 + 800 = 4200 + 800 shipping = 5000
  assert.equal(orderQuote.subtotalCents, 4200);
  assert.equal(orderQuote.totalCents, 5000);
  assert.equal(orderQuote.requiresCustomerMaterials, true);
  assert.deepEqual(orderQuote.requiredMaterials, ['Pet Fur']);
  assert.equal(orderQuote.initialStatus, 'Awaiting Customer Materials');
  assert.equal(orderQuote.canCheckout, true);
});

test('disabled bead option flags validation error without silently changing customer config', () => {
  const beadKeys = Array.from({ length: PHONE_BEADS_FIXED_LENGTH }, (_, idx) =>
    idx === 2 ? 'disabled_jade' : 'pearl_8mm'
  );

  const quote = calculateItemPriceAndMeta({
    item: {
      id: 'pb-2',
      productSlug: 'phone_beads',
      quantity: 1,
      config: { kind: 'phone_beads', beadKeys },
    },
    products,
    options,
    beads,
    standardLeadTimeDays: settings.standardLeadTimeDays,
  });

  assert.equal(quote.isValid, false);
  assert.equal(quote.validationErrors[0]?.code, 'OPTION_DISABLED');
  assert.equal(quote.validationErrors[0]?.slotIndex, 2);
  assert.equal(beadKeys[2], 'disabled_jade');
});

test('bracelet pendant-and-chain and ring existing design enforce 45-day lead time while beaded uses standard', () => {
  const beadedBracelet = calculateItemPriceAndMeta({
    item: {
      id: 'b-1',
      productSlug: 'bracelet',
      quantity: 1,
      config: {
        kind: 'bracelet',
        designStyle: 'fully_beaded',
        beadPalette: 'moss_agate',
        pendant: 'oval_keepsake',
        chainLength: '17cm',
        keepsakeInfill: 'none',
      },
    },
    products,
    options,
    beads,
    standardLeadTimeDays: 14,
  });
  assert.equal(beadedBracelet.leadTimeDays, 14);

  const chainBracelet = calculateItemPriceAndMeta({
    item: {
      id: 'b-2',
      productSlug: 'bracelet',
      quantity: 1,
      config: {
        kind: 'bracelet',
        designStyle: 'pendant_between_chains',
        beadPalette: 'moss_agate',
        pendant: 'oval_keepsake',
        chainLength: '17cm',
        keepsakeInfill: 'pet_fur',
      },
    },
    products,
    options,
    beads,
    standardLeadTimeDays: 14,
  });
  assert.equal(chainBracelet.leadTimeDays, 45);
  assert.equal(chainBracelet.requiresCustomerMaterials, true);

  const existingRing = calculateItemPriceAndMeta({
    item: {
      id: 'r-1',
      productSlug: 'ring',
      quantity: 1,
      config: {
        kind: 'ring',
        designStyle: 'existing_design',
        beadedPalette: 'coastal',
        existingDesign: 'oval_signet',
        ringSize: 'us_7',
      },
    },
    products,
    options,
    beads,
    standardLeadTimeDays: 14,
  });
  assert.equal(existingRing.leadTimeDays, 45);
});

test('production countdown stays paused while awaiting materials and starts only when materials arrive', () => {
  const awaiting = computeProductionTimeline({
    status: 'Awaiting Customer Materials',
    requiresCustomerMaterials: true,
    leadTimeDays: 45,
    createdAt: '2026-12-01T00:00:00.000Z',
    materialsReceivedAt: null,
    productionStartedAt: null,
  });
  assert.equal(awaiting.countdownPaused, true);
  assert.equal(awaiting.productionStartedAt, null);
  assert.equal(awaiting.estimatedCompletionAt, null);

  const started = computeProductionTimeline({
    status: 'In Production',
    requiresCustomerMaterials: true,
    leadTimeDays: 45,
    createdAt: '2026-12-01T00:00:00.000Z',
    materialsReceivedAt: '2026-12-10T00:00:00.000Z',
    productionStartedAt: '2026-12-10T00:00:00.000Z',
  });
  assert.equal(started.countdownPaused, false);
  assert.equal(started.productionStartedAt, '2026-12-10T00:00:00.000Z');
  assert.equal(started.estimatedCompletionAt, '2027-01-24T00:00:00.000Z');
});
