import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { addDaysIso } from '../shared/pricing';
import type {
  BeadCatalogRecord,
  KeepsakeMaterial,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  ProductConfiguration,
  ProductOptionRecord,
  ProductRecord,
  ProductSlug,
  StoreSettings,
} from '../shared/types';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'shop.db');

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema(db);
  seedDatabaseIfEmpty(db);
  dbInstance = db;
  return db;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS store_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      sales_paused INTEGER NOT NULL DEFAULT 0,
      pause_message TEXT NOT NULL DEFAULT '',
      whatsapp_number TEXT NOT NULL DEFAULT '',
      shop_email TEXT NOT NULL DEFAULT '',
      standard_lead_time_days INTEGER NOT NULL DEFAULT 14,
      shipping_cents INTEGER NOT NULL DEFAULT 800,
      currency TEXT NOT NULL DEFAULT 'USD',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_auth (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      claimed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      description TEXT NOT NULL,
      base_price_cents INTEGER NOT NULL,
      is_placeholder_price INTEGER NOT NULL DEFAULT 1,
      enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS product_options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_slug TEXT NOT NULL,
      group_key TEXT NOT NULL,
      group_label TEXT NOT NULL,
      option_key TEXT NOT NULL,
      label TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      color_hex TEXT,
      price_delta_cents INTEGER NOT NULL DEFAULT 0,
      is_placeholder_price INTEGER NOT NULL DEFAULT 1,
      requires_material TEXT,
      lead_time_days INTEGER,
      enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      UNIQUE(product_slug, group_key, option_key)
    );

    CREATE TABLE IF NOT EXISTS bead_catalog (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bead_key TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      bead_type TEXT NOT NULL,
      size_mm INTEGER NOT NULL,
      color_hex TEXT NOT NULL,
      secondary_hex TEXT,
      price_cents INTEGER NOT NULL DEFAULT 0,
      is_placeholder_price INTEGER NOT NULL DEFAULT 1,
      requires_material TEXT,
      enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL,
      requires_customer_materials INTEGER NOT NULL DEFAULT 0,
      required_materials_json TEXT NOT NULL DEFAULT '[]',
      lead_time_days INTEGER NOT NULL,
      subtotal_cents INTEGER NOT NULL,
      shipping_cents INTEGER NOT NULL,
      total_cents INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      payment_reference TEXT NOT NULL,
      email_confirmation_body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      materials_received_at TEXT,
      production_started_at TEXT,
      estimated_completion_at TEXT
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_slug TEXT NOT NULL,
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price_cents INTEGER NOT NULL,
      line_total_cents INTEGER NOT NULL,
      lead_time_days INTEGER NOT NULL,
      requires_materials INTEGER NOT NULL DEFAULT 0,
      required_materials_json TEXT NOT NULL DEFAULT '[]',
      config_json TEXT NOT NULL,
      summary_text TEXT NOT NULL
    );
  `);
}

function seedDatabaseIfEmpty(db: DatabaseSync): void {
  const settingsRow = db.prepare('SELECT id FROM store_settings WHERE id = 1').get();
  if (!settingsRow) {
    db.prepare(`
      INSERT INTO store_settings (
        id, sales_paused, pause_message, whatsapp_number, shop_email,
        standard_lead_time_days, shipping_cents, currency, updated_at
      ) VALUES (1, 0, ?, ?, ?, 14, 800, 'USD', ?)
    `).run(
      'Our studio is currently taking a brief crafting pause. Existing orders continue as scheduled.',
      '15550192834',
      'studio@bananayogurtlucky.shop',
      new Date().toISOString()
    );
  }

  const productCount = db.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number };
  if (productCount.cnt === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (slug, name, subtitle, description, base_price_cents, is_placeholder_price, enabled, sort_order)
      VALUES (?, ?, ?, ?, ?, 1, 1, ?)
    `);

    const seedProducts: Array<[ProductSlug, string, string, string, number, number]> = [
      [
        'perfume',
        'Custom Perfume',
        '1-of-1 Bespoke Composition',
        'A one-of-a-kind fragrance composed exclusively from your personal traits, memories, and scent request. Simply select your bottle size, liquid colour, and custom name on the sticker. Hand-macerated over 45 days.',
        4500,
        1,
      ],
      [
        'pet_choker',
        'Pet Choker',
        'Leather & Bead Collar',
        'Tailored in your choice of half-leather half-bead construction or a full circular leather collar accented by a draped loose bead strand, with an optional matching bracelet for you.',
        3200,
        2,
      ],
      [
        'phone_beads',
        'Phone Bead String',
        'Fixed-Length Custom Strap',
        'Design every bead position along a fixed 12-bead woven cord. Mix freshwater pearls, natural stones, ceramic accents, and optional keepsake resin beads holding pet fur or confetti.',
        1500,
        3,
      ],
      [
        'necklace',
        'Keepsake Necklace',
        '925 Sterling Silver',
        'Crafted on an adjustable 925 sterling silver chain with your choice of pendant silhouette and optional keepsake preservation for pet fur, pet ashes, or celebratory confetti.',
        3800,
        4,
      ],
      [
        'bracelet',
        'Artisan Bracelet',
        'Beaded or Pendant Chain',
        'Choose between an organic fully beaded wrist piece or a silver pendant suspended between two delicate chain sections. Optional pet fur or confetti keepsake inlay.',
        2600,
        5,
      ],
      [
        'ring',
        'Custom Ring',
        'DIY Beaded or Studio Silver',
        'Select either a delicate hand-woven DIY beaded band or one of our curated silver studio silhouettes crafted to your exact ring size.',
        2200,
        6,
      ],
    ];

    for (const row of seedProducts) {
      insertProduct.run(...row);
    }
  }

  const optionCount = db.prepare('SELECT COUNT(*) as cnt FROM product_options').get() as { cnt: number };
  if (optionCount.cnt === 0) {
    const insertOpt = db.prepare(`
      INSERT INTO product_options (
        product_slug, group_key, group_label, option_key, label, description,
        color_hex, price_delta_cents, is_placeholder_price, requires_material,
        lead_time_days, enabled, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 1, ?)
    `);

    const seedOptions: Array<
      [
        ProductSlug,
        string,
        string,
        string,
        string,
        string,
        string | null,
        number,
        KeepsakeMaterial | null,
        number | null,
        number,
      ]
    > = [
      // PERFUME (only bottle_size & liquid_color options; scent is 1-of-1 bespoke customer request)
      ['perfume', 'bottle_size', 'Bottle Size', '15ml', '15 ml Travel Flacon', 'Compact pocket glass flacon.', null, 0, null, 45, 1],
      ['perfume', 'bottle_size', 'Bottle Size', '30ml', '30 ml Studio Bottle', 'Classic everyday atelier bottle.', null, 1000, null, 45, 2],
      ['perfume', 'bottle_size', 'Bottle Size', '50ml', '50 ml Keepsake Flacon', 'Generous vanity display glass.', null, 1800, null, 45, 3],

      ['perfume', 'liquid_color', 'Liquid Colour', 'pale_champagne', 'Pale Champagne', 'Clear sunlit botanical hue.', '#EAD9B0', 0, null, null, 1],
      ['perfume', 'liquid_color', 'Liquid Colour', 'golden_honey', 'Golden Honey', 'Warm amber-gold liquid.', '#D69E4E', 0, null, null, 2],
      ['perfume', 'liquid_color', 'Liquid Colour', 'soft_rose', 'Soft Rosewater', 'Subtle petal blush tint.', '#E2B4B4', 100, null, null, 3],
      ['perfume', 'liquid_color', 'Liquid Colour', 'botanical_sage', 'Botanical Sage', 'Fresh herbal green tint.', '#B8C4AE', 100, null, null, 4],
      ['perfume', 'liquid_color', 'Liquid Colour', 'twilight_plum', 'Twilight Plum', 'Muted violet-berry tint.', '#B9A7C4', 100, null, null, 5],

      // PET CHOKER
      ['pet_choker', 'design_style', 'Collar Structure', 'half_leather_half_bead', 'Half-Leather, Half-Bead', 'Seamless split between supple leather and gemstone beads.', null, 0, null, null, 1],
      ['pet_choker', 'design_style', 'Collar Structure', 'full_collar_loose_strand', 'Full Circular Leather + Draped Bead Strand', 'Complete leather collar with a loose bead strand attached between two brass rings.', null, 700, null, null, 2],

      ['pet_choker', 'leather_color', 'Leather Hide', 'saddle_tan', 'Saddle Tan', 'Warm vegetable-tanned caramel leather.', '#9F6438', 0, null, null, 1],
      ['pet_choker', 'leather_color', 'Leather Hide', 'espresso', 'Dark Espresso', 'Rich roasted chestnut hide.', '#433027', 0, null, null, 2],
      ['pet_choker', 'leather_color', 'Leather Hide', 'ivory_cream', 'Warm Ivory', 'Soft cream calfskin.', '#ECE5D8', 200, null, null, 3],
      ['pet_choker', 'leather_color', 'Leather Hide', 'dusty_rose', 'Dusty Rose', 'Muted blush leather.', '#C29B98', 200, null, null, 4],
      ['pet_choker', 'leather_color', 'Leather Hide', 'obsidian', 'Obsidian Black', 'Matte charcoal black hide.', '#262322', 0, null, null, 5],

      ['pet_choker', 'bead_palette', 'Bead Palette', 'earth_jasper', 'Earth & Turquoise Mix', 'Natural turquoise, tiger eye, and moss agate.', '#4A8E89', 0, null, null, 1],
      ['pet_choker', 'bead_palette', 'Bead Palette', 'freshwater_pearl', 'Ivory Pearl & Gold', 'Lustrous freshwater pearls with brass spacers.', '#F2ECE1', 300, null, null, 2],
      ['pet_choker', 'bead_palette', 'Bead Palette', 'jade_amber', 'Celadon Jade & Honey', 'Soft green jade paired with warm amber glass.', '#7E997B', 200, null, null, 3],
      ['pet_choker', 'bead_palette', 'Bead Palette', 'rose_quartz', 'Rose Quartz & Moonstone', 'Pale pink quartz and milky moonstone.', '#DFAFB1', 300, null, null, 4],

      ['pet_choker', 'collar_size', 'Neck Fit', 'xs_22cm', 'XS (20–24 cm)', 'Toy breeds & cats.', null, 0, null, null, 1],
      ['pet_choker', 'collar_size', 'Neck Fit', 's_28cm', 'S (25–30 cm)', 'Small dogs & Shiba puppies.', null, 0, null, null, 2],
      ['pet_choker', 'collar_size', 'Neck Fit', 'm_34cm', 'M (31–37 cm)', 'Medium breeds.', null, 200, null, null, 3],
      ['pet_choker', 'collar_size', 'Neck Fit', 'l_42cm', 'L (38–45 cm)', 'Large breeds.', null, 400, null, null, 4],

      ['pet_choker', 'matching_bracelet', 'Companion Piece', 'none', 'Collar Only', 'Single custom pet choker.', null, 0, null, null, 1],
      ['pet_choker', 'matching_bracelet', 'Companion Piece', 'matching_bracelet', 'Add Matching Owner Bracelet', 'Handcrafted matching bracelet in the same leather & bead palette.', null, 1400, null, null, 2],

      // NECKLACE
      ['necklace', 'pendant', 'Pendant Silhouette', 'round_medallion', 'Round Medallion', 'Minimalist brushed silver disc.', null, 0, null, null, 1],
      ['necklace', 'pendant', 'Pendant Silhouette', 'botanical_locket', 'Oval Botanical Locket', 'Sculpted oval frame with glass window.', null, 400, null, null, 2],
      ['necklace', 'pendant', 'Pendant Silhouette', 'teardrop_cabochon', 'Teardrop Cabochon', 'Soft domed resin bezel.', null, 300, null, null, 3],
      ['necklace', 'pendant', 'Pendant Silhouette', 'heart_medallion', 'Heirloom Heart', 'Hand-finished curved silver heart.', null, 400, null, null, 4],
      ['necklace', 'pendant', 'Pendant Silhouette', 'minimalist_bar', 'Vertical Keepsake Bar', 'Slim architectural pendant.', null, 200, null, null, 5],

      ['necklace', 'chain_material', 'Chain Metal', 'sterling_silver_925', '925 Sterling Silver Chain', 'Hypoallergenic solid 925 sterling silver.', null, 0, null, null, 1],

      ['necklace', 'chain_length', 'Adjustable Chain Length', '40cm', '40 cm (Collarbone + 3 cm extender)', 'Sits delicately at the collarbone.', null, 0, null, null, 1],
      ['necklace', 'chain_length', 'Adjustable Chain Length', '45cm', '45 cm (Classic + 3 cm extender)', 'Everyday pendant drop.', null, 200, null, null, 2],
      ['necklace', 'chain_length', 'Adjustable Chain Length', '50cm', '50 cm (Mid-chest + 3 cm extender)', 'Ideal for layering.', null, 400, null, null, 3],
      ['necklace', 'chain_length', 'Adjustable Chain Length', '55cm', '55 cm (Long + 3 cm extender)', 'Statement length.', null, 600, null, null, 4],

      ['necklace', 'keepsake_infill', 'Keepsake Inclusion', 'none', 'Classic Solid Silver (No Materials Needed)', 'Engraved or plain silver finish.', null, 0, null, null, 1],
      ['necklace', 'keepsake_infill', 'Keepsake Inclusion', 'pet_fur', 'Pet Fur Keepsake Inlay', 'Requires mailing a small pinch of pet fur after checkout.', null, 800, 'Pet Fur', null, 2],
      ['necklace', 'keepsake_infill', 'Keepsake Inclusion', 'pet_ashes', 'Pet Ashes Memorial Resin', 'Requires mailing a tiny portion of ashes after checkout.', null, 1000, 'Pet Ashes', null, 3],
      ['necklace', 'keepsake_infill', 'Keepsake Inclusion', 'confetti', 'Celebration Confetti Inlay', 'Requires mailing your confetti flakes after checkout.', null, 700, 'Confetti', null, 4],

      // BRACELET
      ['bracelet', 'design_style', 'Bracelet Construction', 'fully_beaded', 'Fully Beaded Design', 'Hand-strung gemstone & pearl wrist piece.', null, 0, null, null, 1],
      ['bracelet', 'design_style', 'Bracelet Construction', 'pendant_between_chains', 'Pendant Between Two Chain Sections', 'Central keepsake pendant linked to dual 925 silver chains (45-day craft).', null, 1100, null, 45, 2],

      ['bracelet', 'bead_palette', 'Bead Palette', 'moss_agate', 'Moss Agate & Moonstone', 'Forest green agate paired with milky moonstone.', '#6A7F68', 0, null, null, 1],
      ['bracelet', 'bead_palette', 'Bead Palette', 'honey_citrine', 'Golden Citrine & Pearl', 'Warm honey tones with ivory pearls.', '#D4A459', 200, null, null, 2],
      ['bracelet', 'bead_palette', 'Bead Palette', 'rose_morganite', 'Rose Morganite Mix', 'Soft blush quartz and frosted glass.', '#D9A7AA', 200, null, null, 3],
      ['bracelet', 'bead_palette', 'Bead Palette', 'slate_labradorite', 'Labradorite & Silver', 'Cool charcoal shimmer with silver beads.', '#6E7781', 300, null, null, 4],

      ['bracelet', 'pendant', 'Center Pendant', 'oval_keepsake', 'Oval Keepsake Charm', 'Brushed oval bezel.', null, 0, null, 45, 1],
      ['bracelet', 'pendant', 'Center Pendant', 'botanical_disc', 'Stamped Botanical Disc', 'Hand-stamped leaf motif.', null, 200, null, 45, 2],
      ['bracelet', 'pendant', 'Center Pendant', 'heart_charm', 'Petite Heart Bezel', 'Soft domed heart frame.', null, 200, null, 45, 3],

      ['bracelet', 'chain_length', 'Chain / Wrist Length', '15cm', '15 cm (Petite)', 'Snug wrist fit.', null, 0, null, null, 1],
      ['bracelet', 'chain_length', 'Chain / Wrist Length', '17cm', '17 cm (Standard)', 'Classic wrist fit.', null, 0, null, null, 2],
      ['bracelet', 'chain_length', 'Chain / Wrist Length', '19cm', '19 cm (Relaxed)', 'Looser drape.', null, 200, null, null, 3],
      ['bracelet', 'chain_length', 'Chain / Wrist Length', '21cm', '21 cm (Extended)', 'Generous fit.', null, 300, null, null, 4],

      ['bracelet', 'keepsake_infill', 'Keepsake Inclusion', 'none', 'No Keepsake Inclusion', 'Standard finish.', null, 0, null, null, 1],
      ['bracelet', 'keepsake_infill', 'Keepsake Inclusion', 'pet_fur', 'Pet Fur Keepsake', 'Requires mailing a small pinch of pet fur.', null, 700, 'Pet Fur', null, 2],
      ['bracelet', 'keepsake_infill', 'Keepsake Inclusion', 'confetti', 'Confetti Inclusion', 'Requires mailing your celebration confetti.', null, 600, 'Confetti', null, 3],

      // RING
      ['ring', 'design_style', 'Ring Type', 'diy_beaded', 'DIY Beaded Ring', 'Hand-woven Japanese glass seed-bead band.', null, 0, null, null, 1],
      ['ring', 'design_style', 'Ring Type', 'existing_design', 'Existing Studio Silver Design', 'Hand-cast 925 sterling silver silhouette (45-day craft).', null, 1800, null, 45, 2],

      ['ring', 'beaded_palette', 'Seed Bead Palette', 'coastal_glass', 'Coastal Sea-Glass', 'Soft sky blue, ivory, and gold seed beads.', '#7BA5B6', 0, null, null, 1],
      ['ring', 'beaded_palette', 'Seed Bead Palette', 'warm_honey', 'Warm Honey & Cream', 'Ochre gold, buttercream, and champagne.', '#C99B4E', 0, null, null, 2],
      ['ring', 'beaded_palette', 'Seed Bead Palette', 'pearl_sage', 'Sage & Seed Pearl', 'Muted celadon green and petite pearls.', '#889C83', 200, null, null, 3],
      ['ring', 'beaded_palette', 'Seed Bead Palette', 'midnight_seed', 'Midnight & Silver', 'Deep slate blue with sterling accents.', '#3E4C5E', 100, null, null, 4],

      ['ring', 'existing_design', 'Studio Design', 'oval_signet_silver', 'Brushed Oval Signet', 'Smooth concave bezel signet ring.', null, 0, null, 45, 1],
      ['ring', 'existing_design', 'Studio Design', 'twisted_band_silver', 'Twisted Rope Band', 'Fine hand-twisted sterling band.', null, 200, null, 45, 2],
      ['ring', 'existing_design', 'Studio Design', 'bezel_solitaire', 'Minimalist Bezel Band', 'Low-profile cabochon ring.', null, 400, null, 45, 3],

      ['ring', 'ring_size', 'Ring Size', 'us_5', 'US 5 (49.3 mm)', 'Petite ring size.', null, 0, null, null, 1],
      ['ring', 'ring_size', 'Ring Size', 'us_6', 'US 6 (51.9 mm)', 'Small-medium size.', null, 0, null, null, 2],
      ['ring', 'ring_size', 'Ring Size', 'us_7', 'US 7 (54.4 mm)', 'Standard medium size.', null, 0, null, null, 3],
      ['ring', 'ring_size', 'Ring Size', 'us_8', 'US 8 (57.0 mm)', 'Medium-large size.', null, 0, null, null, 4],
      ['ring', 'ring_size', 'Ring Size', 'us_9', 'US 9 (59.5 mm)', 'Large size.', null, 0, null, null, 5],
    ];

    for (const row of seedOptions) {
      insertOpt.run(...row);
    }
  }

  const beadCount = db.prepare('SELECT COUNT(*) as cnt FROM bead_catalog').get() as { cnt: number };
  if (beadCount.cnt === 0) {
    const insertBead = db.prepare(`
      INSERT INTO bead_catalog (
        bead_key, name, bead_type, size_mm, color_hex, secondary_hex,
        price_cents, is_placeholder_price, requires_material, enabled, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, 1, ?)
    `);

    const seedBeads: Array<
      [string, string, string, number, string, string | null, number, KeepsakeMaterial | null, number]
    > = [
      ['freshwater_pearl_8', 'Freshwater Pearl', 'Pearl', 8, '#F6F1E7', '#FFFDF9', 300, null, 1],
      ['seed_pearl_6', 'Petite Seed Pearl', 'Pearl', 6, '#EFE8DA', '#FFFDF9', 200, null, 2],
      ['jade_stone_8', 'Celadon Jade', 'Natural Stone', 8, '#7B9477', '#A5BBA1', 300, null, 3],
      ['honey_amber_8', 'Honey Amber Glass', 'Faceted Glass', 8, '#C8893A', '#EAC07B', 250, null, 4],
      ['rose_quartz_10', 'Rose Quartz Sphere', 'Natural Stone', 10, '#E0B4B8', '#F2D8DA', 350, null, 5],
      ['ceramic_butter_10', 'Buttercream Ceramic', 'Glazed Ceramic', 10, '#E8D9B5', '#F7EED8', 300, null, 6],
      ['cobalt_glass_8', 'Coastal Cobalt Glass', 'Lampwork Glass', 8, '#4F728F', '#8FB0C9', 250, null, 7],
      ['gold_spacer_6', 'Brushed Brass Spacer', 'Metal', 6, '#C29A49', '#E6C987', 150, null, 8],
      ['silver_spacer_6', '925 Silver Spacer', 'Metal', 6, '#C4C8CC', '#ECEEF0', 200, null, 9],
      ['pet_fur_bead_10', 'Pet Fur Keepsake Bead', 'Resin Keepsake', 10, '#E7DFD2', '#7D6A5A', 900, 'Pet Fur', 10],
      ['confetti_bead_10', 'Confetti Keepsake Bead', 'Resin Keepsake', 10, '#EAE4DA', '#D47B6A', 800, 'Confetti', 11],
    ];

    for (const row of seedBeads) {
      insertBead.run(...row);
    }
  }

  // Ensure additional 4mm & 6mm size/colour varieties exist idempotently
  const extraBeads: Array<
    [string, string, string, number, string, string | null, number, KeepsakeMaterial | null, number]
  > = [
    ['onyx_stone_6', 'Obsidian Onyx', 'Natural Stone', 6, '#2E2B29', '#5A5551', 250, null, 12],
    ['seafoam_glass_6', 'Seafoam Glass', 'Faceted Glass', 6, '#8DB6AC', '#C1DCD5', 220, null, 13],
    ['seed_glass_ivory_4', 'Ivory Glass Seed', 'Miyuki Glass Seed', 4, '#F5EFE2', '#FFFDF8', 100, null, 14],
    ['seed_glass_coastal_4', 'Coastal Blue Seed', 'Miyuki Glass Seed', 4, '#7BA5B6', '#B3CFD9', 100, null, 15],
    ['seed_glass_sage_4', 'Celadon Sage Seed', 'Miyuki Glass Seed', 4, '#889C83', '#B8C4AE', 100, null, 16],
    ['gold_seed_4', '14k Gold-Plated Seed', 'Metal', 4, '#C9A154', '#EBD094', 120, null, 17],
  ];
  const insertExtraBead = db.prepare(`
    INSERT OR IGNORE INTO bead_catalog (
      bead_key, name, bead_type, size_mm, color_hex, secondary_hex,
      price_cents, is_placeholder_price, requires_material, enabled, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, 1, ?)
  `);
  for (const row of extraBeads) {
    insertExtraBead.run(...row);
  }

  // Ensure existing DBs reflect the 1-of-1 bespoke perfume model (only bottle_size & liquid_color options)
  db.prepare(
    `DELETE FROM product_options WHERE product_slug = 'perfume' AND group_key NOT IN ('bottle_size', 'liquid_color')`
  ).run();
  db.prepare(
    `UPDATE products SET subtitle = ?, description = ? WHERE slug = 'perfume'`
  ).run(
    '1-of-1 Bespoke Composition',
    'A one-of-a-kind fragrance composed exclusively from your personal traits, memories, and scent request. Simply select your bottle size, liquid colour, and custom name on the sticker. Hand-macerated over 45 days.'
  );
}

