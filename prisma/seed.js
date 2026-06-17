// Seed-данные для маркетплейса Neon Market
// Запуск: npm run db:seed
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

function slugify(s) {
  const map = { 'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'e','ж':'zh','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'c','ч':'ch','ш':'sh','щ':'sch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya' };
  return s.toLowerCase().split('').map(ch => map[ch] ?? ch).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function main() {
  console.log('🌱 Начинаю сидирование...');

  // ─── Категории ───
  const categories = [
    { name: 'Графика', slug: 'graphics', icon: '🎨' },
    { name: '3D печать', slug: '3d-printing', icon: '🧊' },
    { name: 'Электронные книги', slug: 'ebooks', icon: '📚' },
    { name: 'Для бизнеса', slug: 'business', icon: '💼' },
    { name: 'Праздники', slug: 'holidays', icon: '🎉' },
    { name: 'Творчество', slug: 'creativity', icon: '✨' },
    { name: 'Разное', slug: 'other', icon: '📦' },
  ];
  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
  }
  const catMap = Object.fromEntries(
    (await prisma.category.findMany()).map(c => [c.slug, c.id])
  );
  console.log(`✓ Категории: ${categories.length}`);

  // ─── Пользователи ───
  const adminPass = await bcrypt.hash('admin123', 10);
  const managerPass = await bcrypt.hash('manager123', 10);
  const userPass = await bcrypt.hash('user123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@market.local' },
    update: {},
    create: { email: 'admin@market.local', password: adminPass, name: 'Администратор', role: 'ADMIN', balance: 1000000 },
  });

  // Менеджеры со своими магазинами
  const manager1 = await prisma.user.upsert({
    where: { email: 'manager@market.local' },
    update: {},
    create: { email: 'manager@market.local', password: managerPass, name: 'Менеджер PixelForge', role: 'MANAGER', balance: 0 },
  });
  const manager2 = await prisma.user.upsert({
    where: { email: 'manager2@market.local' },
    update: {},
    create: { email: 'manager2@market.local', password: managerPass, name: 'Менеджер ByteWorks', role: 'MANAGER', balance: 0 },
  });

  const shop1 = await prisma.shop.upsert({
    where: { slug: 'pixelforge' },
    update: {},
    create: {
      name: 'PixelForge Studio',
      slug: 'pixelforge',
      description: 'Профессиональная графика, иконки и UI-киты для разработчиков и дизайнеров.',
      managerId: manager1.id,
    },
  });
  const shop2 = await prisma.shop.upsert({
    where: { slug: 'byteworks' },
    update: {},
    create: {
      name: 'ByteWorks 3D',
      slug: 'byteworks',
      description: 'Готовые модели для 3D-печати: миниатюры, сувениры, функциональные детали.',
      managerId: manager2.id,
    },
  });
  console.log('✓ Пользователи и магазины созданы');

  const demoUser = await prisma.user.upsert({
    where: { email: 'user@market.local' },
    update: {},
    create: { email: 'user@market.local', password: userPass, name: 'Демо Пользователь', role: 'USER', balance: 50000 },
  });

  // ─── Товары ───
  const products = [
    // PixelForge — графика
    { title: 'Неоновый UI-кит «Cyberdash»', slug: 'cyberdash-ui-kit', cat: 'graphics', shop: shop1.id, price: 149000, desc: 'Полный набор из 120+ компонентов интерфейса в неоновом стиле. Figma + экспорт в PNG/SVG. Идеально для дашбордов и SaaS.' },
    { title: 'Набор градиентных иконок «Aurora» (240 шт.)', slug: 'aurora-icons', cat: 'graphics', shop: shop1.id, price: 79000, desc: '240 минималистичных иконок с переливающимися градиентами. Форматы: SVG, PNG @2x, Figma-компоненты.' },
    { title: 'Шаблон лендинга «Nebula» (Next.js)', slug: 'nebula-landing', cat: 'graphics', shop: shop1.id, price: 199000, desc: 'Готовый адаптивный шаблон лендинга на Next.js + Tailwind. Тёмная тема, анимации, 8 секций.' },
    { title: 'Пак фоновых текстур «Synthwave»', slug: 'synthwave-textures', cat: 'graphics', shop: shop1.id, price: 39000, desc: '30 бесшовных текстур в стиле synthwave/retrowave. Разрешение 4K, форматы JPG + PNG.' },
    { title: 'Шрифтовая пара «Quantum Display»', slug: 'quantum-fonts', cat: 'graphics', shop: shop1.id, price: 59000, desc: 'Современный display-шрифт + читабельный текстовый. Лицензия для коммерческого использования.' },
    { title: 'Книга «Дизайн-системы на практике» (PDF)', slug: 'design-systems-book', cat: 'ebooks', shop: shop1.id, price: 69000, desc: '280 страниц о построении масштабируемых дизайн-систем. Примеры из реальных продуктов, чек-листы.' },

    // ByteWorks — 3D и другое
    { title: '3D-модель дракона для печати (STL)', slug: 'dragon-3d', cat: '3d-printing', shop: shop2.id, price: 129000, desc: 'Детализированная модель дракона (190 мм). Оптимизирована под FDM-печать без поддержек. STL + 3MF.' },
    { title: 'Набор миниатюр «Фэнтези-герои» (12 шт.)', slug: 'fantasy-heroes-3d', cat: '3d-printing', shop: shop2.id, price: 99000, desc: '12 готовых миниатюр для настольных игр. Высокая детализация, проверены на печати.' },
    { title: 'Органайзер для стола «HexCore» (STL)', slug: 'hexcore-organizer', cat: '3d-printing', shop: shop2.id, price: 49000, desc: 'Модульный органайзер с сотами. Печатается без поддержек, собирается как конструктор.' },
    { title: 'Шаблон бизнес-плана (DOCX + XLSX)', slug: 'business-plan-template', cat: 'business', shop: shop2.id, price: 89000, desc: 'Готовая структура бизнес-плана с финансовой моделью в Excel. Примеры заполнения и инструкции.' },
    { title: 'Набор праздничных открыток «Aurora Holiday»', slug: 'holiday-cards', cat: 'holidays', shop: shop2.id, price: 29000, desc: '25 редактируемых открыток (PSD + SVG) под Новый год и дни рождения. Шрифты в комплекте.' },
    { title: 'Гайд «Старт в 3D-печати» (PDF + видео)', slug: '3d-printing-guide', cat: 'creativity', shop: shop2.id, price: 59000, desc: 'Пошаговый гайд по выбору принтера, настройке слайсера и первым печатям. 40 минут видео.' },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        title: p.title,
        slug: p.slug,
        description: p.desc,
        price: p.price,
        categoryId: catMap[p.cat],
        shopId: p.shop,
        fileUrl: '/uploads/products/sample.zip',
        fileName: 'archive',
        fileSize: 1024 * 1024 * 24,
        fileExt: 'zip',
        previewImage: null, // сгенерируется плейсхолдером
      },
    });
  }
  console.log(`✓ Товары: ${products.length}`);

  // ─── Демо-оценки и заказ ───
  const allProducts = await prisma.product.findMany();
  // Несколько случайных рейтингов
  const ratingData = [
    { i: 0, score: 5 }, { i: 0, score: 4 }, { i: 0, score: 5 },
    { i: 1, score: 5 }, { i: 1, score: 5 },
    { i: 6, score: 4 }, { i: 6, score: 5 }, { i: 6, score: 5 }, { i: 6, score: 4 },
    { i: 7, score: 5 }, { i: 7, score: 4 },
    { i: 3, score: 4 }, { i: 3, score: 3 },
    { i: 9, score: 5 },
  ];
  for (const r of ratingData) {
    const prod = allProducts[r.i];
    if (!prod) continue;
    const fakeUser = `seed-rater-${r.i}-${r.score}@local`;
    const u = await prisma.user.upsert({
      where: { email: fakeUser },
      update: {},
      create: { email: fakeUser, password: userPass, name: 'Оценка', role: 'USER', balance: 0 },
    });
    await prisma.rating.upsert({
      where: { userId_productId: { userId: u.id, productId: prod.id } },
      update: { score: r.score },
      create: { userId: u.id, productId: prod.id, score: r.score },
    });
  }

  // Один демо-заказ для демо-пользователя
  const first = allProducts[0];
  const second = allProducts[1];
  if (first && second) {
    const existing = await prisma.order.findFirst({ where: { userId: demoUser.id } });
    if (!existing) {
      await prisma.order.create({
        data: {
          userId: demoUser.id,
          total: first.price + second.price,
          items: {
            create: [
              { productId: first.id, price: first.price, title: first.title },
              { productId: second.id, price: second.price, title: second.title },
            ],
          },
        },
      });
    }
  }
  console.log('✓ Демо-оценки и заказ');

  console.log('\n✅ Сидирование завершено!\n');
  console.log('Аккаунты для входа:');
  console.log('  👑 Админ:      admin@market.local   / admin123');
  console.log('  🔧 Менеджер:   manager@market.local / manager123');
  console.log('  🔧 Менеджер 2: manager2@market.local / manager123');
  console.log('  👤 Пользователь: user@market.local  / user123 (баланс 500 ₽)');
}

main()
  .catch((e) => {
    console.error('❌ Ошибка сидирования:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
