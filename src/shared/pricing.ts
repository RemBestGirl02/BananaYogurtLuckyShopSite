import {
  PHONE_BEADS_CONSTRAINTS,
  getBraceletStringConstraints,
  getRingStringConstraints,
  getPetChokerStringConstraints,
  type BeadStringConstraints,
} from './beadConstraints';
import type {
  BeadCatalogRecord,
  CartItemInput,
  ConfigValidationError,
  ItemQuoteResult,
  KeepsakeMaterial,
  OrderQuoteResult,
  OrderStatus,
  PriceLineItem,
  ProductConfiguration,
  ProductOptionRecord,
  ProductRecord,
  StoreSettings,
} from './types';

export const PHONE_BEADS_FIXED_LENGTH = PHONE_BEADS_CONSTRAINTS.maxBeads;
export const PHONE_BEADS_MAX_BEADS = PHONE_BEADS_CONSTRAINTS.maxBeads;
export const PHONE_BEADS_MAX_LENGTH_MM = PHONE_BEADS_CONSTRAINTS.maxLengthMm;

export function formatCurrency(cents: number, currency = 'USD'): string {
  const amount = cents / 100;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

export function addDaysIso(isoTimestamp: string, days: number): string {
  const date = new Date(isoTimestamp);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString();
}

export function computeProductionTimeline(params: {
  status: OrderStatus;
  requiresCustomerMaterials: boolean;
  leadTimeDays: number;
  createdAt: string;
  materialsReceivedAt: string | null;
  productionStartedAt: string | null;
}): {
  productionStartedAt: string | null;
  estimatedCompletionAt: string | null;
  countdownPaused: boolean;
} {
  if (params.status === 'Awaiting Customer Materials') {
    return {
      productionStartedAt: null,
      estimatedCompletionAt: null,
      countdownPaused: true,
    };
  }

  const startedAt =
    params.productionStartedAt ??
    (params.requiresCustomerMaterials ? params.materialsReceivedAt : params.createdAt);

  if (!startedAt) {
    return {
      productionStartedAt: null,
      estimatedCompletionAt: null,
      countdownPaused: true,
    };
  }

  return {
    productionStartedAt: startedAt,
    estimatedCompletionAt: addDaysIso(startedAt, params.leadTimeDays),
    countdownPaused: false,
  };
}

function findOption(
  options: ProductOptionRecord[],
  productSlug: string,
  groupKey: string,
  optionKey: string
): ProductOptionRecord | undefined {
  return options.find(
    (opt) =>
      opt.productSlug === productSlug &&
      opt.groupKey === groupKey &&
      opt.optionKey === optionKey
  );
}

function collectOption(params: {
  options: ProductOptionRecord[];
  productSlug: string;
  groupKey: string;
  groupDisplayName: string;
  optionKey: string;
  breakdown: PriceLineItem[];
  validationErrors: ConfigValidationError[];
  materialsSet: Set<KeepsakeMaterial>;
  leadTimeRef: { value: number };
  summaryParts: string[];
  includeLabelPrefix?: string;
}): ProductOptionRecord | undefined {
  const opt = findOption(
    params.options,
    params.productSlug,
    params.groupKey,
    params.optionKey
  );
  if (!opt) {
    params.validationErrors.push({
      code: 'OPTION_DISABLED',
      groupKey: params.groupKey,
      optionKey: params.optionKey,
      message: `${params.groupDisplayName} selection ("${params.optionKey}") is no longer in the catalog.`,
    });
    return undefined;
  }

  if (!opt.enabled) {
    params.validationErrors.push({
      code: 'OPTION_DISABLED',
      groupKey: params.groupKey,
      optionKey: params.optionKey,
      message: `${params.groupDisplayName} "${opt.label}" is currently unavailable. Please select an alternative.`,
    });
  }

  if (opt.priceDeltaCents !== 0) {
    params.breakdown.push({
      label: `${params.groupDisplayName}: ${opt.label}`,
      amountCents: opt.priceDeltaCents,
      isPlaceholder: opt.isPlaceholderPrice,
    });
  }

  if (opt.requiresMaterial) {
    params.materialsSet.add(opt.requiresMaterial);
  }

  if (typeof opt.leadTimeDays === 'number' && opt.leadTimeDays > params.leadTimeRef.value) {
    params.leadTimeRef.value = opt.leadTimeDays;
  }

  const prefix = params.includeLabelPrefix ? `${params.includeLabelPrefix}: ` : '';
  params.summaryParts.push(`${prefix}${opt.label}`);
  return opt;
}

function collectBeadSequence(params: {
  beadKeys: string[];
  beads: BeadCatalogRecord[];
  constraints: BeadStringConstraints;
  breakdown: PriceLineItem[];
  validationErrors: ConfigValidationError[];
  materialsSet: Set<KeepsakeMaterial>;
  summaryParts: string[];
}) {
  const {
    beadKeys,
    beads,
    constraints,
    breakdown,
    validationErrors,
    materialsSet,
    summaryParts,
  } = params;

  if (!Array.isArray(beadKeys) || beadKeys.length < constraints.minBeads) {
    validationErrors.push({
      code: 'INVALID_INPUT',
      groupKey: 'bead_slots',
      message: `Select at least ${constraints.minBeads} bead for your custom ${constraints.noun}.`,
    });
    return;
  }

  if (beadKeys.length > constraints.maxBeads) {
    validationErrors.push({
      code: 'INVALID_INPUT',
      groupKey: 'bead_slots',
      message: `Limited to ${constraints.maxBeads} beads maximum for ${constraints.fitLabel} (currently ${beadKeys.length}).`,
    });
  }

  let totalMm = 0;
  const beadCounts = new Map<string, { bead: BeadCatalogRecord; count: number }>();

  beadKeys.forEach((beadKey, idx) => {
    const bead = beads.find((b) => b.beadKey === beadKey);
    if (!bead) {
      validationErrors.push({
        code: 'OPTION_DISABLED',
        groupKey: 'bead_slots',
        optionKey: beadKey,
        slotIndex: idx,
        message: `Bead #${idx + 1} ("${beadKey}") is no longer in the catalog.`,
      });
      return;
    }

    totalMm += bead.sizeMm;
    if (!bead.enabled) {
      validationErrors.push({
        code: 'OPTION_DISABLED',
        groupKey: 'bead_slots',
        optionKey: beadKey,
        slotIndex: idx,
        message: `Bead #${idx + 1} "${bead.name}" is currently unavailable. Please replace or remove it.`,
      });
    }

    if (constraints.excludeKeepsakeBeads && bead.requiresMaterial) {
      validationErrors.push({
        code: 'INVALID_INPUT',
        groupKey: 'bead_slots',
        optionKey: beadKey,
        slotIndex: idx,
        message: `Bead #${idx + 1} "${bead.name}" is not available on ${constraints.noun}.`,
      });
    }

    if (
      constraints.maxSingleBeadSizeMm !== undefined &&
      bead.sizeMm > constraints.maxSingleBeadSizeMm
    ) {
      validationErrors.push({
        code: 'INVALID_INPUT',
        groupKey: 'bead_slots',
        optionKey: beadKey,
        slotIndex: idx,
        message: `Bead #${idx + 1} "${bead.name}" (${bead.sizeMm}mm) exceeds max ${constraints.maxSingleBeadSizeMm}mm bead diameter for ${constraints.noun}.`,
      });
    }

    if (bead.requiresMaterial) {
      materialsSet.add(bead.requiresMaterial);
    }

    const existing = beadCounts.get(bead.beadKey);
    if (existing) {
      existing.count += 1;
    } else {
      beadCounts.set(bead.beadKey, { bead, count: 1 });
    }
  });

  if (totalMm > constraints.maxLengthMm) {
    validationErrors.push({
      code: 'INVALID_INPUT',
      groupKey: 'bead_slots',
      message: `Selected beads total ${totalMm} mm, exceeding the ${constraints.maxLengthMm} mm capacity for ${constraints.fitLabel}.`,
    });
  }

  beadCounts.forEach(({ bead, count }) => {
    breakdown.push({
      label: `${bead.name} (${bead.sizeMm}mm ${bead.beadType}) × ${count}`,
      amountCents: bead.priceCents * count,
      isPlaceholder: bead.isPlaceholderPrice,
    });
    summaryParts.push(`${count}× ${bead.name}`);
  });
}

export function calculateItemPriceAndMeta(params: {
  item: CartItemInput;
  products: ProductRecord[];
  options: ProductOptionRecord[];
  beads: BeadCatalogRecord[];
  standardLeadTimeDays: number;
}): ItemQuoteResult {
  const { item, products, options, beads, standardLeadTimeDays } = params;
  const validationErrors: ConfigValidationError[] = [];
  const breakdown: PriceLineItem[] = [];
  const materialsSet = new Set<KeepsakeMaterial>();
  const summaryParts: string[] = [];

  const product = products.find((p) => p.slug === item.productSlug);
  if (!product) {
    return {
      id: item.id,
      productSlug: item.productSlug,
      productName: item.productSlug,
      quantity: Math.max(1, item.quantity),
      unitPriceCents: 0,
      lineTotalCents: 0,
      hasPlaceholderPricing: true,
      leadTimeDays: standardLeadTimeDays,
      requiresCustomerMaterials: false,
      requiredMaterials: [],
      breakdown: [],
      summaryText: 'Unknown product',
      validationErrors: [
        {
          code: 'PRODUCT_DISABLED',
          message: 'This product is no longer available.',
        },
      ],
      isValid: false,
    };
  }

  if (!product.enabled) {
    validationErrors.push({
      code: 'PRODUCT_DISABLED',
      message: `${product.name} is currently paused by the studio. Remove it from your bag or check back later.`,
    });
  }

  const quantity = Number.isInteger(item.quantity) && item.quantity > 0 ? item.quantity : 1;
  if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 25) {
    validationErrors.push({
      code: 'INVALID_INPUT',
      message: 'Quantity must be between 1 and 25.',
    });
  }

  breakdown.push({
    label: `${product.name} Base Craft`,
    amountCents: product.basePriceCents,
    isPlaceholder: product.isPlaceholderPrice,
  });

  const leadTimeRef = { value: standardLeadTimeDays };
  const cfg: ProductConfiguration = item.config;

  if (cfg.kind !== item.productSlug) {
    validationErrors.push({
      code: 'INVALID_INPUT',
      message: 'Configuration does not match product type.',
    });
  } else {
    switch (cfg.kind) {
      case 'perfume': {
        // Perfume is a 1-of-1 custom blend carrying a 45-day production lead time
        leadTimeRef.value = Math.max(leadTimeRef.value, 45);
        collectOption({
          options,
          productSlug: 'perfume',
          groupKey: 'bottle_size',
          groupDisplayName: 'Bottle Size',
          optionKey: cfg.bottleSize,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });
        collectOption({
          options,
          productSlug: 'perfume',
          groupKey: 'liquid_color',
          groupDisplayName: 'Liquid Colour',
          optionKey: cfg.liquidColor,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });
        const cleanName = (cfg.customBottleName || '').trim();
        if (!cleanName) {
          validationErrors.push({
            code: 'INVALID_INPUT',
            groupKey: 'custom_bottle_name',
            message: 'Please enter the name you would like printed on the bottle sticker.',
          });
        } else if (cleanName.length > 28) {
          validationErrors.push({
            code: 'INVALID_INPUT',
            groupKey: 'custom_bottle_name',
            message: 'Sticker name must be 28 characters or fewer.',
          });
        } else {
          summaryParts.push(`Sticker Name: "${cleanName}"`);
        }

        const cleanRequest = (cfg.bespokeRequest || '').trim();
        if (cleanRequest.length < 5) {
          validationErrors.push({
            code: 'INVALID_INPUT',
            groupKey: 'bespoke_request',
            message: 'Please describe your traits, mood, or scent request (at least 5 characters) so we can craft your 1-of-1 perfume.',
          });
        } else if (cleanRequest.length > 1000) {
          validationErrors.push({
            code: 'INVALID_INPUT',
            groupKey: 'bespoke_request',
            message: 'Bespoke request must be 1,000 characters or fewer.',
          });
        } else {
          const preview = cleanRequest.length > 120 ? `${cleanRequest.slice(0, 117)}...` : cleanRequest;
          summaryParts.push(`1-of-1 Request: "${preview}"`);
        }
        break;
      }

      case 'pet_choker': {
        collectOption({
          options,
          productSlug: 'pet_choker',
          groupKey: 'design_style',
          groupDisplayName: 'Collar Design',
          optionKey: cfg.designStyle,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });
        collectOption({
          options,
          productSlug: 'pet_choker',
          groupKey: 'leather_color',
          groupDisplayName: 'Leather',
          optionKey: cfg.leatherColor,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });
        if (Array.isArray(cfg.beadKeys)) {
          collectBeadSequence({
            beadKeys: cfg.beadKeys,
            beads,
            constraints: getPetChokerStringConstraints(cfg.collarSize),
            breakdown,
            validationErrors,
            materialsSet,
            summaryParts,
          });
        } else {
          collectOption({
            options,
            productSlug: 'pet_choker',
            groupKey: 'bead_palette',
            groupDisplayName: 'Bead Palette',
            optionKey: cfg.beadPalette,
            breakdown,
            validationErrors,
            materialsSet,
            leadTimeRef,
            summaryParts,
          });
        }
        collectOption({
          options,
          productSlug: 'pet_choker',
          groupKey: 'collar_size',
          groupDisplayName: 'Collar Size',
          optionKey: cfg.collarSize,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });
        collectOption({
          options,
          productSlug: 'pet_choker',
          groupKey: 'matching_bracelet',
          groupDisplayName: 'Matching Bracelet',
          optionKey: cfg.matchingBracelet,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });
        break;
      }

      case 'phone_beads': {
        collectBeadSequence({
          beadKeys: cfg.beadKeys,
          beads,
          constraints: PHONE_BEADS_CONSTRAINTS,
          breakdown,
          validationErrors,
          materialsSet,
          summaryParts,
        });
        break;
      }

      case 'necklace': {
        collectOption({
          options,
          productSlug: 'necklace',
          groupKey: 'pendant',
          groupDisplayName: 'Pendant',
          optionKey: cfg.pendant,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });
        collectOption({
          options,
          productSlug: 'necklace',
          groupKey: 'chain_material',
          groupDisplayName: 'Chain',
          optionKey: cfg.chainMaterial,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });
        collectOption({
          options,
          productSlug: 'necklace',
          groupKey: 'chain_length',
          groupDisplayName: 'Chain Length',
          optionKey: cfg.chainLength,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });
        collectOption({
          options,
          productSlug: 'necklace',
          groupKey: 'keepsake_infill',
          groupDisplayName: 'Keepsake Infill',
          optionKey: cfg.keepsakeInfill,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });
        break;
      }

      case 'bracelet': {
        collectOption({
          options,
          productSlug: 'bracelet',
          groupKey: 'design_style',
          groupDisplayName: 'Bracelet Style',
          optionKey: cfg.designStyle,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });

        if (cfg.designStyle === 'pendant_between_chains') {
          leadTimeRef.value = Math.max(leadTimeRef.value, 45);
          collectOption({
            options,
            productSlug: 'bracelet',
            groupKey: 'pendant',
            groupDisplayName: 'Center Pendant',
            optionKey: cfg.pendant,
            breakdown,
            validationErrors,
            materialsSet,
            leadTimeRef,
            summaryParts,
          });
          collectOption({
            options,
            productSlug: 'bracelet',
            groupKey: 'chain_length',
            groupDisplayName: 'Chain Length',
            optionKey: cfg.chainLength,
            breakdown,
            validationErrors,
            materialsSet,
            leadTimeRef,
            summaryParts,
          });
        } else {
          collectOption({
            options,
            productSlug: 'bracelet',
            groupKey: 'chain_length',
            groupDisplayName: 'Wrist Fit',
            optionKey: cfg.chainLength,
            breakdown,
            validationErrors,
            materialsSet,
            leadTimeRef,
            summaryParts,
          });
          if (Array.isArray(cfg.beadKeys)) {
            collectBeadSequence({
              beadKeys: cfg.beadKeys,
              beads,
              constraints: getBraceletStringConstraints(cfg.chainLength),
              breakdown,
              validationErrors,
              materialsSet,
              summaryParts,
            });
          } else {
            collectOption({
              options,
              productSlug: 'bracelet',
              groupKey: 'bead_palette',
              groupDisplayName: 'Bead Palette',
              optionKey: cfg.beadPalette,
              breakdown,
              validationErrors,
              materialsSet,
              leadTimeRef,
              summaryParts,
            });
          }
        }

        collectOption({
          options,
          productSlug: 'bracelet',
          groupKey: 'keepsake_infill',
          groupDisplayName: 'Keepsake Inclusion',
          optionKey: cfg.keepsakeInfill,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });
        break;
      }

      case 'ring': {
        collectOption({
          options,
          productSlug: 'ring',
          groupKey: 'design_style',
          groupDisplayName: 'Ring Style',
          optionKey: cfg.designStyle,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });

        collectOption({
          options,
          productSlug: 'ring',
          groupKey: 'ring_size',
          groupDisplayName: 'Ring Size',
          optionKey: cfg.ringSize,
          breakdown,
          validationErrors,
          materialsSet,
          leadTimeRef,
          summaryParts,
        });

        if (cfg.designStyle === 'existing_design') {
          leadTimeRef.value = Math.max(leadTimeRef.value, 45);
          collectOption({
            options,
            productSlug: 'ring',
            groupKey: 'existing_design',
            groupDisplayName: 'Artisan Silhouette',
            optionKey: cfg.existingDesign,
            breakdown,
            validationErrors,
            materialsSet,
            leadTimeRef,
            summaryParts,
          });
        } else if (Array.isArray(cfg.beadKeys)) {
          collectBeadSequence({
            beadKeys: cfg.beadKeys,
            beads,
            constraints: getRingStringConstraints(cfg.ringSize),
            breakdown,
            validationErrors,
            materialsSet,
            summaryParts,
          });
        } else {
          collectOption({
            options,
            productSlug: 'ring',
            groupKey: 'beaded_palette',
            groupDisplayName: 'Beaded Palette',
            optionKey: cfg.beadedPalette,
            breakdown,
            validationErrors,
            materialsSet,
            leadTimeRef,
            summaryParts,
          });
        }
        break;
      }
    }
  }

  const unitPriceCents = breakdown.reduce((sum, line) => sum + line.amountCents, 0);
  const lineTotalCents = unitPriceCents * quantity;
  const requiredMaterials = Array.from(materialsSet);
  const hasPlaceholderPricing = breakdown.some((b) => b.isPlaceholder);

  return {
    id: item.id,
    productSlug: item.productSlug,
    productName: product.name,
    quantity,
    unitPriceCents,
    lineTotalCents,
    hasPlaceholderPricing,
    leadTimeDays: leadTimeRef.value,
    requiresCustomerMaterials: requiredMaterials.length > 0,
    requiredMaterials,
    breakdown,
    summaryText: summaryParts.join(' · '),
    validationErrors,
    isValid: validationErrors.length === 0,
  };
}

