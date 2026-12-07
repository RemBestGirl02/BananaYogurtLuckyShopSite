import { PHONE_BEADS_CONSTRAINTS } from '../shared/beadConstraints';
import type { BeadCatalogRecord } from '../shared/types';
import {
  addBeadWithConstraints,
  canAddBeadWithConstraints,
  canReplaceBeadWithConstraints,
  classifyBeadColour,
  classifyBeadMaterial,
  computeBeadStringMetrics,
  fillRemainingWithConstraints,
  filterBeadCatalog,
  organiseBeadLibrary,
  removeBeadFromString,
  reorderBeadInString,
  replaceBeadWithConstraints,
} from './beadStringEngine';
import type { PhoneBeadLengthMetrics, StringMutationResult } from './types';

export const PHONE_BEADS_MAX_BEADS = PHONE_BEADS_CONSTRAINTS.maxBeads;
export const PHONE_BEADS_MAX_LENGTH_MM = PHONE_BEADS_CONSTRAINTS.maxLengthMm;
export const PHONE_BEADS_MIN_BEADS = PHONE_BEADS_CONSTRAINTS.minBeads;

export {
  classifyBeadColour,
  classifyBeadMaterial,
  filterBeadCatalog,
  organiseBeadLibrary,
  removeBeadFromString,
  reorderBeadInString,
};

export function computePhoneBeadMetrics(
  beadKeys: string[],
  beads: BeadCatalogRecord[]
): PhoneBeadLengthMetrics {
  return computeBeadStringMetrics(beadKeys, beads, PHONE_BEADS_CONSTRAINTS);
}

export function canAddBeadToString(
  currentBeadKeys: string[],
  candidate: BeadCatalogRecord,
  beads: BeadCatalogRecord[]
): { allowed: boolean; reason?: string } {
  return canAddBeadWithConstraints(currentBeadKeys, candidate, beads, PHONE_BEADS_CONSTRAINTS);
}

export function canReplaceBeadInString(
  currentBeadKeys: string[],
  slotIndex: number,
  candidate: BeadCatalogRecord,
  beads: BeadCatalogRecord[]
): { allowed: boolean; reason?: string } {
  return canReplaceBeadWithConstraints(
    currentBeadKeys,
    slotIndex,
    candidate,
    beads,
    PHONE_BEADS_CONSTRAINTS
  );
}

export function addBeadToString(
  currentBeadKeys: string[],
  candidate: BeadCatalogRecord,
  beads: BeadCatalogRecord[],
  insertAtIndex?: number
): StringMutationResult {
  return addBeadWithConstraints(
    currentBeadKeys,
    candidate,
    beads,
    PHONE_BEADS_CONSTRAINTS,
    insertAtIndex
  );
}

export function replaceBeadInString(
  currentBeadKeys: string[],
  slotIndex: number,
  candidate: BeadCatalogRecord,
  beads: BeadCatalogRecord[]
): StringMutationResult {
  return replaceBeadWithConstraints(
    currentBeadKeys,
    slotIndex,
    candidate,
    beads,
    PHONE_BEADS_CONSTRAINTS
  );
}

export function fillRemainingCordWithBead(
  currentBeadKeys: string[],
  candidate: BeadCatalogRecord,
  beads: BeadCatalogRecord[]
): StringMutationResult {
  return fillRemainingWithConstraints(currentBeadKeys, candidate, beads, PHONE_BEADS_CONSTRAINTS);
}
