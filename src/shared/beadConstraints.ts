import type { ProductSlug } from './types';

export interface BeadStringConstraints {
  productSlug: Extract<ProductSlug, 'phone_beads' | 'bracelet' | 'ring' | 'pet_choker'>;
  noun: string;
  fitLabel: string;
  minBeads: number;
  maxBeads: number;
  maxLengthMm: number;
  maxSingleBeadSizeMm?: number;
  excludeKeepsakeBeads?: boolean;
}

export const PHONE_BEADS_CONSTRAINTS: BeadStringConstraints = {
  productSlug: 'phone_beads',
  noun: 'cord',
  fitLabel: '104 mm Fixed Cord',
  minBeads: 1,
  maxBeads: 12,
  maxLengthMm: 104,
};

export function getBraceletStringConstraints(chainLength: string): BeadStringConstraints {
  switch (chainLength) {
    case '15cm':
      return {
        productSlug: 'bracelet',
        noun: 'bracelet strand',
        fitLabel: '15 cm (Petite Wrist)',
        minBeads: 1,
        maxBeads: 20,
        maxLengthMm: 144,
      };
    case '19cm':
      return {
        productSlug: 'bracelet',
        noun: 'bracelet strand',
        fitLabel: '19 cm (Relaxed Wrist)',
        minBeads: 1,
        maxBeads: 25,
        maxLengthMm: 184,
      };
    case '21cm':
      return {
        productSlug: 'bracelet',
        noun: 'bracelet strand',
        fitLabel: '21 cm (Extended Wrist)',
        minBeads: 1,
        maxBeads: 28,
        maxLengthMm: 204,
      };
    case '17cm':
    default:
      return {
        productSlug: 'bracelet',
        noun: 'bracelet strand',
        fitLabel: '17 cm (Standard Wrist)',
        minBeads: 1,
        maxBeads: 22,
        maxLengthMm: 164,
      };
  }
}

export function getRingStringConstraints(ringSize: string): BeadStringConstraints {
  switch (ringSize) {
    case 'us_5':
      return {
        productSlug: 'ring',
        noun: 'ring band',
        fitLabel: 'US 5 (49.3 mm)',
        minBeads: 1,
        maxBeads: 15,
        maxLengthMm: 60,
        maxSingleBeadSizeMm: 8,
        excludeKeepsakeBeads: true,
      };
    case 'us_6':
      return {
        productSlug: 'ring',
        noun: 'ring band',
        fitLabel: 'US 6 (51.9 mm)',
        minBeads: 1,
        maxBeads: 16,
        maxLengthMm: 64,
        maxSingleBeadSizeMm: 8,
        excludeKeepsakeBeads: true,
      };
    case 'us_8':
      return {
        productSlug: 'ring',
        noun: 'ring band',
        fitLabel: 'US 8 (57.0 mm)',
        minBeads: 1,
        maxBeads: 18,
        maxLengthMm: 72,
        maxSingleBeadSizeMm: 8,
        excludeKeepsakeBeads: true,
      };
    case 'us_9':
      return {
        productSlug: 'ring',
        noun: 'ring band',
        fitLabel: 'US 9 (59.5 mm)',
        minBeads: 1,
        maxBeads: 19,
        maxLengthMm: 76,
        maxSingleBeadSizeMm: 8,
        excludeKeepsakeBeads: true,
      };
    case 'us_7':
    default:
      return {
        productSlug: 'ring',
        noun: 'ring band',
        fitLabel: 'US 7 (54.4 mm)',
        minBeads: 1,
        maxBeads: 17,
        maxLengthMm: 68,
        maxSingleBeadSizeMm: 8,
        excludeKeepsakeBeads: true,
      };
  }
}

export function getPetChokerStringConstraints(collarSize: string): BeadStringConstraints {
  switch (collarSize) {
    case 'xs_22cm':
      return {
        productSlug: 'pet_choker',
        noun: 'collar bead strand',
        fitLabel: 'XS (20–24 cm)',
        minBeads: 1,
        maxBeads: 11,
        maxLengthMm: 95,
      };
    case 'm_34cm':
      return {
        productSlug: 'pet_choker',
        noun: 'collar bead strand',
        fitLabel: 'M (31–37 cm)',
        minBeads: 1,
        maxBeads: 16,
        maxLengthMm: 140,
      };
    case 'l_42cm':
      return {
        productSlug: 'pet_choker',
        noun: 'collar bead strand',
        fitLabel: 'L (38–45 cm)',
        minBeads: 1,
        maxBeads: 20,
        maxLengthMm: 175,
      };
    case 's_28cm':
    default:
      return {
        productSlug: 'pet_choker',
        noun: 'collar bead strand',
        fitLabel: 'S (25–30 cm)',
        minBeads: 1,
        maxBeads: 13,
        maxLengthMm: 115,
      };
  }
}