export function getStoreSettings(): StoreSettings {
  const db = getDb();
  const row = db.prepare('SELECT * FROM store_settings WHERE id = 1').get() as Record<string, unknown>;
  return {
    id: Number(row.id),
    salesPaused: Boolean(row.sales_paused),
    pauseMessage: String(row.pause_message),
    whatsappNumber: String(row.whatsapp_number),
    shopEmail: String(row.shop_email),
    standardLeadTimeDays: Number(row.standard_lead_time_days),
    shippingCents: Number(row.shipping_cents),
    currency: String(row.currency),
    updatedAt: String(row.updated_at),
  };
}

export function updateStoreSettings(patch: Partial<{
  salesPaused: boolean;
  pauseMessage: string;
  whatsappNumber: string;
  shopEmail: string;
  standardLeadTimeDays: number;
  shippingCents: number;
}>): StoreSettings {
  const db = getDb();
  const current = getStoreSettings();
  const next = {
    salesPaused: patch.salesPaused !== undefined ? (patch.salesPaused ? 1 : 0) : (current.salesPaused ? 1 : 0),
    pauseMessage: patch.pauseMessage !== undefined ? patch.pauseMessage.trim() : current.pauseMessage,
    whatsappNumber: patch.whatsappNumber !== undefined ? patch.whatsappNumber.replace(/[^0-9]/g, '') : current.whatsappNumber,
    shopEmail: patch.shopEmail !== undefined ? patch.shopEmail.trim() : current.shopEmail,
    standardLeadTimeDays:
      patch.standardLeadTimeDays !== undefined && Number.isFinite(patch.standardLeadTimeDays)
        ? Math.max(1, Math.min(90, Math.round(patch.standardLeadTimeDays)))
        : current.standardLeadTimeDays,
    shippingCents:
      patch.shippingCents !== undefined && Number.isFinite(patch.shippingCents)
        ? Math.max(0, Math.round(patch.shippingCents))
        : current.shippingCents,
    updatedAt: new Date().toISOString(),
  };

  db.prepare(`
    UPDATE store_settings
    SET sales_paused = ?, pause_message = ?, whatsapp_number = ?, shop_email = ?,
        standard_lead_time_days = ?, shipping_cents = ?, updated_at = ?
    WHERE id = 1
  `).run(
    next.salesPaused,
    next.pauseMessage,
    next.whatsappNumber,
    next.shopEmail,
    next.standardLeadTimeDays,
    next.shippingCents,
    next.updatedAt
  );

  return getStoreSettings();
}

