import test from 'node:test';
import assert from 'node:assert/strict';
import type { BeadCatalogRecord } from '../shared/types';
import {
  PHONE_BEADS_MAX_BEADS,
  PHONE_BEADS_MAX_LENGTH_MM,
  addBeadToString,
  computePhoneBeadMetrics,
  fillRemainingCordWithBead,
  filterBeadCatalog,
  organiseBeadLibrary,
  removeBeadFromString,
  reorderBeadInString,
  replaceBeadInString,
} from './phoneBeadsEngine';
import { buildPhoneBeadsSceneSpec } from './previewScene';

const sampleBeads: BeadCatalogRecord[] = [
  { id: 1, beadKey: 'seed_6', name: 'Seed Pearl', beadType: 'Pearl', sizeMm: 6, colorHex: '#EFE8DA', secondaryHex: null, priceCents: 200, isPlaceholderPrice: true, requiresMaterial: null, enabled: true, sortOrder: 1 },
  { id: 2, beadKey: 'jade_8', name: 'Celadon Jade', beadType: 'Natural Stone', sizeMm: 8, colorHex: '#7B9477', secondaryHex: null, priceCents: 300, isPlaceholderPrice: true, requiresMaterial: null, enabled: true, sortOrder: 2 },
  { id: 3, beadKey: 'rose_10', name: 'Rose Quartz', beadType: 'Natural Stone', sizeMm: 10, colorHex: '#E0B4B8', secondaryHex: null, priceCents: 350, isPlaceholderPrice: true, requiresMaterial: null, enabled: true, sortOrder: 3 },
  { id: 4, beadKey: 'brass_6', name: 'Brass Spacer', beadType: 'Metal', sizeMm: 6, colorHex: '#C29A49', secondaryHex: null, priceCents: 150, isPlaceholderPrice: true, requiresMaterial: null, enabled: true, sortOrder: 4 },
  { id: 5, beadKey: 'pet_fur_10', name: 'Pet Fur Bead', beadType: 'Resin Keepsake', sizeMm: 10, colorHex: '#E7DFD2', secondaryHex: '#7D6A5A', priceCents: 900, isPlaceholderPrice: true, requiresMaterial: 'Pet Fur', enabled: true, sortOrder: 5 },
  { id: 6, beadKey: 'confetti_10', name: 'Confetti Bead', beadType: 'Resin Keepsake', sizeMm: 10, colorHex: '#EAE4DA', secondaryHex: '#D47B6A', priceCents: 800, isPlaceholderPrice: true, requiresMaterial: 'Confetti', enabled: true, sortOrder: 6 },
];

test('add, remove, and rearrange beads update sequence and physical length metrics', () => {
  const initial = ['seed_6', 'jade_8', 'rose_10'];
  const added = addBeadToString(initial, sampleBeads[4], sampleBeads);
  assert.equal(added.ok, true);
  assert.deepEqual(added.beadKeys, ['seed_6', 'jade_8', 'rose_10', 'pet_fur_10']);

  const moved = reorderBeadInString(added.beadKeys, 3, 1);
  assert.equal(moved.ok, true);
  assert.deepEqual(moved.beadKeys, ['seed_6', 'pet_fur_10', 'jade_8', 'rose_10']);
  assert.equal(moved.nextSelectedIndex, 1);

  const removed = removeBeadFromString(moved.beadKeys, 2);
  assert.equal(removed.ok, true);
  assert.deepEqual(removed.beadKeys, ['seed_6', 'pet_fur_10', 'rose_10']);

  const metrics = computePhoneBeadMetrics(removed.beadKeys, sampleBeads);
  assert.equal(metrics.totalLengthMm, 26);
  assert.equal(metrics.remainingLengthMm, PHONE_BEADS_MAX_LENGTH_MM - 26);
  assert.equal(metrics.isWithinLimit, true);
});

