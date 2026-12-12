import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/db/prisma';

function ensureSeedSvgAssets() {
  const dir = path.resolve(process.cwd(), 'uploads', 'products');
  fs.mkdirSync(dir, { recursive: true });

  const assets: Array<{ file: string; label: string; bg: string; accent: string }> = [
    { file: 'kemeja-linen-1.svg', label: 'Kemeja Linen Premium', bg: '#EFECE6', accent: '#9A5B36' },
    { file: 'kemeja-linen-2.svg', label: 'Detail Kerah & Kancing', bg: '#E5E0D8', accent: '#18181B' },
    { file: 'blouse-sutra-1.svg', label: 'Blouse Satin Minimalis', bg: '#F4ECE8', accent: '#7C4728' },
    { file: 'jaket-denim-1.svg', label: 'Jaket Denim Selvedge', bg: '#E6ECF2', accent: '#1E3A5F' },
    { file: 'chino-slim-1.svg', label: 'Celana Chino Slim Fit', bg: '#ECEAE4', accent: '#4A3525' },
    { file: 'culotte-pleated-1.svg', label: 'Celana Kulot Pleated', bg: '#EAECE8', accent: '#6B7F6E' },
    { file: 'sneakers-kulit-1.svg', label: 'Sneakers Kulit Klasik', bg: '#F2F1EE', accent: '#18181B' },
    { file: 'loafers-suede-1.svg', label: 'Loafers Suede Artisan', bg: '#EFE8E1', accent: '#9A5B36' },
    { file: 'tote-bag-1.svg', label: 'Tote Bag Kulit Sintetis', bg: '#EDE7E1', accent: '#4A3525' },
    { file: 'crossbody-1.svg', label: 'Tas Selempang Urban', bg: '#EAECEF', accent: '#1E3A5F' },
    { file: 'ikat-pinggang-1.svg', label: 'Ikat Pinggang Kulit Asli', bg: '#EFEBE6', accent: '#7C4728' },
    { file: 'kacamata-1.svg', label: 'Kacamata Asetat Klasik', bg: '#F0EFEA', accent: '#18181B' },
    { file: 'banner-musim.svg', label: 'Koleksi Minimalis 2026', bg: '#18181B', accent: '#C87D55' },
    { file: 'banner-footwear.svg', label: 'Artisan Footwear Edit', bg: '#9A5B36', accent: '#FAF9F7' },
  ];

  for (const item of assets) {
    const filePath = path.join(dir, item.file);
    if (!fs.existsSync(filePath)) {
      const textColor = item.bg === '#18181B' || item.bg === '#9A5B36' ? '#FAF9F7' : '#18181B';
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1066" viewBox="0 0 800 1066">
  <rect width="800" height="1066" fill="${item.bg}"/>
  <rect x="64" y="64" width="672" height="938" rx="16" fill="none" stroke="${item.accent}" stroke-opacity="0.28" stroke-width="2"/>
  <circle cx="400" cy="430" r="145" fill="${item.accent}" fill-opacity="0.14"/>
  <path d="M310 470 L355 340 L445 340 L490 470 L450 485 L430 415 L430 560 L370 560 L370 415 L350 485 Z" fill="${item.accent}" fill-opacity="0.72"/>
  <text x="400" y="690" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="${textColor}">${item.label}</text>
  <text x="400" y="736" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" letter-spacing="4" fill="${item.accent}">FASHIONSTORE STUDIO</text>
</svg>`;
      fs.writeFileSync(filePath, svg, 'utf8');
    }
  }
}

export async function runSeed() {
  ensureSeedSvgAssets();

  const existingProducts = await prisma.product.count();
  if (existingProducts > 0) {
    console.log('Database already seeded. Skipping duplicate seed.');
    return;
  }

  const adminPassword = await bcrypt.hash('Admin123!', 10);
  const customerPassword = await bcrypt.hash('Customer123!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@fashionstore.id' },
    update: {},
    create: {
      name: 'Sari Wijaya (Admin)',
      email: 'admin@fashionstore.id',
      passwordHash: adminPassword,
      phone: '081200001111',
      role: 'ADMIN',
      isActive: true,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'rania@fashionstore.id' },
    update: {},
    create: {
      name: 'Rania Putri',
      email: 'rania@fashionstore.id',
      passwordHash: customerPassword,
      phone: '081298765432',
      role: 'CUSTOMER',
      isActive: true,
      cart: { create: {} },
      addresses: {
        create: [
          {
            label: 'Rumah',
            recipientName: 'Rania Putri',
            phone: '081298765432',
            streetAddress: 'Jl. Kemang Raya No. 45',
            city: 'Jakarta Selatan',
            province: 'DKI Jakarta',
            postalCode: '12730',
            isDefault: true,
          },
          {
            label: 'Kantor',
            recipientName: 'Rania Putri',
            phone: '081298765432',
            streetAddress: 'Jl. Jend. Sudirman Kav. 52',
            city: 'Jakarta Selatan',
            province: 'DKI Jakarta',
            postalCode: '12190',
            isDefault: false,
          },
        ],
      },
    },
  });

  const catData = [
    { name: 'Pakaian', slug: 'pakaian', description: 'Atasan, kemeja, dan luaran kasual hingga formal' },
    { name: 'Celana', slug: 'celana', description: 'Celana chino, kulot, dan denim harian' },
    { name: 'Sepatu', slug: 'sepatu', description: 'Sneakers dan loafers untuk kenyamanan seharian' },
    { name: 'Tas', slug: 'tas', description: 'Tote bag dan tas selempang fungsional' },
    { name: 'Aksesoris', slug: 'aksesoris', description: 'Pelengkap gaya dari kulit dan asetat pilihan' },
  ];

  const categories: Record<string, string> = {};
  for (const c of catData) {
    const created = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    categories[c.slug] = created.id;
  }

  const sizeNames = [
    { name: 'S', sortOrder: 1 },
    { name: 'M', sortOrder: 2 },
    { name: 'L', sortOrder: 3 },
    { name: 'XL', sortOrder: 4 },
    { name: '39', sortOrder: 5 },
    { name: '40', sortOrder: 6 },
    { name: '41', sortOrder: 7 },
    { name: '42', sortOrder: 8 },
    { name: 'One Size', sortOrder: 9 },
  ];
  const sizes: Record<string, string> = {};
  for (const s of sizeNames) {
    const created = await prisma.size.upsert({
      where: { name: s.name },
      update: {},
      create: s,
    });
    sizes[s.name] = created.id;
  }

  const colorDefs = [
    { name: 'Hitam', hexCode: '#18181B' },
    { name: 'Putih Gading', hexCode: '#F5F5F0' },
    { name: 'Navy', hexCode: '#1E3A5F' },
    { name: 'Terracotta', hexCode: '#9A5B36' },
    { name: 'Sage', hexCode: '#6B7F6E' },
    { name: 'Cokelat Tua', hexCode: '#4A3525' },
  ];
  const colors: Record<string, string> = {};
  for (const col of colorDefs) {
    const created = await prisma.color.upsert({
      where: { name: col.name },
      update: {},
      create: col,
    });
    colors[col.name] = created.id;
  }

  const productsSeed = [
    {
      name: 'Kemeja Linen Premium Relaxed',
      slug: 'kemeja-linen-premium-relaxed',
      categorySlug: 'pakaian',
      description:
        'Kemeja berbahan 100% katun-linen bernapas dengan potongan relaxed fit yang nyaman untuk iklim tropis.',
      basePrice: 289000,
      isFeatured: true,
      images: [
        { url: '/uploads/products/kemeja-linen-1.svg', isPrimary: true },
        { url: '/uploads/products/kemeja-linen-2.svg', isPrimary: false },
      ],
      variants: [
        { size: 'S', color: 'Putih Gading', sku: 'KMJ-LN-S-IVR', stock: 14 },
        { size: 'M', color: 'Putih Gading', sku: 'KMJ-LN-M-IVR', stock: 22 },
        { size: 'L', color: 'Putih Gading', sku: 'KMJ-LN-L-IVR', stock: 4 },
        { size: 'M', color: 'Navy', sku: 'KMJ-LN-M-NVY', stock: 16 },
        { size: 'L', color: 'Navy', sku: 'KMJ-LN-L-NVY', stock: 9 },
        { size: 'XL', color: 'Navy', sku: 'KMJ-LN-XL-NVY', stock: 0 },
      ],
    },
    {
      name: 'Blouse Satin Minimalis Lengan Panjang',
      slug: 'blouse-satin-minimalis',
      categorySlug: 'pakaian',
      description:
        'Blouse berbahan matte satin lembut dengan siluet jatuh yang elegan untuk gaya kerja maupun acara santai.',
      basePrice: 319000,
      isFeatured: true,
      images: [{ url: '/uploads/products/blouse-sutra-1.svg', isPrimary: true }],
      variants: [
        { size: 'S', color: 'Terracotta', sku: 'BLS-ST-S-TER', stock: 12 },
        { size: 'M', color: 'Terracotta', sku: 'BLS-ST-M-TER', stock: 18 },
        { size: 'L', color: 'Hitam', sku: 'BLS-ST-L-BLK', stock: 15 },
      ],
    },
    {
      name: 'Jaket Denim Selvedge Classic',
      slug: 'jaket-denim-selvedge-classic',
      categorySlug: 'pakaian',
      description:
        'Jaket denim 13 oz dengan jahitan kontras presisi dan saku dalam fungsional.',
      basePrice: 549000,
      isFeatured: false,
      images: [{ url: '/uploads/products/jaket-denim-1.svg', isPrimary: true }],
      variants: [
        { size: 'M', color: 'Navy', sku: 'JKT-DM-M-NVY', stock: 10 },
        { size: 'L', color: 'Navy', sku: 'JKT-DM-L-NVY', stock: 3 },
        { size: 'XL', color: 'Hitam', sku: 'JKT-DM-XL-BLK', stock: 8 },
      ],
    },
    {
      name: 'Celana Chino Slim Fit Stretch',
      slug: 'celana-chino-slim-fit-stretch',
      categorySlug: 'celana',
      description:
        'Celana chino berbahan cotton twill elastis dengan potongan rapi dan saku koin tersembunyi.',
      basePrice: 349000,
      isFeatured: true,
      images: [{ url: '/uploads/products/chino-slim-1.svg', isPrimary: true }],
      variants: [
        { size: 'M', color: 'Cokelat Tua', sku: 'CLN-CH-M-BRN', stock: 20 },
        { size: 'L', color: 'Cokelat Tua', sku: 'CLN-CH-L-BRN', stock: 15 },
        { size: 'M', color: 'Hitam', sku: 'CLN-CH-M-BLK', stock: 25 },
        { size: 'L', color: 'Hitam', sku: 'CLN-CH-L-BLK', stock: 12 },
      ],
    },
    {
      name: 'Celana Kulot Pleated High-Waist',
      slug: 'celana-kulot-pleated-high-waist',
      categorySlug: 'celana',
      description:
        'Kulot lipit pinggang tinggi dengan bahan flowy anti-kusut yang nyaman dipakai sepanjang hari.',
      basePrice: 299000,
      isFeatured: false,
      images: [{ url: '/uploads/products/culotte-pleated-1.svg', isPrimary: true }],
      variants: [
        { size: 'S', color: 'Sage', sku: 'CLN-KL-S-SAG', stock: 14 },
        { size: 'M', color: 'Sage', sku: 'CLN-KL-M-SAG', stock: 18 },
        { size: 'L', color: 'Hitam', sku: 'CLN-KL-L-BLK', stock: 11 },
      ],
    },
    {
      name: 'Sneakers Kulit Klasik Low-Top',
      slug: 'sneakers-kulit-klasik-low-top',
      categorySlug: 'sepatu',
      description:
        'Sneakers kulit full-grain dengan sol karet ringan dan insole empuk berdaya serap tinggi.',
      basePrice: 649000,
      isFeatured: true,
      images: [{ url: '/uploads/products/sneakers-kulit-1.svg', isPrimary: true }],
      variants: [
        { size: '39', color: 'Putih Gading', sku: 'SPT-SN-39-IVR', stock: 8 },
        { size: '40', color: 'Putih Gading', sku: 'SPT-SN-40-IVR', stock: 15 },
        { size: '41', color: 'Putih Gading', sku: 'SPT-SN-41-IVR', stock: 11 },
        { size: '42', color: 'Hitam', sku: 'SPT-SN-42-BLK', stock: 4 },
      ],
    },
    {
      name: 'Loafers Suede Artisan Penny',
      slug: 'loafers-suede-artisan-penny',
      categorySlug: 'sepatu',
      description:
        'Loafers suede lembut dengan konstruksi fleksibel untuk tampilan smart-casual berkelas.',
      basePrice: 699000,
      isFeatured: false,
      images: [{ url: '/uploads/products/loafers-suede-1.svg', isPrimary: true }],
      variants: [
        { size: '40', color: 'Cokelat Tua', sku: 'SPT-LF-40-BRN', stock: 7 },
        { size: '41', color: 'Cokelat Tua', sku: 'SPT-LF-41-BRN', stock: 10 },
        { size: '42', color: 'Hitam', sku: 'SPT-LF-42-BLK', stock: 6 },
      ],
    },
    {
      name: 'Tote Bag Kulit Minimalis 14 Inch',
      slug: 'tote-bag-kulit-minimalis',
      categorySlug: 'tas',
      description:
        'Tote bag lapang dengan kompartemen laptop 14 inci, penutup magnet, dan tali bahu ergonomis.',
      basePrice: 459000,
      isFeatured: true,
      images: [{ url: '/uploads/products/tote-bag-1.svg', isPrimary: true }],
      variants: [
        { size: 'One Size', color: 'Cokelat Tua', sku: 'TAS-TT-OS-BRN', stock: 19 },
        { size: 'One Size', color: 'Hitam', sku: 'TAS-TT-OS-BLK', stock: 24 },
      ],
    },
    {
      name: 'Tas Selempang Urban Crossbody',
      slug: 'tas-selempang-urban-crossbody',
      categorySlug: 'tas',
      description:
        'Tas selempang ringkas tahan percikan air dengan kompartemen organizer harian.',
      basePrice: 329000,
      isFeatured: false,
      images: [{ url: '/uploads/products/crossbody-1.svg', isPrimary: true }],
      variants: [
        { size: 'One Size', color: 'Navy', sku: 'TAS-CB-OS-NVY', stock: 16 },
        { size: 'One Size', color: 'Hitam', sku: 'TAS-CB-OS-BLK', stock: 14 },
      ],
    },
    {
      name: 'Ikat Pinggang Kulit Full-Grain',
      slug: 'ikat-pinggang-kulit-full-grain',
      categorySlug: 'aksesoris',
      description:
        'Ikat pinggang kulit asli dengan gesper kuningan matte tahan karat.',
      basePrice: 219000,
      isFeatured: false,
      images: [{ url: '/uploads/products/ikat-pinggang-1.svg', isPrimary: true }],
      variants: [
        { size: 'M', color: 'Cokelat Tua', sku: 'AKS-BL-M-BRN', stock: 20 },
        { size: 'L', color: 'Hitam', sku: 'AKS-BL-L-BLK', stock: 18 },
      ],
    },
  ];

  const createdVariants: Record<string, { id: string; productId: string; price: number }> = {};

  for (const p of productsSeed) {
    const product = await prisma.product.create({
      data: {
        categoryId: categories[p.categorySlug],
        name: p.name,
        slug: p.slug,
        description: p.description,
        basePrice: p.basePrice,
        isFeatured: p.isFeatured,
        isActive: true,
        images: {
          create: p.images.map((img, idx) => ({
            imageUrl: img.url,
            isPrimary: img.isPrimary,
            sortOrder: idx,
          })),
        },
      },
    });

    for (const v of p.variants) {
      const variant = await prisma.productVariant.create({
        data: {
          productId: product.id,
          sizeId: sizes[v.size],
          colorId: colors[v.color],
          sku: v.sku,
          stock: v.stock,
          lowStockThreshold: 5,
          isActive: true,
        },
      });
      createdVariants[v.sku] = { id: variant.id, productId: product.id, price: p.basePrice };

      await prisma.stockHistory.create({
        data: {
          variantId: variant.id,
          changedByUserId: admin.id,
          mutationType: 'INITIAL',
          quantityChange: v.stock,
          stockBefore: 0,
          stockAfter: v.stock,
          reason: 'Stok awal katalog FashionStore',
        },
      });
    }
  }

  await prisma.promotionalBanner.createMany({
    data: [
      {
        title: 'Koleksi Minimalis 2026',
        subtitle: 'Potongan bersih dan material linen pilihan untuk gaya harian Anda.',
        imageUrl: '/uploads/products/banner-musim.svg',
        targetUrl: '/products?category=pakaian',
        isActive: true,
        sortOrder: 1,
      },
      {
        title: 'Artisan Footwear Edit',
        subtitle: 'Sneakers kulit & loafers suede dengan kenyamanan ekstra.',
        imageUrl: '/uploads/products/banner-footwear.svg',
        targetUrl: '/products?category=sepatu',
        isActive: true,
        sortOrder: 2,
      },
    ],
  });

  // Create one historical DELIVERED order + verified review so ratings & best sellers work out-of-the-box
  const v1 = createdVariants['KMJ-LN-M-IVR'];
  const v2 = createdVariants['TAS-TT-OS-BRN'];
  if (v1 && v2) {
    const subtotal = v1.price * 2 + v2.price;
    const shippingCost = 15000;
    const order = await prisma.order.create({
      data: {
        orderNumber: 'FS-20261201-0001',
        userId: customer.id,
        shippingRecipient: 'Rania Putri',
        shippingPhone: '081298765432',
        shippingAddressSnapshot: 'Jl. Kemang Raya No. 45, Jakarta Selatan, DKI Jakarta 12730',
        shippingMethod: 'REGULER',
        shippingCost,
        subtotal,
        totalAmount: subtotal + shippingCost,
        status: 'DELIVERED',
        courierName: 'JNE Reguler',
        trackingNumber: 'JNE-8812349012',
        items: {
          create: [
            {
              productId: v1.productId,
              variantId: v1.id,
              productNameSnapshot: 'Kemeja Linen Premium Relaxed',
              skuSnapshot: 'KMJ-LN-M-IVR',
              sizeSnapshot: 'M',
              colorSnapshot: 'Putih Gading',
              unitPrice: v1.price,
              quantity: 2,
              lineTotal: v1.price * 2,
            },
            {
              productId: v2.productId,
              variantId: v2.id,
              productNameSnapshot: 'Tote Bag Kulit Minimalis 14 Inch',
              skuSnapshot: 'TAS-TT-OS-BRN',
              sizeSnapshot: 'One Size',
              colorSnapshot: 'Cokelat Tua',
              unitPrice: v2.price,
              quantity: 1,
              lineTotal: v2.price,
            },
          ],
        },
        payment: {
          create: {
            gatewayProvider: 'SANDBOX_SIMULATOR',
            paymentMethod: 'VIRTUAL_ACCOUNT',
            gatewayTransactionId: 'SBX-TX-20261201-0001',
            amount: subtotal + shippingCost,
            status: 'PAID',
            paidAt: new Date(),
          },
        },
      },
      include: { items: true },
    });

    await prisma.review.create({
      data: {
        userId: customer.id,
        productId: v1.productId,
        orderItemId: order.items[0].id,
        rating: 5,
        comment: 'Bahannya sangat adem, jahitan rapi, dan ukuran M pas sekali.',
        status: 'PUBLISHED',
      },
    });
  }

  console.log('Seed completed successfully!');
}

if (require.main === module) {
  runSeed()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