export function getAllProducts(): ProductRecord[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM products ORDER BY sort_order ASC, id ASC').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    slug: String(r.slug) as ProductSlug,
    name: String(r.name),
    subtitle: String(r.subtitle),
    description: String(r.description),
    basePriceCents: Number(r.base_price_cents),
    isPlaceholderPrice: Boolean(r.is_placeholder_price),
    enabled: Boolean(r.enabled),
    sortOrder: Number(r.sort_order),
  }));
}

export function updateProduct(
  slug: string,
  patch: Partial<{
    enabled: boolean;
    basePriceCents: number;
    isPlaceholderPrice: boolean;
    name: string;
    subtitle: string;
    description: string;
  }>
): ProductRecord | null {
  const db = getDb();
  const existing = getAllProducts().find((p) => p.slug === slug);
  if (!existing) return null;

  db.prepare(`
    UPDATE products
    SET enabled = ?, base_price_cents = ?, is_placeholder_price = ?, name = ?, subtitle = ?, description = ?
    WHERE slug = ?
  `).run(
    patch.enabled !== undefined ? (patch.enabled ? 1 : 0) : existing.enabled ? 1 : 0,
    patch.basePriceCents !== undefined && Number.isFinite(patch.basePriceCents)
      ? Math.max(0, Math.round(patch.basePriceCents))
      : existing.basePriceCents,
    patch.isPlaceholderPrice !== undefined ? (patch.isPlaceholderPrice ? 1 : 0) : existing.isPlaceholderPrice ? 1 : 0,
    patch.name !== undefined ? patch.name.trim() : existing.name,
    patch.subtitle !== undefined ? patch.subtitle.trim() : existing.subtitle,
    patch.description !== undefined ? patch.description.trim() : existing.description,
    slug
  );

  return getAllProducts().find((p) => p.slug === slug) ?? null;
}