export function calculateOrderQuote(params: {
  items: CartItemInput[];
  settings: StoreSettings;
  products: ProductRecord[];
  options: ProductOptionRecord[];
  beads: BeadCatalogRecord[];
}): OrderQuoteResult {
  const quotedItems = params.items.map((item) =>
    calculateItemPriceAndMeta({
      item,
      products: params.products,
      options: params.options,
      beads: params.beads,
      standardLeadTimeDays: params.settings.standardLeadTimeDays,
    })
  );

  const subtotalCents = quotedItems.reduce((sum, i) => sum + i.lineTotalCents, 0);
  const shippingCents = quotedItems.length > 0 ? params.settings.shippingCents : 0;
  const totalCents = subtotalCents + shippingCents;

  const materialUnion = new Set<KeepsakeMaterial>();
  let maxLeadTimeDays = params.settings.standardLeadTimeDays;
  for (const qi of quotedItems) {
    qi.requiredMaterials.forEach((m) => materialUnion.add(m));
    if (qi.leadTimeDays > maxLeadTimeDays) {
      maxLeadTimeDays = qi.leadTimeDays;
    }
  }

  const requiredMaterials = Array.from(materialUnion);
  const requiresCustomerMaterials = requiredMaterials.length > 0;
  const initialStatus: OrderStatus = requiresCustomerMaterials
    ? 'Awaiting Customer Materials'
    : 'In Production';

  const allItemsValid = quotedItems.length > 0 && quotedItems.every((i) => i.isValid);
  const canCheckout = !params.settings.salesPaused && allItemsValid;

  return {
    items: quotedItems,
    subtotalCents,
    shippingCents,
    totalCents,
    hasPlaceholderPricing: quotedItems.some((i) => i.hasPlaceholderPricing),
    maxLeadTimeDays,
    requiresCustomerMaterials,
    requiredMaterials,
    initialStatus,
    salesPaused: params.settings.salesPaused,
    pauseMessage: params.settings.pauseMessage,
    canCheckout,
  };
}
