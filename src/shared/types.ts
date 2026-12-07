export type ProductSlug =
  | 'perfume'
  | 'pet_choker'
  | 'phone_beads'
  | 'necklace'
  | 'bracelet'
  | 'ring';

export type KeepsakeMaterial = 'Pet Fur' | 'Pet Ashes' | 'Confetti';

export type OrderStatus =
  | 'Awaiting Customer Materials'
  | 'In Production'
  | 'Ready to Ship'
  | 'Shipped'
  | 'Completed'
  | 'Cancelled';

export interface StoreSettings {
  id: number;
  salesPaused: boolean;
  pauseMessage: string;
  whatsappNumber: string;
  shopEmail: string;
  standardLeadTimeDays: number;
  shippingCents: number;
  currency: string;
  updatedAt: string;
}

export interface ProductRecord {
  id: number;
  slug: ProductSlug;
  name: string;
  subtitle: string;
  description: string;
  basePriceCents: number;
  isPlaceholderPrice: boolean;
  enabled: boolean;
  sortOrder: number;
}

export interface ProductOptionRecord {
  id: number;
  productSlug: ProductSlug;
  groupKey: string;
  groupLabel: string;
  optionKey: string;
  label: string;
  description: string;
  colorHex: string | null;
  priceDeltaCents: number;
  isPlaceholderPrice: boolean;
  requiresMaterial: KeepsakeMaterial | null;
  leadTimeDays: number | null;
  enabled: boolean;
  sortOrder: number;
}

export interface BeadCatalogRecord {
  id: number;
  beadKey: string;
  name: string;
  beadType: string;
  sizeMm: number;
  colorHex: string;
  secondaryHex: string | null;
  priceCents: number;
  isPlaceholderPrice: boolean;
  requiresMaterial: KeepsakeMaterial | null;
  enabled: boolean;
  sortOrder: number;
}

export interface PerfumeConfig {
  kind: 'perfume';
  bottleSize: string;
  liquidColor: string;
  customBottleName: string;
  bespokeRequest: string;
  bottleMaterial?: string;
  printStyle?: 'label' | 'direct_print';
}

export interface PetChokerConfig {
  kind: 'pet_choker';
  designStyle: 'half_leather_half_bead' | 'full_collar_loose_strand' | string;
  leatherColor: string;
  beadPalette: string;
  collarSize: string;
  beadKeys?: string[];
  matchingBracelet: string;
}

export interface PhoneBeadsConfig {
  kind: 'phone_beads';
  beadKeys: string[];
}

export interface NecklaceConfig {
  kind: 'necklace';
  pendant: string;
  chainMaterial: string;
  chainLength: string;
  keepsakeInfill: string;
}

export interface BraceletConfig {
  kind: 'bracelet';
  designStyle: 'fully_beaded' | 'pendant_between_chains' | string;
  beadPalette: string;
  beadKeys?: string[];
  pendant: string;
  chainLength: string;
  keepsakeInfill: string;
}

export interface RingConfig {
  kind: 'ring';
  designStyle: 'diy_beaded' | 'existing_design' | string;
  beadedPalette: string;
  beadKeys?: string[];
  existingDesign: string;
  ringSize: string;
}

export type ProductConfiguration =
  | PerfumeConfig
  | PetChokerConfig
  | PhoneBeadsConfig
  | NecklaceConfig
  | BraceletConfig
  | RingConfig;

export interface CartItemInput {
  id: string;
  productSlug: ProductSlug;
  quantity: number;
  config: ProductConfiguration;
}

export interface ConfigValidationError {
  code: 'PRODUCT_DISABLED' | 'OPTION_DISABLED' | 'INVALID_INPUT' | 'SALES_PAUSED';
  groupKey?: string;
  optionKey?: string;
  slotIndex?: number;
  message: string;
}

export interface PriceLineItem {
  label: string;
  amountCents: number;
  isPlaceholder: boolean;
}

export interface ItemQuoteResult {
  id: string;
  productSlug: ProductSlug;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  hasPlaceholderPricing: boolean;
  leadTimeDays: number;
  requiresCustomerMaterials: boolean;
  requiredMaterials: KeepsakeMaterial[];
  breakdown: PriceLineItem[];
  summaryText: string;
  validationErrors: ConfigValidationError[];
  isValid: boolean;
}

export interface OrderQuoteResult {
  items: ItemQuoteResult[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  hasPlaceholderPricing: boolean;
  maxLeadTimeDays: number;
  requiresCustomerMaterials: boolean;
  requiredMaterials: KeepsakeMaterial[];
  initialStatus: OrderStatus;
  salesPaused: boolean;
  pauseMessage: string;
  canCheckout: boolean;
}

export interface OrderItemRecord {
  id: number;
  orderId: number;
  productSlug: ProductSlug;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  leadTimeDays: number;
  requiresMaterials: boolean;
  requiredMaterials: KeepsakeMaterial[];
  config: ProductConfiguration;
  summaryText: string;
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  notes: string;
  status: OrderStatus;
  requiresCustomerMaterials: boolean;
  requiredMaterials: KeepsakeMaterial[];
  leadTimeDays: number;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  paymentMethod: string;
  paymentReference: string;
  emailConfirmationBody: string;
  createdAt: string;
  materialsReceivedAt: string | null;
  productionStartedAt: string | null;
  estimatedCompletionAt: string | null;
  items: OrderItemRecord[];
}

export interface StorefrontCatalogPayload {
  settings: StoreSettings;
  products: ProductRecord[];
  options: ProductOptionRecord[];
  beads: BeadCatalogRecord[];
}