export function getAllProductOptions(): ProductOptionRecord[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM product_options ORDER BY product_slug ASC, group_key ASC, sort_order ASC, id ASC').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    productSlug: String(r.product_slug) as ProductSlug,
    groupKey: String(r.group_key),
    groupLabel: String(r.group_label),
    optionKey: String(r.option_key),
    label: String(r.label),
    description: String(r.description),
    colorHex: r.color_hex ? String(r.color_hex) : null,
    priceDeltaCents: Number(r.price_delta_cents),
    isPlaceholderPrice: Boolean(r.is_placeholder_price),
    requiresMaterial: r.requires_material ? (String(r.requires_material) as KeepsakeMaterial) : null,
    leadTimeDays: r.lead_time_days !== null && r.lead_time_days !== undefined ? Number(r.lead_time_days) : null,
    enabled: Boolean(r.enabled),
    sortOrder: Number(r.sort_order),
  }));
}

export function updateProductOption(
  id: number,
  patch: Partial<{
    enabled: boolean;
    priceDeltaCents: number;
    isPlaceholderPrice: boolean;
    label: string;
  }>
): ProductOptionRecord | null {
  const db = getDb();
  const existing = getAllProductOptions().find((o) => o.id === id);
  if (!existing) return null;

  db.prepare(`
    UPDATE product_options
    SET enabled = ?, price_delta_cents = ?, is_placeholder_price = ?, label = ?
    WHERE id = ?
  `).run(
    patch.enabled !== undefined ? (patch.enabled ? 1 : 0) : existing.enabled ? 1 : 0,
    patch.priceDeltaCents !== undefined && Number.isFinite(patch.priceDeltaCents)
      ? Math.max(0, Math.round(patch.priceDeltaCents))
      : existing.priceDeltaCents,
    patch.isPlaceholderPrice !== undefined ? (patch.isPlaceholderPrice ? 1 : 0) : existing.isPlaceholderPrice ? 1 : 0,
    patch.label !== undefined ? patch.label.trim() : existing.label,
    id
  );

  return getAllProductOptions().find((o) => o.id === id) ?? null;
}

