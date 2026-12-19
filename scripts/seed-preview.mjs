import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import bcrypt from "bcryptjs";
import pg from "pg";
import { formatDatabaseError } from "./db-diagnostics.mjs";

try {
  process.loadEnvFile();
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const databaseUrl = process.env.DATABASE_URL;
const target = databaseUrl ? new URL(databaseUrl) : null;
const localDevelopment =
  ["localhost", "127.0.0.1", "[::1]"].includes(target?.hostname) &&
  process.env.NODE_ENV !== "production";
const dockerPreview =
  process.env.RUN_PREVIEW_SEED === "true" &&
  target?.hostname === "preview-db" &&
  target.pathname === "/originalpal_preview";

if (!localDevelopment && !dockerPreview) {
  throw new Error(
    "Preview fixtures require the local preview or a loopback development database.",
  );
}

const categories = [
  ["digital", "کالای دیجیتال"],
  ["headphones", "هدفون و هندزفری", "digital"],
  ["charging", "شارژر و پاوربانک", "digital"],
  ["accessories", "لوازم جانبی دیجیتال", "digital"],
  ["home", "خانه و آشپزخانه"],
  ["coffee", "قهوه و دمنوش", "home"],
  ["travel", "سفر و فضای باز"],
  ["travel-drinkware", "بطری و ماگ سفری", "travel"],
  ["travel-bags", "کوله‌پشتی و نظم‌دهنده", "travel"],
];

const products = [
  [
    "soundcore-q20i",
    "هدفون بی‌سیم انکر Soundcore Q20i",
    "headphones",
    3450000,
    24,
    "هدفون دورگوشی برای کار و سفر، با حذف نویز فعال، اتصال هم‌زمان به دو دستگاه و شارژ USB-C.",
  ],
  [
    "redmi-buds-5",
    "هندزفری بی‌سیم ردمی Buds 5",
    "headphones",
    2190000,
    12,
    "کیس شارژ جمع‌وجور، کنترل لمسی و حالت شفافیت برای شنیدن صدای محیط.",
  ],
  [
    "jbl-go-4",
    "اسپیکر بلوتوثی جی‌بی‌ال Go 4",
    "accessories",
    3890000,
    8,
    "اسپیکر قابل حمل با بند یکپارچه و بدنه مقاوم در برابر گردوغبار و پاشش آب.",
  ],
  [
    "anker-nano-30w",
    "شارژر دیواری انکر Nano 30W",
    "charging",
    1670000,
    32,
    "شارژر کوچک تک‌درگاه USB-C با پشتیبانی از Power Delivery، مناسب گوشی و تبلت.",
  ],
  [
    "xiaomi-power-bank-10000",
    "پاوربانک شیائومی ۱۰٬۰۰۰ میلی‌آمپر",
    "charging",
    1390000,
    3,
    "پاوربانک باریک برای استفاده روزانه با نشانگر سطح شارژ و ورودی USB-C.",
  ],
  [
    "ugreen-usbc-cable",
    "کابل شارژ USB-C یوگرین ۱ متر",
    "charging",
    440000,
    51,
    "کابل روکش‌دار یک‌متری مناسب شارژ و انتقال داده بین دستگاه‌های USB-C.",
  ],
  [
    "logitech-m350s",
    "ماوس بی‌سیم لاجیتک Pebble 2",
    "accessories",
    1940000,
    14,
    "ماوس کم‌صدا با بدنه باریک و کلید جابه‌جایی بین دستگاه‌های جفت‌شده.",
  ],
  [
    "baseus-laptop-stand",
    "پایه تاشوی لپ‌تاپ بیسوس",
    "accessories",
    980000,
    0,
    "پایه آلومینیومی تاشو با پد ضدلغزش و چند زاویه قابل تنظیم.",
  ],
  [
    "hario-v60-02",
    "دریپر قهوه هاریو V60 سایز ۰۲",
    "coffee",
    740000,
    18,
    "دریپر مخروطی سبک برای دم‌آوری دستی. مناسب تهیه یک تا چهار فنجان قهوه.",
  ],
  [
    "timemore-c2",
    "آسیاب دستی قهوه تایم‌مور C2",
    "coffee",
    4490000,
    9,
    "آسیاب دستی با تیغه فولادی و درجه‌بندی قابل تنظیم برای روش‌های مختلف دم‌آوری.",
  ],
  [
    "glass-french-press-600",
    "فرنچ‌پرس شیشه‌ای ۶۰۰ میلی‌لیتر",
    "coffee",
    890000,
    20,
    "بدنه شیشه‌ای مقاوم به گرما و فیلتر استیل، مناسب قهوه و دمنوش.",
  ],
  [
    "digital-kitchen-scale",
    "ترازوی دیجیتال آشپزخانه",
    "home",
    785000,
    4,
    "ترازوی رومیزی با نمایشگر خوانا، دکمه صفر کردن ظرف و دقت یک گرم.",
  ],
  [
    "vacuum-flask-500",
    "فلاسک استیل دوجداره ۵۰۰ میلی‌لیتر",
    "travel",
    1260000,
    19,
    "فلاسک درپیچ‌دار با بدنه استیل دوجداره، مناسب نوشیدنی گرم و سرد.",
  ],
  [
    "daypack-18l",
    "کوله‌پشتی شهری سبک ۱۸ لیتر",
    "travel",
    1850000,
    11,
    "کوله‌پشتی با جیب بطری، محفظه جداگانه تبلت و بندهای پددار قابل تنظیم.",
  ],
  [
    "travel-organizer-set",
    "ست نظم‌دهنده چمدان سه‌تکه",
    "travel",
    690000,
    23,
    "سه کیف زیپ‌دار سبک برای تفکیک لباس‌ها و لوازم سفر.",
  ],
  [
    "insulated-travel-mug",
    "ماگ سفری استیل ۳۵۰ میلی‌لیتر",
    "travel",
    925000,
    0,
    "ماگ دوجداره با درپوش ضامن‌دار برای استفاده در مسیر رفت‌وآمد.",
  ],
  [
    "foldable-desk-lamp",
    "چراغ مطالعه شارژی تاشو",
    "home",
    1150000,
    7,
    "چراغ مطالعه با شدت نور قابل تنظیم و بدنه تاشو برای میز کار کوچک.",
  ],
  [
    "braided-lightning-cable",
    "کابل شارژ لایتنینگ روکش‌دار",
    "charging",
    395000,
    15,
    "کابل یک‌متری با روکش بافته‌شده و کانکتور تقویت‌شده.",
  ],
  [
    "ugreen-aluminum-laptop-stand",
    "پایه آلومینیومی لپ‌تاپ یوگرین",
    "accessories",
    1290000,
    11,
    "پایه ثابت لپ‌تاپ برای میز کار، با فضای باز برای گردش هوا و پد سیلیکونی ضدلغزش.",
  ],
  [
    "anker-nano-65w",
    "شارژر دیواری انکر Nano 65W",
    "charging",
    2690000,
    13,
    "شارژر جمع‌وجور ۶۵ وات برای لپ‌تاپ سبک و گوشی با خروجی USB-C و پشتیبانی از Power Delivery.",
  ],
  [
    "sony-wh-ch520",
    "هدفون بی‌سیم سونی WH-CH520",
    "headphones",
    5290000,
    11,
    "هدفون سبک روگوشی با شارژ USB-C و اتصال هم‌زمان به گوشی و لپ‌تاپ.",
  ],
  [
    "baseus-gan-45w",
    "شارژر دیواری باسئوس GaN 45W",
    "charging",
    2190000,
    19,
    "شارژر سفری جمع‌وجور با دو درگاه USB-C برای گوشی و تبلت.",
  ],
  [
    "sandisk-ultra-dual-64",
    "فلش سن‌دیسک Ultra Dual Drive ظرفیت ۶۴ گیگابایت",
    "accessories",
    849000,
    27,
    "فلش دوطرفه با USB-C و USB-A برای جابه‌جایی فایل بین گوشی و رایانه.",
  ],
  [
    "razer-deathadder-essential",
    "ماوس باسیم ریزر DeathAdder Essential",
    "accessories",
    1890000,
    7,
    "ماوس راست‌دست با حسگر اپتیکال و اتصال USB برای بازی و کار روزانه.",
  ],
];

function fixtureId(group, number) {
  return `764e1eb0-ad49-4a87-8f92-${group}${String(number).padStart(8, "0")}`;
}

const db = new pg.Client({ connectionString: databaseUrl });
try {
  await db.connect();
  await db.query("BEGIN");
  await db.query("SET LOCAL search_path TO originalpal, public");
  const categoryIds = new Map();
  for (const [index, [slug, name, parent]] of categories.entries()) {
    const id = fixtureId("1000", index + 1);
    const parentCategory = categoryIds.get(parent);
    await db.query(
      "INSERT INTO categories (id, parent_id, path, name, slug) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",
      [
        id,
        parentCategory?.id ?? null,
        parentCategory ? `${parentCategory.path}/${id}` : id,
        name,
        slug,
      ],
    );
    const {
      rows: [row],
    } = await db.query("SELECT id, path FROM categories WHERE slug=$1", [slug]);
    categoryIds.set(slug, row);
  }

  const catalog = [];
  for (const [
    index,
    [slug, name, category, price, onHand, description],
  ] of products.entries()) {
    const id = fixtureId("2000", index + 1);
    const sku = `PREVIEW-${String(index + 1).padStart(3, "0")}`;
    const status =
      index === 16 ? "Draft" : index === 17 ? "Archived" : "Published";
    const { rowCount } = await db.query(
      "INSERT INTO products (id, sku, slug, name, description, price_toman, status) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING",
      [id, sku, slug, name, description, price, status],
    );
    const {
      rows: [owned],
    } = await db.query(
      "SELECT id, name, slug, price_toman FROM products WHERE id=$1 AND sku=$2",
      [id, sku],
    );
    catalog.push(owned);
    if (!rowCount) continue;
    await db.query(
      "INSERT INTO stock_items (variant_id, on_hand) VALUES ($1,$2)",
      [id, onHand],
    );
    await db.query(
      "INSERT INTO category_products (category_id,product_id) VALUES ($1,$2)",
      [categoryIds.get(category).id, id],
    );
  }

  const travelGroups = [
    ["travel-drinkware", ["vacuum-flask-500", "insulated-travel-mug"]],
    ["travel-bags", ["daypack-18l", "travel-organizer-set"]],
  ];
  for (const [slug, productSlugs] of travelGroups) {
    const category = categoryIds.get(slug);
    if (!category) continue;
    for (const product of catalog) {
      if (!product || !productSlugs.includes(product.slug)) continue;
      await db.query(
        "INSERT INTO category_products (category_id,product_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
        [category.id, product.id],
      );
    }
  }

  const catalogBySlug = new Map(
    catalog.filter(Boolean).map((product) => [product.slug, product]),
  );
  const { rowCount: firstCatalogSeed } = await db.query(
    "INSERT INTO preview_fixture_runs (key) VALUES ('editable-catalog-v1') ON CONFLICT DO NOTHING",
  );
  if (firstCatalogSeed) {
    const galleryExamples = [
      [
        0,
        [
          ["soundcore-q20i-front", "نمای سه‌ربع هدفون مشکی Soundcore Q20i"],
          [
            "soundcore-q20i-controls",
            "نمای دکمه‌ها و درگاه شارژ هدفون Soundcore Q20i",
          ],
          ["soundcore-q20i-folded", "هدفون Soundcore Q20i در حالت تاشده"],
        ],
      ],
      [1, [["redmi-buds-5", "هندزفری مشکی ردمی Buds 5 در محفظه شارژ"]]],
      [2, [["jbl-go-4", "نمای روبه‌روی اسپیکر آبی جی‌بی‌ال Go 4"]]],
      [3, [["anker-nano-30w", "شارژر دیواری سفید انکر Nano با درگاه USB-C"]]],
    ];
    for (const [product, gallery] of galleryExamples) {
      if (!catalog[product]) continue;
      for (const [position, [filename, alt]] of gallery.entries()) {
        await db.query(
          "INSERT INTO product_gallery_images (product_id,position,url,alt,title) VALUES ($1,$2,$3,$4,$4) ON CONFLICT DO NOTHING",
          [
            catalog[product].id,
            position,
            `/preview-products/${filename}.webp`,
            alt,
          ],
        );
      }
    }

    const brandExamples = [
      ["soundcore", "ساندکور", ["soundcore-q20i"]],
      ["redmi", "ردمی", ["redmi-buds-5"]],
      ["jbl", "جی‌بی‌ال", ["jbl-go-4"]],
      ["anker", "انکر", ["anker-nano-30w", "anker-nano-65w"]],
      ["xiaomi", "شیائومی", ["xiaomi-power-bank-10000"]],
      [
        "ugreen",
        "یوگرین",
        ["ugreen-usbc-cable", "ugreen-aluminum-laptop-stand"],
      ],
      ["logitech", "لاجیتک", ["logitech-m350s"]],
      ["baseus", "باسئوس", ["baseus-laptop-stand", "baseus-gan-45w"]],
      ["hario", "هاریو", ["hario-v60-02"]],
      ["timemore", "تایم‌مور", ["timemore-c2"]],
      ["sony", "سونی", ["sony-wh-ch520"]],
      ["sandisk", "سن‌دیسک", ["sandisk-ultra-dual-64"]],
      ["razer", "ریزر", ["razer-deathadder-essential"]],
      ["nava-audio", "نوای صدا", []],
    ];
    const featuredBrands = [
      "sony",
      "anker",
      "soundcore",
      "jbl",
      "logitech",
      "ugreen",
    ];
    for (const [slug, name, products] of brandExamples) {
      const position = featuredBrands.indexOf(slug);
      await db.query(
        `INSERT INTO brands (slug,name,featured_position) VALUES ($1,$2,$3)
       ON CONFLICT (slug) DO UPDATE SET featured_position=EXCLUDED.featured_position
       WHERE brands.name=EXCLUDED.name AND brands.featured_position IS NULL AND EXCLUDED.featured_position IS NOT NULL`,
        [slug, name, position < 0 ? null : position],
      );
      for (const productSlug of products) {
        const product = catalogBySlug.get(productSlug);
        if (!product) continue;
        await db.query(
          "INSERT INTO product_brands (product_id,brand_slug) VALUES ($1,$2) ON CONFLICT DO NOTHING",
          [product.id, slug],
        );
      }
    }

    const specificationExamples = [
      [
        "soundcore-q20i",
        [
          ["wear-style", "نوع قرارگیری", "دورگوشی"],
          ["wireless", "اتصال بی‌سیم", "بلوتوث با اتصال هم‌زمان به دو دستگاه"],
          ["battery", "شارژدهی", "تا ۶۰ ساعت با حذف نویز خاموش"],
          ["noise-cancellation", "حذف نویز فعال", "دارد"],
          ["charging", "درگاه شارژ", "USB-C"],
        ],
      ],
      [
        "sony-wh-ch520",
        [
          ["wear-style", "نوع قرارگیری", "روگوشی"],
          ["wireless", "اتصال بی‌سیم", "بلوتوث با اتصال هم‌زمان به دو دستگاه"],
          ["battery", "شارژدهی", "تا ۵۰ ساعت"],
          ["noise-cancellation", "حذف نویز فعال", "ندارد"],
          ["charging", "درگاه شارژ", "USB-C"],
          ["weight", "وزن", "حدود ۱۴۷ گرم"],
        ],
      ],
      [
        "redmi-buds-5",
        [
          ["wear-style", "نوع قرارگیری", "داخل گوش"],
          ["wireless", "اتصال بی‌سیم", "بلوتوث"],
          ["battery", "شارژدهی", "تا ۴۰ ساعت همراه محفظه شارژ"],
          ["noise-cancellation", "حذف نویز فعال", "دارد، همراه حالت شفافیت"],
          ["charging", "درگاه شارژ", "USB-C"],
        ],
      ],
      [
        "anker-nano-30w",
        [
          ["output", "حداکثر توان خروجی", "۳۰ وات"],
          ["ports", "درگاه خروجی", "یک درگاه USB-C"],
          ["protocol", "فناوری شارژ", "USB Power Delivery"],
        ],
      ],
      [
        "baseus-gan-45w",
        [
          ["output", "حداکثر توان خروجی", "۴۵ وات"],
          ["ports", "درگاه خروجی", "دو درگاه USB-C"],
          ["protocol", "فناوری شارژ", "USB Power Delivery"],
        ],
      ],
    ];
    const filterableSpecifications = new Set([
      "wear-style",
      "wireless",
      "noise-cancellation",
      "charging",
      "output",
      "ports",
    ]);
    for (const [slug, specifications] of specificationExamples) {
      const product = catalogBySlug.get(slug);
      if (!product) continue;
      for (const [position, [key, label, value]] of specifications.entries()) {
        await db.query(
          `INSERT INTO product_specifications (product_id,key,label,value,position,filterable) VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (product_id,key) DO UPDATE SET filterable=true
         WHERE EXCLUDED.filterable AND product_specifications.label=EXCLUDED.label AND product_specifications.value=EXCLUDED.value AND NOT product_specifications.filterable`,
          [
            product.id,
            key,
            label,
            value,
            position,
            filterableSpecifications.has(key),
          ],
        );
      }
    }
  }

  const relatedExamples = [
    ["soundcore-q20i", ["sony-wh-ch520", "redmi-buds-5"]],
    ["sony-wh-ch520", ["soundcore-q20i", "redmi-buds-5"]],
    ["redmi-buds-5", ["soundcore-q20i", "sony-wh-ch520"]],
    ["anker-nano-30w", ["ugreen-usbc-cable", "baseus-gan-45w"]],
    ["baseus-gan-45w", ["anker-nano-30w", "ugreen-usbc-cable"]],
    ["ugreen-usbc-cable", ["anker-nano-30w", "baseus-gan-45w"]],
  ];
  for (const [slug, relatedSlugs] of relatedExamples) {
    const product = catalogBySlug.get(slug);
    if (!product) continue;
    for (const [position, relatedSlug] of relatedSlugs.entries()) {
      const related = catalogBySlug.get(relatedSlug);
      if (!related) continue;
      await db.query(
        "INSERT INTO related_products (product_id,related_product_id,position) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
        [product.id, related.id, position],
      );
    }
  }

  const sampleVariants = [
    [
      0,
      "رنگ مشکی",
      [
        ["BLUE", "رنگ آبی", 3590000, 8],
        ["WHITE", "رنگ سفید", 3690000, 0],
      ],
    ],
    [5, "طول ۱ متر", [["2M", "طول ۲ متر", 590000, 17]]],
  ];
  for (const [product, defaultLabel, variants] of sampleVariants) {
    const owner = catalog[product];
    if (!owner) continue;
    await db.query(
      "UPDATE product_variants SET option_label=$1 WHERE id=$2 AND option_label IS NULL",
      [defaultLabel, owner.id],
    );
    for (const [index, [suffix, label, price, onHand]] of variants.entries()) {
      const id = fixtureId("2100", product * 10 + index + 1);
      await db.query(
        `WITH inserted AS (
           INSERT INTO product_variants (id,product_id,sku,option_label,price_toman)
           VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING id
         ) INSERT INTO stock_items (variant_id,on_hand) SELECT id,$6 FROM inserted`,
        [
          id,
          owner.id,
          `PREVIEW-${String(product + 1).padStart(3, "0")}-${suffix}`,
          label,
          price,
          onHand,
        ],
      );
    }
  }

  const rates = [
    ["standard", "پست پیشتاز", null, null, 69000, 3000000, 4],
    ["courier", "پیک شهری تهران", "تهران", "تهران", 96000, 5000000, 1],
    ["standard", "پست پیشتاز تهران", "تهران", null, 54000, 3000000, 3],
    ["express", "ارسال سریع اصفهان", "اصفهان", "اصفهان", 87000, null, 2],
  ];
  for (const [index, rate] of rates.entries()) {
    await db.query(
      "INSERT INTO delivery_rates (id,method,label,province,city,price_toman,free_at_toman,eta_days) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING",
      [fixtureId("3000", index + 1), ...rate],
    );
  }

  const {
    rows: [staff],
  } = await db.query(
    "SELECT id, username FROM users WHERE role='Admin' ORDER BY created_at LIMIT 1",
  );
  if (dockerPreview) {
    await db.query(
      "INSERT INTO users (id,username,password_hash,role) VALUES ($1,$2,$3,'Member') ON CONFLICT DO NOTHING",
      [
        fixtureId("5000", 2),
        "preview-member",
        await bcrypt.hash("OriginalPalPreviewMember!", 12),
      ],
    );
  }
  if (dockerPreview && staff) {
    const { rowCount: firstFileSeed } = await db.query(
      "INSERT INTO preview_fixture_runs (key) VALUES ('staff-files-v1') ON CONFLICT DO NOTHING",
    );
    if (firstFileSeed) {
      const uploads = process.env.UPLOAD_DIR ?? "./uploads";
      const folder = "preview-catalog";
      await mkdir(join(uploads, folder), { recursive: true });
      const examples = [
        [
          "انبارگردانی-آذر.txt",
          "inventory-count.txt",
          "text/plain",
          Buffer.from(
            "گزارش انبارگردانی آذر ۱۴۰۵\nهدفون ساندکور مشکی · ۲۴ دستگاه\nاسپیکر جی‌بی‌ال آبی · ۸ دستگاه\n",
          ),
        ],
        [
          "عکس-بسته‌بندی-مرجوعی.jpg",
          "return-packaging.jpg",
          "image/jpeg",
          await readFile(
            new URL("./fixtures/return-evidence.jpg", import.meta.url),
          ),
        ],
      ];
      for (const [
        index,
        [name, filename, mimeType, content],
      ] of examples.entries()) {
        const storageKey = folder + "/" + filename;
        await writeFile(join(uploads, storageKey), content);
        await db.query(
          `INSERT INTO files (id,uploader_id,original_name,storage_key,mime_type,size_bytes,sha256,created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,CURRENT_TIMESTAMP - ($8::int * interval '1 day')) ON CONFLICT DO NOTHING`,
          [
            fixtureId("f100", index + 1),
            staff.id,
            name,
            storageKey,
            mimeType,
            content.length,
            createHash("sha256").update(content).digest("hex"),
            index + 1,
          ],
        );
      }
    }
  }
  if (staff && catalog[0]) {
    await db.query(
      `INSERT INTO stock_adjustments (id,variant_id,actor_id,delta,reason,balance_after,created_at)
       VALUES ($1,$2,$3,$4,$5,$6,CURRENT_TIMESTAMP - interval '3 days')
       ON CONFLICT DO NOTHING`,
      [
        fixtureId("e100", 1),
        catalog[0].id,
        staff.id,
        8,
        "رسید انبار ۱۴۰۵/۱۱۸ · شارژ موجودی هدفون مشکی",
        24,
      ],
    );
  }
  const orderExamples = [
    ["paid", "آوا نمونه", "تهران", [0, 5]],
    ["processing", "سامان نمونه", "اصفهان", [8, 10]],
    ["shipped", "نیلوفر نمونه", "شیراز", [1, 6]],
    ["delivered", "کاوه نمونه", "تبریز", [9, 12]],
    ["cancelled", "سارا نمونه", "مشهد", [4, 14]],
    ["cancelled", "پرهام نمونه", "تهران", [2]],
    ["delivered", "کاوه نمونه", "تبریز", [2, 3, 7, 11]],
  ];
  if (dockerPreview) {
    orderExamples.push(["pending_payment", "کاوه نمونه", "تبریز", [18]]);
    const {
      rows: [cableVariant],
    } = await db.query(
      `SELECT variant.id, product.slug, concat_ws(' · ', product.name, variant.option_label) AS name,
              variant.price_toman, 2 AS quantity
       FROM product_variants variant JOIN products product ON product.id = variant.product_id
       WHERE variant.id=$1 AND variant.sku=$2`,
      [fixtureId("2100", 51), "PREVIEW-006-2M"],
    );
    orderExamples.push([
      "paid",
      "کاوه نمونه",
      "تبریز",
      cableVariant ? [cableVariant, 2] : [5, 2],
    ]);
    orderExamples.push(["processing", "کاوه نمونه", "تبریز", [3, 5]]);
    orderExamples.push(["delivered", "کاوه نمونه", "تبریز", [4], 18]);
    orderExamples.push(["paid", "رها نمونه", "تهران", [0, 3], 0.25]);
  }
  for (const [
    index,
    [status, recipient, city, items, daysAgo = index + 1],
  ] of orderExamples.entries()) {
    const lines = items.map((item) => {
      if (typeof item !== "number") return item;
      const product = catalog[item];
      return product && index === 0 && item === 5
        ? { ...product, quantity: 2 }
        : product;
    });
    if (lines.some((line) => !line)) continue;
    const pending = status === "pending_payment";
    if (pending) {
      const stock = await db.query(
        "SELECT variant_id FROM stock_items WHERE variant_id=$1 AND on_hand > reserved FOR UPDATE",
        [lines[0].id],
      );
      if (!stock.rowCount) continue;
    }
    const orderId = fixtureId("4000", index + 1);
    const subtotal = lines.reduce(
      (total, line) => total + Number(line.price_toman) * (line.quantity ?? 1),
      0,
    );
    const priceToman = subtotal >= 3000000 ? 0 : 69000;
    const created = pending
      ? new Date()
      : new Date(Date.now() - daysAgo * 86400000);
    const { rowCount } = await db.query(
      "INSERT INTO orders (id,cart_id,status,address,shipping,items_total_toman,payable_toman,reservation_expires_at,created_at,updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9) ON CONFLICT DO NOTHING",
      [
        orderId,
        randomUUID(),
        status,
        {
          recipient,
          mobile: "09000000000",
          province: [
            "تهران",
            "اصفهان",
            "فارس",
            "آذربایجان شرقی",
            "خراسان رضوی",
            "تهران",
            "آذربایجان شرقی",
            "آذربایجان شرقی",
            "آذربایجان شرقی",
            "آذربایجان شرقی",
            "آذربایجان شرقی",
          ][index],
          city,
          addressLine: [
            "یوسف‌آباد، کوچه نمونه یک، پلاک ۱۲، واحد ۲",
            "خانه اصفهان، کوچه نمونه دو، پلاک ۲۴",
            "معالی‌آباد، کوچه نمونه سه، پلاک ۸، واحد ۴",
            "ولیعصر، کوچه نمونه چهار، پلاک ۱۶، طبقه دوم",
            "احمدآباد، کوچه نمونه پنج، پلاک ۳۱",
            "جنت‌آباد، کوچه نمونه شش، پلاک ۱۸، واحد ۱",
            "رشدیه، کوچه نمونه هفت، پلاک ۴۲، واحد ۳",
            "ولیعصر، کوچه نمونه چهار، پلاک ۱۶، طبقه دوم",
            "ولیعصر، کوچه نمونه چهار، پلاک ۱۶، طبقه دوم",
            "ولیعصر، کوچه نمونه چهار، پلاک ۱۶، طبقه دوم",
            "ولیعصر، کوچه نمونه چهار، پلاک ۱۶، طبقه دوم",
          ][index],
          postalCode: "0000000000",
        },
        {
          method: index === 1 ? "tipax" : "standard",
          label: index === 1 ? "تیپاکس" : "پست پیشتاز",
          priceToman: String(priceToman),
        },
        subtotal,
        subtotal + priceToman,
        new Date(created.getTime() + (pending ? 14 * 86_400_000 : 900000)),
        created,
      ],
    );
    await db.query(
      "INSERT INTO carts (id, expires_at) SELECT cart_id, $2 FROM orders WHERE id=$1 ON CONFLICT DO NOTHING",
      [orderId, new Date(Date.now() + 30 * 86400000)],
    );
    if (!rowCount) continue;
    for (const line of lines) {
      await db.query(
        "INSERT INTO order_lines (order_id,variant_id,name,slug,quantity,price_toman,option_label) SELECT $1,id,$3,$4,$5,$6,coalesce(option_label, '') FROM product_variants WHERE id=$2",
        [
          orderId,
          line.id,
          line.name,
          line.slug,
          line.quantity ?? 1,
          line.price_toman,
        ],
      );
    }
    if (pending) {
      await db.query(
        "UPDATE stock_items SET reserved=reserved+1 WHERE variant_id=$1",
        [lines[0].id],
      );
      continue;
    }
    const paidAt = new Date(created.getTime() + 120000);
    if (status !== "cancelled" || index === 5) {
      await db.query(
        "INSERT INTO payment_receipts (order_id,provider,reference,amount_toman,outcome,recorded_at) VALUES ($1,'preview',$2,$3,$4,$5)",
        [
          orderId,
          `PREVIEW-${index + 1}`,
          subtotal + priceToman,
          status === "cancelled" ? "reservation_expired" : "applied",
          status === "cancelled"
            ? new Date(created.getTime() + 1200000)
            : paidAt,
        ],
      );
    }
    if (status !== "cancelled") {
      await db.query(
        "INSERT INTO order_notification_outbox (order_id,kind,created_at,delivered_at,delivery_attempts) VALUES ($1,'payment_receipt',$2,$2,1)",
        [orderId, paidAt],
      );
    }
    const events = ["processing", "shipped", "delivered"];
    const hoursAfterOrder = [2, 24, 72];
    for (const [step, event] of events.entries()) {
      if (step > events.indexOf(status)) break;
      await db.query(
        "INSERT INTO fulfillment_events (order_id,status,actor_id,carrier,tracking_code,created_at) VALUES ($1,$2,$3,$4,$5,$6)",
        [
          orderId,
          event,
          staff?.id ?? fixtureId("5000", 1),
          event === "shipped" ? "شرکت ملی پست" : null,
          event === "shipped" ? `DEMO-IR-${1000 + index}` : null,
          new Date(created.getTime() + hoursAfterOrder[step] * 3_600_000),
        ],
      );
    }
  }

  const previewMobile = process.env.PREVIEW_CUSTOMER_MOBILE;
  if (dockerPreview && /^09[0-9]{9}$/.test(previewMobile ?? "")) {
    const customerId = fixtureId("6000", 1);
    await db.query(
      "INSERT INTO customers (id,mobile,display_name) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
      [customerId, previewMobile, "کاوه نمونه"],
    );
    await db.query(
      `WITH first_run AS (
         INSERT INTO preview_fixture_runs (key)
         SELECT 'customer-wishlist-v1' FROM customers WHERE id = $1 AND mobile = $2
         ON CONFLICT DO NOTHING
         RETURNING key
       )
       INSERT INTO wishlist_items (customer_id, product_id)
       SELECT $1, product.id
       FROM first_run CROSS JOIN products product
       WHERE product.id = ANY($3::uuid[]) AND product.status = 'Published'
       ON CONFLICT DO NOTHING`,
      [
        customerId,
        previewMobile,
        [0, 1, 12].map((index) => catalog[index]?.id).filter(Boolean),
      ],
    );
    const otherCustomer = fixtureId("6000", 2);
    const otherMobile =
      previewMobile === "09000000001" ? "09000000002" : "09000000001";
    await db.query(
      "INSERT INTO customers (id,mobile,display_name) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
      [otherCustomer, otherMobile, "سامان نمونه"],
    );
    await db.query(
      `UPDATE orders SET customer_id = $1
       WHERE id = $2 AND customer_id IS NULL
         AND EXISTS (SELECT 1 FROM customers WHERE id = $1 AND mobile = $3)`,
      [otherCustomer, fixtureId("4000", 2), otherMobile],
    );
    await db.query(
      `INSERT INTO customer_addresses (id,customer_id,label,address,is_default)
       SELECT $1,id,'خانه',$3,true FROM customers WHERE id = $2 AND mobile = $4
       ON CONFLICT DO NOTHING`,
      [
        fixtureId("c300", 21),
        otherCustomer,
        {
          recipient: "سامان نمونه",
          mobile: otherMobile,
          province: "اصفهان",
          city: "اصفهان",
          postalCode: "0000000024",
          addressLine: "خانه اصفهان، کوچه نمونه دو، پلاک ۲۴",
        },
        otherMobile,
      ],
    );
    const customerAddressExamples = [
      [
        "خانه",
        "آذربایجان شرقی",
        "تبریز",
        "ولیعصر، کوچه نمونه چهار، پلاک ۱۶، طبقه دوم",
        "0000000016",
      ],
      [
        "محل کار",
        "تهران",
        "تهران",
        "یوسف‌آباد، کوچه نمونه یک، پلاک ۱۲، واحد ۲",
        "0000000012",
      ],
    ];
    for (const [
      index,
      [label, province, city, addressLine, postalCode],
    ] of customerAddressExamples.entries()) {
      await db.query(
        `INSERT INTO customer_addresses (id,customer_id,label,address,is_default)
         SELECT $1,id,$3,$4,$5 AND NOT EXISTS (SELECT 1 FROM customer_addresses WHERE customer_id=$2 AND is_default)
         FROM customers WHERE id=$2 AND mobile=$6
         ON CONFLICT DO NOTHING`,
        [
          fixtureId("c300", index + 1),
          customerId,
          label,
          {
            province,
            city,
            recipient: "کاوه نمونه",
            mobile: previewMobile,
            addressLine,
            postalCode,
          },
          index === 0,
          previewMobile,
        ],
      );
    }

    const deliveredId = fixtureId("4000", 4);
    const reviewOrderId = fixtureId("4000", 7);
    await db.query(
      `UPDATE orders
       SET customer_id = $1
       WHERE id = ANY($2::uuid[]) AND customer_id IS NULL
         AND EXISTS (SELECT 1 FROM customers WHERE id = $1 AND mobile = $3)`,
      [
        customerId,
        [
          deliveredId,
          fixtureId("4000", 3),
          reviewOrderId,
          fixtureId("4000", 5),
          fixtureId("4000", 8),
          fixtureId("4000", 9),
          fixtureId("4000", 10),
          fixtureId("4000", 11),
        ],
        previewMobile,
      ],
    );
    if (catalog[9]) {
      await db.query(
        `WITH refunded AS (
           INSERT INTO return_requests (id,order_id,variant_id,quantity,reason,description,status)
           SELECT $1, line.order_id, line.variant_id, 1, $6, $7, 'refunded'
           FROM order_lines line
           JOIN orders ON orders.id = line.order_id
           WHERE line.order_id = $2 AND line.variant_id = $3
             AND orders.customer_id = $4 AND orders.status = 'delivered'
             AND line.price_toman > 0
           ON CONFLICT DO NOTHING
           RETURNING id, order_id, variant_id
         ), amount AS (
           SELECT refunded.id, line.price_toman AS amount_toman
           FROM refunded
           JOIN order_lines line USING (order_id, variant_id)
         ), balance AS (
           INSERT INTO wallets (customer_id,balance_toman)
           SELECT $4, amount_toman FROM amount
           ON CONFLICT (customer_id) DO UPDATE
           SET balance_toman = wallets.balance_toman + excluded.balance_toman
           RETURNING customer_id, balance_toman
         )
         INSERT INTO wallet_entries (return_id,customer_id,actor_id,amount_toman,balance_after_toman)
         SELECT amount.id, balance.customer_id, $5, amount.amount_toman, balance.balance_toman
         FROM amount CROSS JOIN balance`,
        [
          fixtureId("7000", 1),
          deliveredId,
          catalog[9].id,
          customerId,
          staff?.id ?? fixtureId("5000", 1),
          "خرابی کالا",
          "بازپرداخت آزمایشی برای سفارش نمونه",
        ],
      );
    }
    const reviewExamples = [
      [
        2,
        "requested",
        "آسیب‌دیدگی بسته‌بندی",
        "جعبه از گوشه ضربه خورده و بدنه خط افتاده است.",
      ],
      [
        3,
        "approved",
        "عملکرد نامناسب",
        "شارژر پس از چند دقیقه شارژ را قطع می‌کند.",
      ],
      [
        7,
        "received",
        "مغایرت با سفارش",
        "مدل داخل بسته با مدل ثبت‌شده در سفارش متفاوت بود.",
      ],
      [
        11,
        "rejected",
        "انصراف از خرید",
        "بسته باز شده و کالا چند بار استفاده شده است.",
      ],
    ];
    for (const [
      index,
      [productIndex, status, reason, description],
    ] of reviewExamples.entries()) {
      const product = catalog[productIndex];
      if (!product) continue;
      await db.query(
        `INSERT INTO return_requests (id,order_id,variant_id,quantity,reason,description,status,created_at)
         SELECT $1, line.order_id, line.variant_id, 1, $5, $6, $7::"ReturnStatus", orders.created_at + interval '2 days'
         FROM order_lines line
         JOIN orders ON orders.id = line.order_id
         WHERE line.order_id = $2 AND line.variant_id = $3
           AND orders.customer_id = $4 AND orders.status = 'delivered'
         ON CONFLICT DO NOTHING`,
        [
          fixtureId("7000", index + 2),
          reviewOrderId,
          product.id,
          customerId,
          reason,
          description,
          status,
        ],
      );
    }
    const sampleEvidence = await readFile(
      new URL("./fixtures/return-evidence.jpg", import.meta.url),
    );
    await db.query(
      `INSERT INTO return_evidence_files (id,return_id,media_type,bytes,created_at)
       SELECT $1, id, 'image/jpeg', $3, created_at
       FROM return_requests WHERE id = $2
       ON CONFLICT DO NOTHING`,
      [fixtureId("8000", 1), fixtureId("7000", 2), sampleEvidence],
    );
    const staffNotes = [
      [
        2,
        "گزارش آسیب بسته‌بندی دریافت شد. عکس و برچسب ارسال را با هم بررسی کنید.",
      ],
      [
        4,
        "کالا در انبار تحویل گرفته شد. اقلام داخل بسته کامل و شماره سریال با سفارش مطابقت دارد.",
      ],
    ];
    for (const [index, [returnNumber, note]] of staffNotes.entries()) {
      await db.query(
        `INSERT INTO return_staff_notes (id,return_id,actor_id,author,note,created_at)
         SELECT $1, id, $3, $4, $5, created_at + interval '4 hours'
         FROM return_requests WHERE id = $2
         ON CONFLICT DO NOTHING`,
        [
          fixtureId("9000", index + 1),
          fixtureId("7000", returnNumber),
          staff?.id ?? fixtureId("5000", 1),
          staff?.username ?? "preview-staff",
          note,
        ],
      );
    }
    const ticketExamples = [
      [
        "پیگیری زمان تحویل سفارش",
        "in_progress",
        "high",
        fixtureId("4000", 3),
        [
          [
            "customer",
            "کد رهگیری را دریافت کردم اما بسته هنوز در مرکز مبادله ثبت نشده است. لطفاً وضعیت را بررسی کنید.",
          ],
          [
            "staff",
            "درخواست شما ثبت شد. وضعیت بسته را با شرکت حمل بررسی می‌کنیم و نتیجه را در همین گفتگو می‌نویسیم.",
          ],
          [
            "customer",
            "ممنون. اگر بسته تا عصر برسد، برای دریافت آن در نشانی ثبت‌شده هستم.",
          ],
        ],
      ],
      [
        "راهنمای استفاده از شارژر",
        "open",
        "normal",
        null,
        [
          [
            "customer",
            "آیا برای شارژ تبلت با شارژر ۳۰ وات، کابل فعلی گوشی کافی است؟",
          ],
        ],
      ],
      [
        "تأیید دریافت بسته",
        "closed",
        "low",
        deliveredId,
        [
          [
            "customer",
            "بسته را سالم دریافت کردم. می‌خواستم اطلاع بدهم که مشکل نشانی حل شده است.",
          ],
          ["staff", "ممنون که اطلاع دادید. پیگیری این درخواست به پایان رسید."],
        ],
      ],
    ];
    for (const [
      index,
      [subject, status, priority, orderId, messages],
    ] of ticketExamples.entries()) {
      const id = fixtureId("c000", index + 1);
      const created = new Date(Date.now() - (index + 1) * 86_400_000);
      await db.query(
        `INSERT INTO support_tickets (id,customer_id,order_id,assignee_id,subject,priority,status,created_at)
         SELECT $1, id, $3, $4, $5, $6::"TicketPriority", $7::"TicketStatus", $8 FROM customers WHERE id=$2
           AND ($3::uuid IS NULL OR EXISTS (SELECT 1 FROM orders WHERE id=$3 AND customer_id=$2))
         ON CONFLICT DO NOTHING`,
        [
          id,
          customerId,
          orderId,
          status === "open" ? null : (staff?.id ?? null),
          subject,
          priority,
          status,
          created,
        ],
      );
      const {
        rows: [ticket],
      } = await db.query(
        "SELECT created_at FROM support_tickets WHERE id = $1 AND customer_id = $2",
        [id, customerId],
      );
      if (!ticket) continue;
      for (const [messageIndex, [sender, body]] of messages.entries()) {
        await db.query(
          "INSERT INTO support_ticket_messages (id,ticket_id,sender,author_id,body,created_at) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING",
          [
            fixtureId("d000", index * 10 + messageIndex + 1),
            id,
            sender,
            sender === "customer"
              ? customerId
              : (staff?.id ?? fixtureId("5000", 1)),
            body,
            new Date(ticket.created_at.getTime() + messageIndex * 7_200_000),
          ],
        );
      }
    }
    const chargerAttachment = await readFile(
      new URL(
        "../public/preview-products/anker-nano-30w.webp",
        import.meta.url,
      ),
    );
    await db.query(
      `INSERT INTO support_ticket_attachments (id,ticket_id,media_type,bytes)
       SELECT $1,id,'image/webp',$3 FROM support_tickets WHERE id=$2 AND customer_id=$4
       ON CONFLICT DO NOTHING`,
      [
        fixtureId("c200", 1),
        fixtureId("c000", 2),
        chargerAttachment,
        customerId,
      ],
    );
    const ownedReviews = [
      [
        "vacuum-flask-500",
        5,
        "برای سفر جاگیر نیست",
        "بسته‌بندی مرتب بود و قبل از سفر به دستم رسید. برای استفاده روزمره هم مناسب است.",
        "approved",
      ],
      [
        "anker-nano-30w",
        4,
        "شارژر سبک و جمع‌وجور",
        "برای سفر فضای کمی می‌گیرد. سرعت شارژ با کابل مناسب خوب است.",
        "pending",
      ],
      [
        "timemore-c2",
        2,
        "پیگیری بسته آسیب‌دیده",
        "برای بسته‌ای که آسیب دیده بود درخواست مرجوعی ثبت کردم و منتظر نتیجه بودم.",
        "rejected",
      ],
      [
        "ugreen-usbc-cable",
        5,
        "اتصال مطمئن برای شارژ روزانه",
        "کابل را با شارژر لپ‌تاپ امتحان کردم. اتصال روی میز ثابت است و روکش کابل بعد از چند هفته استفاده هنوز سالم مانده است.",
        "approved",
      ],
    ];
    for (const [
      index,
      [productSlug, rating, title, body, status],
    ] of ownedReviews.entries()) {
      const product = catalogBySlug.get(productSlug);
      if (!product) continue;
      await db.query(
        `INSERT INTO product_reviews (id,product_id,customer_id,author,rating,title,body,status,created_at)
         SELECT $1, $2, id, 'کاوه نمونه', $4, $5, $6, $7::"ReviewStatus", $8
         FROM customers WHERE id = $3 AND mobile = $9 ON CONFLICT DO NOTHING`,
        [
          fixtureId("e000", index + 1),
          product.id,
          customerId,
          rating,
          title,
          body,
          status,
          new Date(Date.now() - (index + 1) * 86_400_000),
          previewMobile,
        ],
      );
    }
  }

  const sampleReviews = [
    [
      0,
      5,
      "آوا نمونه",
      "مناسب برای رفت‌وآمد",
      "برای مسیر روزانه خریدم. حذف نویز در مترو خوب عمل می‌کند و بعد از چند ساعت گوشم خسته نشد.",
      "approved",
    ],
    [
      0,
      4,
      "سامان نمونه",
      "صدای خوب و اتصال پایدار",
      "به لپ‌تاپ و گوشی وصلش کردم و جابه‌جایی آسان بود. برای تماس در محیط شلوغ، میکروفن معمولی است.",
      "approved",
    ],
    [
      0,
      4,
      "نیلوفر نمونه",
      "باتری خوب",
      "با استفاده روزانه چند روز بین دو شارژ دوام آورد. کاش کیف حمل همراهش بود.",
      "approved",
    ],
    [
      0,
      2,
      "کاوه نمونه",
      "در انتظار بررسی",
      "این دیدگاه نمونه هنوز منتشر نشده است.",
      "pending",
    ],
    [
      1,
      4,
      "سارا نمونه",
      "کیس کوچک و کاربردی",
      "کیس راحت در جیب جا می‌شود و حالت شفافیت برای پیاده‌روی به کارم آمد.",
      "approved",
    ],
    [
      8,
      5,
      "پرهام نمونه",
      "دم‌آوری راحت",
      "برای یک یا دو فنجان استفاده می‌کنم. شست‌وشوی دریپر هم ساده است.",
      "approved",
    ],
    [
      9,
      4,
      "کاوه نمونه",
      "آسیاب یکنواخت",
      "برای دم‌آوری با V60 خروجی یکنواختی دارد. تنظیم درجه کمی تمرین می‌خواهد.",
      "approved",
    ],
    [
      12,
      5,
      "آوا نمونه",
      "برای سفر یک‌روزه خوب است",
      "تا ظهر چای گرم ماند و در کیف نشتی نداشت.",
      "approved",
    ],
    [
      0,
      4,
      "رها نمونه",
      "راحت برای مسیر روزانه",
      "یک هفته در مسیر مترو از هدفون استفاده کردم و با گوشی و لپ‌تاپ به‌راحتی جفت شد.",
      "approved",
      "وزن کم و اتصال پایدار به دو دستگاه",
      "کیف حمل همراه هدفون نیست",
    ],
    [
      1,
      4,
      "مینا نمونه",
      "مناسب تماس‌های کوتاه",
      "کیس را هر روز در کیفم می‌گذارم. شارژ در استفادهٔ معمولی کافی است.",
      "pending",
      "محفظهٔ شارژ کوچک",
      "صدای میکروفون در خیابان کمی ضعیف است",
    ],
    [
      1,
      4,
      "کاربر فروشگاه",
      "کیس سبک برای استفاده روزمره",
      "هندزفری در کیف جاگیر نیست و شارژ آن برای رفت‌وآمد روزانه کافی است.",
      "approved",
    ],
  ];
  for (const [
    index,
    [product, rating, author, title, body, status, pros, cons],
  ] of sampleReviews.entries()) {
    if (!catalog[product]) continue;
    await db.query(
      "INSERT INTO product_reviews (id,product_id,author,rating,title,body,status,pros,cons) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT DO NOTHING",
      [
        fixtureId("6000", index + 1),
        catalog[product].id,
        author,
        rating,
        title,
        body,
        status,
        pros ?? null,
        cons ?? null,
      ],
    );
  }

  const reviewMediaExamples = [
    ["6000", 1, 0, "soundcore-q20i-folded"],
    ["6000", 1, 1, "soundcore-q20i-controls"],
    ["e000", 2, 0, "anker-nano-30w"],
  ];
  for (const [
    index,
    [group, review, position, image],
  ] of reviewMediaExamples.entries()) {
    const bytes = await readFile(
      new URL(`../public/preview-products/${image}.webp`, import.meta.url),
    );
    await db.query(
      `INSERT INTO product_review_media (id,review_id,position,media_type,bytes)
       SELECT $1,id,$3,'image/webp',$4 FROM product_reviews WHERE id=$2 ON CONFLICT DO NOTHING`,
      [fixtureId("ea00", index + 1), fixtureId(group, review), position, bytes],
    );
  }

  const productQuestionExamples = [
    [
      0,
      "می‌توانم هم‌زمان به لپ‌تاپ و گوشی وصلش کنم؟",
      "بله، اتصال چندنقطه‌ای اجازه می‌دهد هدفون به دو دستگاه بلوتوث متصل بماند.",
      "approved",
    ],
    [0, "برای جلسات آنلاین در فضای شلوغ مناسب است؟", null, "approved"],
    [0, "آیا کیف حمل با هدفون ارسال می‌شود؟", null, "pending"],
    [0, "آیا برای خرید تعداد بالا قیمت همکاری دارید؟", null, "rejected"],
    [
      2,
      "حلقهٔ حمل روی خود اسپیکر قرار دارد؟",
      "بله، بند کوتاه حمل به بدنهٔ اسپیکر متصل است.",
      "approved",
    ],
    [
      3,
      "برای استفاده از شارژ سریع باید کابل جدا تهیه کنم؟",
      "برای شارژ سریع از کابل USB-C سازگار با Power Delivery استفاده کنید. محتویات بسته را پیش از خرید بررسی کنید.",
      "approved",
    ],
  ];
  for (const [
    index,
    [product, body, answer, status],
  ] of productQuestionExamples.entries()) {
    if (!catalog[product]) continue;
    await db.query(
      "INSERT INTO product_questions (id,product_id,body,answer,status) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",
      [fixtureId("6100", index + 1), catalog[product].id, body, answer, status],
    );
  }

  const offerDay = 86_400_000;
  const offerTime = Date.now();
  for (const [index, mode, value, startsAt = null, endsAt = null] of [
    [0, "percent", 10],
    [10, "fixed", 90000],
    [2, "percent", 12, null, new Date(offerTime + 14 * offerDay)],
    [3, "percent", 15],
    [6, "fixed", 120000],
    [13, "percent", 12], // 18-liter daypack
    [20, "percent", 5, new Date(offerTime + 14 * offerDay)],
    [1, "percent", 8, null, new Date(offerTime - offerDay)],
  ]) {
    if (!catalog[index]) continue;
    await db.query(
      "INSERT INTO product_discounts (product_id, mode, value, starts_at, ends_at) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",
      [catalog[index].id, mode, value, startsAt, endsAt],
    );
  }

  const faq = [
    [
      "هزینهٔ ارسال سفارش چگونه محاسبه می‌شود؟",
      "پس از انتخاب نشانی، روش‌های قابل استفاده و هزینهٔ هر روش در مرحلهٔ ارسال نمایش داده می‌شوند. مبلغ نهایی را پیش از پرداخت خواهید دید.",
    ],
    [
      "از کجا وضعیت سفارش را پیگیری کنم؟",
      "در حساب کاربری به «سفارش‌های من» بروید و سفارش را باز کنید. پس از ارسال، نام شرکت حمل و کد رهگیری در همان صفحه نمایش داده می‌شود.",
    ],
    [
      "چگونه برای کالای تحویل‌شده درخواست مرجوعی ثبت کنم؟",
      "در حساب کاربری، سفارش تحویل‌شده را باز کنید و برای کالای موردنظر دلیل و تعداد را وارد کنید. تا زمانی که درخواست در انتظار بررسی است، می‌توانید عکس یا ویدئو اضافه کنید.",
    ],
    [
      "بازپرداخت کیف پول را کجا ببینم؟",
      "پس از واریز، مبلغ بازپرداخت در درخواست مرجوعی و گردش کیف پول نمایش داده می‌شود. در کیف پول می‌توانید از همان تراکنش به سفارش مربوطه بروید.",
    ],
    [
      "آیا قبل از پرداخت می‌توانم روش ارسال را تغییر دهم؟",
      "بله، در مرحلهٔ ارسال روش دیگری از میان گزینه‌های موجود برای نشانی خود انتخاب کنید. هزینه و زمان تقریبی تحویل بر اساس انتخاب جدید تغییر می‌کند.",
    ],
    [
      "آیا ارسال زمان‌بندی‌شده در روز تعطیل فعال است؟",
      "پاسخ در انتظار تأیید برنامهٔ حمل است.",
      false,
    ],
    [
      "مهلت درخواست مرجوعی چقدر است؟",
      "تا هفت روز پس از تحویل، سفارش را در حساب کاربری باز کنید و برای کالای واجد شرایط درخواست ثبت کنید.",
    ],
  ];
  for (const [index, [question, answer, published = true]] of faq.entries()) {
    await db.query(
      "INSERT INTO faq_entries (id,question,answer,position,published) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",
      [
        fixtureId("a000", index + 1),
        question,
        answer,
        (index + 1) * 10,
        published,
      ],
    );
  }

  const contactExamples = [
    [
      "آوا نمونه",
      "ava@example.test",
      "پیگیری زمان تحویل بسته",
      "سلام، شرکت حمل برای سفارش هدفون کد رهگیری فرستاده اما وضعیت هنوز تغییر نکرده است. لطفاً زمان تقریبی رسیدن بسته به تهران را بررسی کنید.",
    ],
    [
      "نیلوفر نمونه",
      "niloufar@example.test",
      "سازگاری شارژر با گوشی",
      "سلام، پیش از خرید شارژر ۳۰ وات می‌خواهم مطمئن شوم که همراه کابل USB-C فعلی گوشی من کار می‌کند. آیا باید کابل جداگانه سفارش بدهم؟",
    ],
    [
      "کاوه نمونه",
      "kaveh@example.test",
      "پیشنهاد برای بسته‌بندی",
      "بسته به‌موقع رسید. پیشنهاد می‌کنم برای کالاهای کوچک، فضای خالی داخل جعبه با کاغذ محافظ پر شود.",
    ],
  ];
  for (const [
    index,
    [name, email, subject, message],
  ] of contactExamples.entries()) {
    await db.query(
      "INSERT INTO contact_messages (id,name,email,subject,message,created_at) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING",
      [
        fixtureId("b000", index + 1),
        name,
        email,
        subject,
        message,
        new Date(Date.now() - (index + 1) * 86_400_000),
      ],
    );
  }

  for (const [email, daysAgo] of [
    ["ava.nemune@example.test", 9],
    ["kaveh.nemune@example.test", 5],
    ["sara.nemune@example.test", 2],
  ]) {
    await db.query(
      "INSERT INTO newsletter_subscribers (email,consented_at) VALUES ($1,$2) ON CONFLICT DO NOTHING",
      [email, new Date(Date.now() - daysAgo * 86_400_000)],
    );
  }

  const { rowCount: firstProductMediaSeed } = await db.query(
    "INSERT INTO preview_fixture_runs (key) VALUES ('editable-product-media-v1') ON CONFLICT DO NOTHING",
  );
  if (firstProductMediaSeed) {
    await db.query(
      `INSERT INTO product_seo (product_id, title, description, heading, page_title, synonyms, tags)
       SELECT id, $2, $3, $4, $5, $6, $7 FROM products WHERE slug = $1
       ON CONFLICT DO NOTHING`,
      [
        "soundcore-q20i",
        "خرید هدفون انکر Soundcore Q20i",
        "هدفون بی‌سیم انکر با حذف نویز، اتصال هم‌زمان و شارژدهی مناسب برای سفر.",
        "هدفون بی‌سیم انکر Soundcore Q20i",
        "هدفون انکر Q20i | اورجینال‌پل",
        "هدفون دورگوشی، نویز کنسلینگ",
        "صدای همراه، هدفون بی‌سیم",
      ],
    );

    const videoFixture = await readFile(
      new URL("./fixtures/soundcore-q20i-preview.mp4", import.meta.url),
    );
    await db.query(
      `INSERT INTO product_videos (product_id, file_name, bytes)
         SELECT id, $2, $3 FROM products WHERE slug = $1 ON CONFLICT DO NOTHING`,
      ["soundcore-q20i", "soundcore-q20i-preview.mp4", videoFixture],
    );
  }

  const bannerVideoName = "ba000000-0000-4000-8000-000000000001--banner.mp4";
  const bannerMediaDir = join(
    process.env.UPLOAD_DIR ?? "./uploads",
    "catalog-images",
  );
  await mkdir(bannerMediaDir, { recursive: true });
  await writeFile(
    join(bannerMediaDir, bannerVideoName),
    await readFile(
      new URL("./fixtures/soundcore-q20i-preview.mp4", import.meta.url),
    ),
  );

  const promotionExamples = [
    [
      "صدای دلخواه برای هر مسیر",
      "هدفون‌های دورگوشی و هندزفری‌های سبک را برای کار، سفر و رفت‌وآمد مقایسه کنید.",
      "/store/category/headphones",
      "دیدن هدفون‌ها",
      "soundcore-q20i-front",
      "هدفون بی‌سیم مشکی",
      true,
      null,
      null,
    ],
    [
      "شارژ سریع در خانه و سفر",
      "شارژر و کابل USB-C متناسب با گوشی، تبلت یا لپ‌تاپ خود را پیدا کنید.",
      "/store/category/charging",
      "دیدن شارژرها و کابل‌ها",
      "anker-nano-30w",
      "شارژر دیواری سفید USB-C",
      true,
      null,
      null,
    ],
    [
      "پیشنهاد آیندهٔ اسپیکرهای قابل حمل",
      "برای آشنایی با اسپیکرهای کوچک، محصولات قابل حمل را مرور کنید.",
      "/store/category/accessories",
      "دیدن لوازم جانبی",
      "jbl-go-4",
      "اسپیکر بلوتوثی آبی",
      true,
      14,
      28,
    ],
    [
      "پیشنهاد پایان‌یافتهٔ هندزفری",
      "مدل‌های سبک و جمع‌وجور را برای استفادهٔ روزانه بررسی کنید.",
      "/store/category/headphones",
      "دیدن هندزفری‌ها",
      "redmi-buds-5",
      "هندزفری مشکی در محفظه شارژ",
      true,
      -14,
      -1,
    ],
  ];
  for (const [
    position,
    [title, description, href, actionLabel, image, alt, enabled, starts, ends],
  ] of promotionExamples.entries()) {
    const device = ["mobile", "desktop"][position] ?? "both";
    const onDay = (days) =>
      days === null ? null : new Date(Date.now() + days * 86_400_000);
    await db.query(
      `INSERT INTO storefront_promotions (id,title,description,href,action_label,image_url,image_alt,position,enabled,starts_at,ends_at,device,text_color,button_color,text_position,button_position)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
        ON CONFLICT (id) DO UPDATE SET device=excluded.device, image_url=excluded.image_url,
          button_color=excluded.button_color, text_position=excluded.text_position, button_position=excluded.button_position
        WHERE excluded.device <> 'both' AND storefront_promotions.device='both'
          AND storefront_promotions.image_url=$17 AND storefront_promotions.title=excluded.title
          AND storefront_promotions.description=excluded.description AND storefront_promotions.href=excluded.href
          AND storefront_promotions.action_label=excluded.action_label AND storefront_promotions.image_alt=excluded.image_alt
          AND storefront_promotions.position=excluded.position AND storefront_promotions.enabled=excluded.enabled
          AND storefront_promotions.starts_at IS NULL AND storefront_promotions.ends_at IS NULL
          AND storefront_promotions.text_color='#ffffff' AND storefront_promotions.button_color='#f7bb45'
          AND storefront_promotions.button_text_color='#222831'
          AND storefront_promotions.text_position='start' AND storefront_promotions.button_position='start'`,
      [
        fixtureId("c100", position + 1),
        title,
        description,
        href,
        actionLabel,
        position === 0
          ? `/api/store/catalog-media/${bannerVideoName}`
          : `/preview-products/${image}.webp`,
        alt,
        position,
        enabled,
        onDay(starts),
        onDay(ends),
        device,
        "#ffffff",
        position === 0 ? "#a6d8c4" : "#f7bb45",
        position === 0 ? "center" : "start",
        position === 0 ? "center" : "start",
        `/preview-products/${image}.webp`,
      ],
    );
  }

  const magazineArticles = [
    {
      slug: "usb-c-charger-buying-guide",
      title: "راهنمای انتخاب شارژر USB-C",
      excerpt:
        "توان مناسب، نوع کابل و پشتیبانی از شارژ سریع را پیش از خرید بررسی کنید.",
      body: [
        "## توان شارژر را با دستگاه تطبیق دهید",
        "توانی که روی شارژر می‌بینید سقف خروجی آن است. تلفن یا لپ‌تاپ تنها توانی را دریافت می‌کند که با شارژر دربارهٔ آن توافق کند. دفترچهٔ دستگاه نقطهٔ شروع خوبی برای انتخاب است.",
        "## کابل هم اهمیت دارد",
        "اگر برای لپ‌تاپ شارژر می‌خرید، مشخصات کابل USB-C را هم بخوانید. کابل گوشی همیشه برای توان بالاتر مناسب نیست.",
        "## اندازه و تعداد درگاه",
        "برای کیف روزانه، یک شارژر تک‌درگاه کوچک ساده‌تر حمل می‌شود. برای چند دستگاه، توان هر درگاه در حالت استفادهٔ هم‌زمان را مقایسه کنید.",
      ].join("\n\n"),
      status: "published",
      offset: -2,
      products: [3, 19],
    },
    {
      slug: "coffee-kit-for-small-kitchens",
      title: "چیدمان قهوه برای آشپزخانه‌های کوچک",
      excerpt:
        "با یک دریپر، ترازو و ظرف مناسب می‌توان گوشهٔ کوچکی را برای دم‌آوری آماده کرد.",
      body: [
        "## با ابزار ضروری شروع کنید",
        "برای یک فنجان، دریپر و فیلتر کاغذی فضای کمی می‌گیرند. انتخاب اندازه بر اساس تعداد فنجان‌هایی که هر بار دم می‌کنید از خرید بی‌دلیل جلوگیری می‌کند.",
        "## نسبت را یادداشت کنید",
        "مقدار قهوه و آب را در چند نوبت ثبت کنید تا دستور دلخواهتان را پیدا کنید. اگر قهوه بیش از حد تلخ بود، یک متغیر را تغییر دهید و نتیجه را بچشید.",
      ].join("\n\n"),
      status: "published",
      offset: -5,
      products: [8, 9, 10],
    },
    {
      slug: "travel-packing-checklist",
      title: "چک‌لیست بستن چمدان برای سفر کوتاه",
      excerpt:
        "وسایل را بر اساس کارکرد دسته‌بندی کنید تا پیدا کردنشان ساده‌تر باشد.",
      body: "## پیش از حرکت\n\nکابل‌ها، مدارک و لوازم شخصی را در کیسه‌های جدا قرار دهید.",
      status: "scheduled",
      offset: 7,
      products: [13],
    },
    {
      slug: "portable-speaker-draft",
      title: "پیش‌نویس راهنمای اسپیکر قابل حمل",
      excerpt: "این مطلب در حال آماده‌سازی است.",
      body: "نکات مربوط به اندازه و باتری در حال بازبینی است.",
      status: "draft",
      offset: null,
      products: [2],
    },
    {
      slug: "headphone-fit-for-commutes",
      title: "انتخاب هدفون برای رفت‌وآمد روزانه",
      excerpt:
        "وزن، نوع قرارگیری و حالت شفافیت روی راحتی در مسیر اثر می‌گذارند.",
      body: "## راحتی را در اولویت بگذارید\n\nوزن هدفون و فشار آن روی گوش را با مدت استفاده در مسیر بسنجید. اگر در خیابان شلوغ پیاده‌روی می‌کنید، امکان شنیدن صدای محیط را هم بررسی کنید.\n\n## به فضای کیف توجه کنید\n\nمدل‌های تاشو راحت‌تر در کیف جا می‌شوند و هندزفری‌های کوچک معمولاً محفظهٔ شارژ دارند.",
      status: "published",
      offset: -8,
      products: [0, 1],
    },
    {
      slug: "home-coffee-grinder-settings",
      title: "تنظیم درجه آسیاب برای قهوهٔ دمی",
      excerpt:
        "با یک نقطهٔ شروع ساده می‌توانید درجهٔ آسیاب را با ابزار و ذائقه‌تان هماهنگ کنید.",
      body: [
        "## از آسیاب متوسط شروع کنید",
        "برای دریپر، ابتدا یک درجهٔ متوسط را امتحان کنید و مقدار آب و قهوه را ثابت نگه دارید.",
        "### وقتی قهوه رقیق است",
        "اگر آب خیلی سریع از بستر می‌گذرد، یک درجه ریزتر را امتحان کنید و نتیجه را یادداشت کنید.",
        "### وقتی ته‌مزه گس است",
        "اگر دم‌آوری طولانی شده، یک درجه درشت‌تر را امتحان کنید. هر بار فقط یک متغیر را تغییر دهید.",
        "## دستور دلخواهتان را ثبت کنید",
        "درجه آسیاب، مقدار آب و مدت دم‌آوری را ثبت کنید تا بتوانید نتیجه را تکرار کنید.",
      ].join("\n\n"),
      status: "published",
      offset: -12,
      products: [8, 9],
    },
    {
      slug: "choosing-a-cable-for-laptop-charging",
      title: "انتخاب کابل برای شارژ لپ‌تاپ",
      excerpt:
        "پیش از خرید، سازگاری درگاه، توان قابل پشتیبانی و طول کابل را بررسی کنید.",
      body: [
        "## از نیاز لپ‌تاپ شروع کنید",
        "توان ورودی و نوع درگاه را از مشخصات دستگاه پیدا کنید. کابل، شارژر و دستگاه باید با هم سازگار باشند.",
        "## طول کابل را با میز کار تطبیق دهید",
        "برای پریز نزدیک، کابل کوتاه‌تر روی میز مرتب‌تر می‌ماند. برای فاصله بیشتر، علاوه بر طول، توان اعلام‌شدهٔ کابل را هم بررسی کنید.",
      ].join("\n\n"),
      status: "published",
      offset: -1,
      products: [5, 19],
    },
  ];
  for (const [index, article] of magazineArticles.entries()) {
    const id = fixtureId("f000", index + 1);
    await db.query(
      "INSERT INTO magazine_posts (id,slug,title,excerpt,body,author,status,publish_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING",
      [
        id,
        article.slug,
        article.title,
        article.excerpt,
        article.body,
        "تحریریهٔ اورجینال‌پل",
        article.status,
        article.offset === null
          ? null
          : new Date(Date.now() + article.offset * 86_400_000),
      ],
    );
    for (const [position, productIndex] of article.products.entries()) {
      const product = catalog[productIndex];
      if (!product) continue;
      await db.query(
        "INSERT INTO magazine_post_products (post_id,product_id,position) SELECT id,$2,$3 FROM magazine_posts WHERE id=$1 AND slug=$4 ON CONFLICT DO NOTHING",
        [id, product.id, position, article.slug],
      );
    }
  }

  const magazineTopicExamples = [
    ["category", "digital", "کالای دیجیتال", [0, 3, 4, 6]],
    ["category", "home-and-kitchen", "خانه و آشپزخانه", [1, 5]],
    ["category", "travel", "سفر", [2]],
    ["tag", "buying-guide", "راهنمای خرید", [0, 4, 6]],
    ["tag", "coffee", "قهوه", [1, 5]],
    ["tag", "usb-c", "USB-C", [0, 6]],
    ["tag", "headphones", "هدفون و هندزفری", [4]],
    ["tag", "packing", "چمدان و کوله‌پشتی", [2]],
    ["tag", "portable-speakers", "اسپیکر قابل حمل", [3]],
  ];
  for (const [kind, slug, name, articleIndexes] of magazineTopicExamples) {
    await db.query(
      "INSERT INTO magazine_topics (kind,slug,name) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
      [kind, slug, name],
    );
    for (const index of articleIndexes) {
      await db.query(
        `INSERT INTO magazine_post_topics (post_id,topic_id)
         SELECT post.id,topic.id FROM magazine_posts post CROSS JOIN magazine_topics topic
         WHERE post.id=$1 AND post.slug=$2 AND topic.kind=$3 AND topic.slug=$4
         ON CONFLICT DO NOTHING`,
        [
          fixtureId("f000", index + 1),
          magazineArticles[index].slug,
          kind,
          slug,
        ],
      );
    }
  }

  const storefrontContent = [
    {
      slug: "about",
      title: "دربارهٔ اورجینال‌پل",
      description:
        "با فروشگاه اورجینال‌پل و شیوهٔ مقایسه و انتخاب محصولات آشنا شوید.",
      body: [
        "اورجینال‌پل فروشگاهی برای انتخاب لوازم دیجیتال، ابزارهای خانه و تجهیزات سفر است. در صفحهٔ هر کالا می‌توانید قیمت، وضعیت موجودی و دیدگاه‌های منتشرشده را بررسی کنید.",
        "## پیش از خرید",
        "برای مقایسهٔ گزینه‌ها از جست‌وجو و دسته‌بندی‌ها استفاده کنید. [راهنماهای مجله](/store/magazine) نیز نکاتی دربارهٔ انتخاب و استفاده از محصولات دارند.",
        "برای پرسش دربارهٔ یک کالا می‌توانید از [فرم تماس](/store/contact) پیام بفرستید.",
      ].join("\n\n"),
      footer: 10,
      published: true,
    },
    {
      slug: "shipping",
      title: "راهنمای ارسال و رهگیری سفارش",
      description:
        "هزینه، زمان تخمینی تحویل و شیوهٔ پیگیری سفارش در اورجینال‌پل.",
      body: [
        "## پیش از پرداخت",
        "روش‌های ارسال و هزینهٔ هر روش پس از انتخاب نشانی نمایش داده می‌شوند. پیش از پرداخت، نشانی، شمارهٔ تماس گیرنده و مبلغ نهایی را بررسی کنید.",
        "## پس از ارسال",
        "وقتی بسته به شرکت حمل تحویل داده شود، نام شرکت و کد رهگیری در صفحهٔ سفارش نمایش داده می‌شود. [سفارش‌های من](/store/account/orders) را باز کنید و سفارش موردنظر را انتخاب کنید.",
        "اگر در دریافت بسته مشکلی دارید، از حساب کاربری [درخواست پشتیبانی](/store/account/messages) ثبت کنید و شمارهٔ سفارش را همراه پیام بفرستید.",
      ].join("\n\n"),
      footer: 20,
      published: true,
    },
    {
      slug: "return-packing",
      title: "آماده کردن بستهٔ مرجوعی",
      description: "نکات بسته‌بندی برای درخواست مرجوعی تأییدشده.",
      body: "## قبل از ارسال بسته\n\nپس از تأیید درخواست مرجوعی، اقلام همراه کالا را بررسی کنید و جعبه را به‌گونه‌ای ببندید که محصول داخل آن جابه‌جا نشود. وضعیت درخواست را از [مرجوعی‌های من](/store/account/returns) پیگیری کنید.",
      noindex: true,
      published: true,
    },
    {
      slug: "terms",
      title: "پیش‌نویس شرایط استفاده",
      description: "در انتظار تأیید متن نهایی.",
      body: "این پیش‌نویس برای بررسی داخلی نگهداری می‌شود.",
      footer: 30,
      published: false,
    },
    {
      slug: "privacy",
      title: "پیش‌نویس حریم خصوصی",
      description: "در انتظار تأیید متن نهایی.",
      body: "نسخهٔ عمومی پس از تأیید متن منتشر می‌شود.",
      footer: 40,
      published: false,
    },
  ];
  const previewLegalPages = {
    terms: {
      title: "شرایط استفاده از فروشگاه آزمایشی",
      description: "شرایط سفارش، پرداخت و پیگیری در نسخهٔ آزمایشی اورجینال‌پل.",
      body: [
        "## سفارش آزمایشی",
        "این فروشگاه برای بررسی مسیر خرید آماده شده است. پرداخت آزمایشی مبلغی از شما کم نمی‌کند و سفارش ثبت‌شده به ارسال واقعی منجر نمی‌شود.",
        "## بررسی مبلغ و روش ارسال",
        "سبد خرید، نشانی گیرنده و مبلغ نهایی را قبل از تأیید بررسی کنید. اگر قیمت یا موجودی تغییر کرده باشد، مبلغ جدید در مرحلهٔ ارسال نمایش داده می‌شود.",
        "پس از پرداخت آزمایشی می‌توانید وضعیت سفارش را از [سفارش‌های من](/store/account/orders) پیگیری کنید.",
      ].join("\n\n"),
    },
    privacy: {
      title: "حریم خصوصی در فروشگاه آزمایشی",
      description: "نحوهٔ استفاده از اطلاعات نمونه در نسخهٔ بررسی فروشگاه.",
      body: [
        "## اطلاعات مورد استفاده",
        "نام گیرنده، نشانی و شمارهٔ تماس برای نمایش روند سفارش و ارسال در پایگاه دادهٔ همین نسخه ذخیره می‌شوند. برای بررسی فروشگاه از اطلاعات ساختگی استفاده کنید.",
        "## پیگیری و دسترسی",
        "سفارش‌ها، نشانی‌ها و پیام‌های پشتیبانی در حساب مشتری نمایش داده می‌شوند. دیدگاه محصول پس از بررسی ممکن است در صفحهٔ محصول منتشر شود.",
      ].join("\n\n"),
    },
  };
  for (const [index, fixture] of storefrontContent.entries()) {
    const legal = dockerPreview ? previewLegalPages[fixture.slug] : undefined;
    const page = legal
      ? { ...fixture, ...legal, published: true, noindex: true }
      : fixture;
    const id = fixtureId("aa00", index + 1);
    const publishedAt = page.published
      ? new Date(Date.now() - (index + 2) * 86_400_000)
      : null;
    if (legal) {
      await db.query(
        `UPDATE storefront_pages
         SET title=$3, body=$4, seo_description=$5, noindex=true, published_at=$6
         WHERE id=$1 AND slug=$2 AND published_at IS NULL
           AND title=$7 AND body=$8 AND seo_description=$9`,
        [
          id,
          page.slug,
          page.title,
          page.body,
          page.description,
          publishedAt,
          fixture.title,
          fixture.body,
          fixture.description,
        ],
      );
    }
    await db.query(
      `INSERT INTO storefront_pages (id,slug,title,body,seo_description,noindex,published_at,show_in_footer,footer_position)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT DO NOTHING`,
      [
        id,
        page.slug,
        page.title,
        page.body,
        page.description,
        page.noindex ?? false,
        publishedAt,
        page.footer !== undefined,
        page.footer ?? 0,
      ],
    );
  }

  const footerPages = await db.query(
    `SELECT slug, title FROM storefront_pages WHERE show_in_footer AND published_at <= now() ORDER BY footer_position, id`,
  );
  const footerLinks = (rows) =>
    rows.map(([id, label, href]) => ({ id, label, href }));
  const footer = {
    groups: [
      {
        id: "customer",
        title: "خدمات مشتریان",
        links: footerLinks([
          ["contact", "تماس با ما", "/store/contact"],
          ["faq", "پرسش‌های متداول", "/store/faq"],
          ["orders", "سفارش‌های من", "/store/account/orders"],
          ["returns", "مرجوعی‌ها", "/store/account/returns"],
        ]),
      },
      {
        id: "shopping",
        title: "خرید از اورجینال‌پل",
        links: footerLinks([
          ["categories", "دسته‌بندی‌ها", "/store/categories"],
          ["deals", "پیشنهادهای ویژه", "/store/deals"],
          ["wishlist", "علاقه‌مندی‌ها", "/store/account/wishlist"],
          ["magazine", "مجله اورجینال‌پل", "/store/magazine"],
          ...footerPages.rows.map(({ slug, title }) => [
            `page-${slug}`,
            title,
            `/store/pages/${slug}`,
          ]),
        ]),
      },
    ],
    social: [
      {
        platform: "telegram",
        href: "https://example.test/originalpal/telegram",
        enabled: true,
        iconUrl: "",
      },
      {
        platform: "instagram",
        href: "https://example.test/originalpal/instagram",
        enabled: true,
        iconUrl: "",
      },
      {
        platform: "aparat",
        href: "https://example.test/originalpal/aparat",
        enabled: false,
        iconUrl: "",
      },
    ],
  };
  await db.query(
    "INSERT INTO storefront_footer_settings (key, content) VALUES ('storefront', $1::jsonb) ON CONFLICT DO NOTHING",
    [JSON.stringify(footer)],
  );

  await db.query("COMMIT");
  const {
    rows: [count],
  } = await db.query(`SELECT
    (SELECT count(*) FROM originalpal.products WHERE sku LIKE 'PREVIEW-%' AND status='Published') AS published,
    (SELECT count(*) FROM originalpal.categories) AS categories,
    (SELECT count(*) FROM originalpal.delivery_rates) AS shipping_rates,
    (SELECT count(*) FROM originalpal.orders WHERE id::text LIKE '764e1eb0-ad49-4a87-8f92-4000%') AS preview_orders`);
  console.log("Preview counts:", count);
} catch (error) {
  await db.query("ROLLBACK").catch(() => undefined);
  console.error(
    formatDatabaseError(error, {
      databaseUrl,
      operation: "seed local preview fixtures",
    }),
  );
  process.exitCode = 1;
} finally {
  await db.end();
}
