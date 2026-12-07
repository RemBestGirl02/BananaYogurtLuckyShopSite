import { createDefaultConfig } from '../data/defaultConfigs';
import { calculateItemPriceAndMeta } from '../shared/pricing';
import type { ProductConfiguration, ProductSlug } from '../shared/types';
import { buildProductPreviewScene } from './previewScene';
import type { CustomisationEngineSchema } from './types';

function makeSchema<TConfig extends ProductConfiguration>(
  slug: ProductSlug,
  supports3DPreviewLater = true
): CustomisationEngineSchema<TConfig> {
  return {
    slug,
    supports3DPreviewLater,
    createDefault: (options, beads) =>
      createDefaultConfig(slug, options, beads) as TConfig,
    quote: ({
      id,
      quantity,
      config,
      products,
      options,
      beads,
      standardLeadTimeDays,
    }) =>
      calculateItemPriceAndMeta({
        item: { id, productSlug: slug, quantity, config },
        products,
        options,
        beads,
        standardLeadTimeDays,
      }),
    buildSceneSpec: ({ config, options, beads }) =>
      buildProductPreviewScene({ config, options, beads }),
  };
}

export const CUSTOMISATION_ENGINE_REGISTRY: Record<
  ProductSlug,
  CustomisationEngineSchema
> = {
  perfume: makeSchema('perfume', true),
  pet_choker: makeSchema('pet_choker', true),
  phone_beads: makeSchema('phone_beads', true),
  necklace: makeSchema('necklace', true),
  bracelet: makeSchema('bracelet', true),
  ring: makeSchema('ring', true),
};
