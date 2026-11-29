import { randomUUID } from "node:crypto";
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
    "SELECT id FROM users WHERE role='Admin' ORDER BY created_at LIMIT 1",
  );
  const orderExamples = [
    ["paid", "آوا نمونه", "تهران", [0, 5]],
    ["processing", "سامان نمونه", "اصفهان", [8, 10]],
    ["shipped", "نیلوفر نمونه", "شیراز", [1, 6]],
    ["delivered", "کاوه نمونه", "تبریز", [9, 12]],
    ["cancelled", "سارا نمونه", "مشهد", [4, 14]],
    ["cancelled", "پرهام نمونه", "تهران", [2]],
  ];
  for (const [
    index,
    [status, recipient, city, items],
  ] of orderExamples.entries()) {
    const lines = items.map((item) => catalog[item]);
    if (lines.some((line) => !line)) continue;
    const orderId = fixtureId("4000", index + 1);
    const subtotal = lines.reduce(
      (total, line) => total + Number(line.price_toman),
      0,
    );
    const priceToman = subtotal >= 3000000 ? 0 : 69000;
    const created = new Date(Date.now() - (index + 1) * 86400000);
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
          ][index],
          city,
          addressLine: "خیابان نمونه، کوچه آزمایشی، پلاک ۱۲",
          postalCode: "0000000000",
        },
        {
          method: "standard",
          label: "پست پیشتاز",
          priceToman: String(priceToman),
        },
        subtotal,
        subtotal + priceToman,
        new Date(created.getTime() + 900000),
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
        "INSERT INTO order_lines (order_id,variant_id,name,slug,quantity,price_toman) VALUES ($1,$2,$3,$4,1,$5)",
        [orderId, line.id, line.name, line.slug, line.price_toman],
      );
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
          new Date(created.getTime() + (step + 1) * 7200000),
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
    const deliveredId = fixtureId("4000", 4);
    await db.query(
      `UPDATE orders
       SET customer_id = $1
       WHERE id IN ($2, $3) AND customer_id IS NULL
         AND EXISTS (SELECT 1 FROM customers WHERE id = $1 AND mobile = $4)`,
      [customerId, deliveredId, fixtureId("4000", 3), previewMobile],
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
  ];
  for (const [
    index,
    [product, rating, author, title, body, status],
  ] of sampleReviews.entries()) {
    if (!catalog[product]) continue;
    await db.query(
      "INSERT INTO product_reviews (id,product_id,author,rating,title,body,status) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING",
      [
        fixtureId("6000", index + 1),
        catalog[product].id,
        author,
        rating,
        title,
        body,
        status,
      ],
    );
  }

  for (const [index, mode, value] of [
    [0, "percent", 10],
    [10, "fixed", 90000],
  ]) {
    if (!catalog[index]) continue;
    await db.query(
      "INSERT INTO product_discounts (product_id, mode, value) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
      [catalog[index].id, mode, value],
    );
  }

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