test('enforces fixed 104mm physical length and max 12 beads without mutating state', () => {
  // 10 beads of 10mm = 100mm -> adding another 10mm bead (110mm > 104mm) must be rejected
  const tenLarge = Array.from({ length: 10 }, () => 'rose_10');
  const blockedByMm = addBeadToString(tenLarge, sampleBeads[2], sampleBeads);
  assert.equal(blockedByMm.ok, false);
  assert.equal(blockedByMm.beadKeys.length, 10);
  assert.match(blockedByMm.reason || '', /104\s*mm|left/i);

  // Even a 6mm bead would make 106mm > 104mm, so blocked
  const blocked6mm = addBeadToString(tenLarge, sampleBeads[0], sampleBeads);
  assert.equal(blocked6mm.ok, false);

  // 12 beads of 6mm = 72mm -> adding a 13th bead must be rejected by max bead count
  const twelveSmall = Array.from({ length: PHONE_BEADS_MAX_BEADS }, () => 'seed_6');
  const blockedByCount = addBeadToString(twelveSmall, sampleBeads[0], sampleBeads);
  assert.equal(blockedByCount.ok, false);
  assert.equal(blockedByCount.beadKeys.length, PHONE_BEADS_MAX_BEADS);
  assert.match(blockedByCount.reason || '', /Max 12 beads/i);

  // Swapping an 8mm bead for 10mm near 104mm is blocked if it pushes over 104mm
  const nearFull = [
    ...Array.from({ length: 9 }, () => 'rose_10'), // 90mm
    'jade_8', // 98mm
    'seed_6', // 104mm
  ];
  const swapFail = replaceBeadInString(nearFull, 9, sampleBeads[2], sampleBeads); // +2mm -> 106mm
  assert.equal(swapFail.ok, false);
  assert.deepEqual(swapFail.beadKeys, nearFull);
});

test('fillRemainingCord respects both bead count and physical mm length', () => {
  const start = ['pet_fur_10', 'confetti_10']; // 20mm used, 84mm left
  const filled = fillRemainingCordWithBead(start, sampleBeads[2], sampleBeads); // 10mm
  assert.equal(filled.ok, true);
  // 20 + 8*10 = 100mm (10 beads, adding 11th would be 110mm > 104mm)
  assert.equal(filled.beadKeys.length, 10);
  const metrics = computePhoneBeadMetrics(filled.beadKeys, sampleBeads);
  assert.equal(metrics.totalLengthMm, 100);
  assert.equal(metrics.isWithinLimit, true);
});

test('organises and filters bead library by material/type, size, and colour', () => {
  const byMaterial = organiseBeadLibrary(sampleBeads, 'material');
  assert.ok(byMaterial.some((g) => g.groupKey === 'Keepsake Resin'));
  assert.ok(byMaterial.some((g) => g.groupKey === 'Pearl'));

  const bySize = organiseBeadLibrary(sampleBeads, 'size');
  assert.deepEqual(
    bySize.map((g) => g.groupKey),
    ['6mm', '8mm', '10mm']
  );

  const byColour = organiseBeadLibrary(sampleBeads, 'colour');
  assert.ok(byColour.some((g) => g.groupKey === 'Keepsake'));
  assert.ok(byColour.some((g) => g.groupKey === 'Greens & Sage'));

  const filtered = filterBeadCatalog(sampleBeads, {
    sizeMm: 10,
    materialCategory: 'Keepsake Resin',
    colourFamily: 'all',
  });
  assert.equal(filtered.length, 2);
});

test('buildPhoneBeadsSceneSpec computes 3D-ready coordinates matching bead count and mm sizes', () => {
  const spec = buildPhoneBeadsSceneSpec(
    { kind: 'phone_beads', beadKeys: ['seed_6', 'pet_fur_10', 'confetti_10'] },
    sampleBeads
  );
  assert.equal(spec.fixedCordLengthMm, 104);
  assert.equal(spec.usedCordLengthMm, 26);
  assert.equal(spec.nodes.length, 3);
  assert.equal(spec.nodes[0].requiresMaterial, null);
  assert.equal(spec.nodes[1].requiresMaterial, 'Pet Fur');
  assert.equal(spec.nodes[2].requiresMaterial, 'Confetti');
  assert.ok(spec.nodes[1].radius > spec.nodes[0].radius);
  assert.equal(typeof spec.nodes[0].position.z, 'number');
  // Middle bead sits cleanly in upper arch of the strap
  assert.ok(spec.nodes[1].position.y < spec.cordGeometry.cy);
});