export function getAllBeads(): BeadCatalogRecord[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM bead_catalog ORDER BY sort_order ASC, id ASC').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    beadKey: String(r.bead_key),
    name: String(r.name),
    beadType: String(r.bead_type),
    sizeMm: Number(r.size_mm),
    colorHex: String(r.color_hex),
    secondaryHex: r.secondary_hex ? String(r.secondary_hex) : null,
    priceCents: Number(r.price_cents),
    isPlaceholderPrice: Boolean(r.is_placeholder_price),
    requiresMaterial: r.requires_material ? (String(r.requires_material) as KeepsakeMaterial) : null,
    enabled: Boolean(r.enabled),
    sortOrder: Number(r.sort_order),
  }));
}

export function updateBead(
  id: number,
  patch: Partial<{
    enabled: boolean;
    priceCents: number;
    isPlaceholderPrice: boolean;
    name: string;
  }>
): BeadCatalogRecord | null {
  const db = getDb();
  const existing = getAllBeads().find((b) => b.id === id);
  if (!existing) return null;

  db.prepare(`
    UPDATE bead_catalog
    SET enabled = ?, price_cents = ?, is_placeholder_price = ?, name = ?
    WHERE id = ?
  `).run(
    patch.enabled !== undefined ? (patch.enabled ? 1 : 0) : existing.enabled ? 1 : 0,
    patch.priceCents !== undefined && Number.isFinite(patch.priceCents)
      ? Math.max(0, Math.round(patch.priceCents))
      : existing.priceCents,
    patch.isPlaceholderPrice !== undefined ? (patch.isPlaceholderPrice ? 1 : 0) : existing.isPlaceholderPrice ? 1 : 0,
    patch.name !== undefined ? patch.name.trim() : existing.name,
    id
  );

  return getAllBeads().find((b) => b.id === id) ?? null;
}

export function generateUniqueOrderNumber(db: DatabaseSync): string {
  const year = new Date().getUTCFullYear();
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const seqRow = db.prepare('SELECT COUNT(*) as cnt FROM orders').get() as { cnt: number };
    const rand = Math.floor(100 + Math.random() * 900);
    const num = String(seqRow.cnt + 1 + attempt).padStart(4, '0');
    const candidate = `BYL-${year}-${num}-${rand}`;
    const exists = db.prepare('SELECT id FROM orders WHERE order_number = ?').get(candidate);
    if (!exists) {
      return candidate;
    }
  }
  return `BYL-${year}-${Date.now().toString().slice(-6)}`;
}

function hydrateOrder(db: DatabaseSync, row: Record<string, unknown>): OrderRecord {
  const orderId = Number(row.id);
  const itemRows = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC').all(orderId) as Array<Record<string, unknown>>;

  const items: OrderItemRecord[] = itemRows.map((ir) => ({
    id: Number(ir.id),
    orderId: Number(ir.order_id),
    productSlug: String(ir.product_slug) as ProductSlug,
    productName: String(ir.product_name),
    quantity: Number(ir.quantity),
    unitPriceCents: Number(ir.unit_price_cents),
    lineTotalCents: Number(ir.line_total_cents),
    leadTimeDays: Number(ir.lead_time_days),
    requiresMaterials: Boolean(ir.requires_materials),
    requiredMaterials: JSON.parse(String(ir.required_materials_json || '[]')) as KeepsakeMaterial[],
    config: JSON.parse(String(ir.config_json)) as ProductConfiguration,
    summaryText: String(ir.summary_text),
  }));

  return {
    id: orderId,
    orderNumber: String(row.order_number),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    customerPhone: String(row.customer_phone),
    shippingAddress: String(row.shipping_address),
    notes: String(row.notes),
    status: String(row.status) as OrderStatus,
    requiresCustomerMaterials: Boolean(row.requires_customer_materials),
    requiredMaterials: JSON.parse(String(row.required_materials_json || '[]')) as KeepsakeMaterial[],
    leadTimeDays: Number(row.lead_time_days),
    subtotalCents: Number(row.subtotal_cents),
    shippingCents: Number(row.shipping_cents),
    totalCents: Number(row.total_cents),
    paymentMethod: String(row.payment_method),
    paymentReference: String(row.payment_reference),
    emailConfirmationBody: String(row.email_confirmation_body),
    createdAt: String(row.created_at),
    materialsReceivedAt: row.materials_received_at ? String(row.materials_received_at) : null,
    productionStartedAt: row.production_started_at ? String(row.production_started_at) : null,
    estimatedCompletionAt: row.estimated_completion_at ? String(row.estimated_completion_at) : null,
    items,
  };
}

export function getAllOrders(): OrderRecord[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  return rows.map((r) => hydrateOrder(db, r));
}

export function getOrderByNumber(orderNumber: string): OrderRecord | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber) as Record<string, unknown> | undefined;
  if (!row) return null;
  return hydrateOrder(db, row);
}

export function createOrderRecord(params: {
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
  buildEmailBody: (orderNumber: string, createdAt: string, productionStartedAt: string | null, estimatedCompletionAt: string | null) => string;
  items: Array<{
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
  }>;
}): OrderRecord {
  const db = getDb();
  const createdAt = new Date().toISOString();
  const productionStartedAt = params.requiresCustomerMaterials ? null : createdAt;
  const estimatedCompletionAt = productionStartedAt
    ? addDaysIso(productionStartedAt, params.leadTimeDays)
    : null;

  db.exec('BEGIN IMMEDIATE;');
  try {
    const orderNumber = generateUniqueOrderNumber(db);
    const emailBody = params.buildEmailBody(
      orderNumber,
      createdAt,
      productionStartedAt,
      estimatedCompletionAt
    );

    const insertOrder = db.prepare(`
      INSERT INTO orders (
        order_number, customer_name, customer_email, customer_phone, shipping_address,
        notes, status, requires_customer_materials, required_materials_json,
        lead_time_days, subtotal_cents, shipping_cents, total_cents,
        payment_method, payment_reference, email_confirmation_body,
        created_at, materials_received_at, production_started_at, estimated_completion_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = insertOrder.run(
      orderNumber,
      params.customerName,
      params.customerEmail,
      params.customerPhone,
      params.shippingAddress,
      params.notes,
      params.status,
      params.requiresCustomerMaterials ? 1 : 0,
      JSON.stringify(params.requiredMaterials),
      params.leadTimeDays,
      params.subtotalCents,
      params.shippingCents,
      params.totalCents,
      params.paymentMethod,
      params.paymentReference,
      emailBody,
      createdAt,
      null,
      productionStartedAt,
      estimatedCompletionAt
    );

    const orderId = Number(info.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_slug, product_name, quantity, unit_price_cents,
        line_total_cents, lead_time_days, requires_materials, required_materials_json,
        config_json, summary_text
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of params.items) {
      insertItem.run(
        orderId,
        item.productSlug,
        item.productName,
        item.quantity,
        item.unitPriceCents,
        item.lineTotalCents,
        item.leadTimeDays,
        item.requiresMaterials ? 1 : 0,
        JSON.stringify(item.requiredMaterials),
        JSON.stringify(item.config),
        item.summaryText
      );
    }

    db.exec('COMMIT;');
    const created = getOrderByNumber(orderNumber);
    if (!created) {
      throw new Error('Failed to load created order');
    }
    return created;
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

export function markOrderMaterialsReceived(orderNumber: string): OrderRecord | null {
  const db = getDb();
  const order = getOrderByNumber(orderNumber);
  if (!order) return null;

  const now = new Date().toISOString();
  const estimatedCompletionAt = addDaysIso(now, order.leadTimeDays);

  db.prepare(`
    UPDATE orders
    SET status = 'In Production',
        materials_received_at = ?,
        production_started_at = ?,
        estimated_completion_at = ?
    WHERE order_number = ?
  `).run(now, now, estimatedCompletionAt, orderNumber);

  return getOrderByNumber(orderNumber);
}

export function updateOrderStatus(orderNumber: string, status: OrderStatus): OrderRecord | null {
  const db = getDb();
  const order = getOrderByNumber(orderNumber);
  if (!order) return null;

  if (status === 'Awaiting Customer Materials') {
    db.prepare(`
      UPDATE orders
      SET status = ?, materials_received_at = NULL, production_started_at = NULL, estimated_completion_at = NULL
      WHERE order_number = ?
    `).run(status, orderNumber);
  } else if (status === 'In Production' && !order.productionStartedAt) {
    const now = new Date().toISOString();
    const est = addDaysIso(now, order.leadTimeDays);
    db.prepare(`
      UPDATE orders
      SET status = ?, production_started_at = ?, estimated_completion_at = ?
      WHERE order_number = ?
    `).run(status, now, est, orderNumber);
  } else {
    db.prepare('UPDATE orders SET status = ? WHERE order_number = ?').run(status, orderNumber);
  }

  return getOrderByNumber(orderNumber);
}
