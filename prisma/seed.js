import { prisma } from "../config/prisma.js";

async function getOrCreateCategory(name) {
  const existing = await prisma.categories.findFirst({ where: { name } });
  if (existing) return existing;
  if (name === "Ноутбуки") {
    const legacy = await prisma.categories.findFirst({ where: { name: "Laptops" } });
    if (legacy) return prisma.categories.update({ where: { id: legacy.id }, data: { name } });
  }
  return prisma.categories.create({ data: { name } });
}

async function getOrCreateProduct(name, data) {
  const existing = await prisma.products.findFirst({ where: { name } });
  return existing ?? prisma.products.create({ data });
}

async function main() {
  const laptops = await getOrCreateCategory("Ноутбуки");
  const accessories = await getOrCreateCategory("Accessories");
  const memory = await getOrCreateCategory("Оперативная память");
  const graphics = await getOrCreateCategory("Видеокарты");
  const cooling = await getOrCreateCategory("Системы жидкостного охлаждения");
  const processors = await getOrCreateCategory("Процессоры");
  const motherboards = await getOrCreateCategory("Материнские платы");
  const cases = await getOrCreateCategory("Корпуса для ПК");
  const powerSupplies = await getOrCreateCategory("Блоки питания");
  const readyPcsCategory = await getOrCreateCategory("Готовые ПК");
  const laptopProducts = [
    { name: "ASUS Vivobook 15 X1504ZA (Core i5-1235U)", price: 388000, description: "Повседневный ноутбук: Core i5-1235U, 16 ГБ DDR4, SSD 512 ГБ, Intel Iris Xe, экран 15,6 дюйма Full HD.", characteristics: { model: "X1504ZA", processor: "Intel Core i5-1235U", memory: "16 GB DDR4", storage: "512 GB SSD", graphics: "Intel Iris Xe" }, stockQuantity: 5, category_id: laptops.id },
    { name: "ASUS TUF Gaming A15 FA507NUR-LP044", price: 492990, description: "Игровой ноутбук: Ryzen 7 7435HS, GeForce RTX 4050 6 ГБ, 16 ГБ DDR5, SSD 512 ГБ, экран Full HD 144 Гц.", characteristics: { model: "FA507NUR-LP044 / 90NR0JP5-M002D0", processor: "AMD Ryzen 7 7435HS", graphics: "NVIDIA GeForce RTX 4050 6 GB", memory: "16 GB DDR5", storage: "512 GB SSD", display: "15.6 inch FHD 144 Hz" }, stockQuantity: 3, category_id: laptops.id },
    { name: "Lenovo IdeaPad Slim 3 15AMN8 (82XQ01SJRK)", price: 371990, description: "Ноутбук для учёбы и повседневных задач: Ryzen 5 7520U, 8 ГБ памяти, SSD 512 ГБ, Radeon 610M, Windows 11.", characteristics: { model: "82XQ01SJRK", processor: "AMD Ryzen 5 7520U", graphics: "AMD Radeon 610M", memory: "8 GB", storage: "512 GB SSD", operatingSystem: "Windows 11" }, stockQuantity: 5, category_id: laptops.id },
    { name: "Lenovo LOQ 15IRX9 (83DV01CLRK)", price: 493990, description: "Игровой ноутбук: Core i7-13650HX, GeForce RTX 4050 6 ГБ, 16 ГБ DDR5, SSD 1 ТБ, экран Full HD.", characteristics: { model: "83DV01CLRK", processor: "Intel Core i7-13650HX", graphics: "NVIDIA GeForce RTX 4050 6 GB", memory: "16 GB DDR5", storage: "1 TB SSD", display: "15.6 inch FHD" }, stockQuantity: 3, category_id: laptops.id },
    { name: "Acer Aspire Lite AL14-47P (NX.X1MER.001)", price: 249990, description: "Компактный ноутбук для базовых задач: Ryzen 3 3200U, 8 ГБ памяти, SSD 256 ГБ, встроенная графика Radeon.", characteristics: { model: "NX.X1MER.001", processor: "AMD Ryzen 3 3200U", graphics: "Integrated AMD Radeon", memory: "8 GB", storage: "256 GB SSD", display: "14 inch" }, stockQuantity: 4, category_id: laptops.id },
    { name: "Acer Nitro V 15 ANV15-51 (RTX 4050)", price: 503890, description: "Игровой ноутбук: Core i5-13420H, GeForce RTX 4050 6 ГБ, 16 ГБ DDR5, SSD 512 ГБ, экран Full HD 144 Гц.", characteristics: { model: "ANV15-51", processor: "Intel Core i5-13420H", graphics: "NVIDIA GeForce RTX 4050 6 GB", memory: "16 GB DDR5", storage: "512 GB SSD", display: "15.6 inch FHD 144 Hz" }, stockQuantity: 3, category_id: laptops.id },
    { name: "HP 15-fc0248ci (D2GT0EA)", price: 319990, description: "Повседневный ноутбук: Ryzen 5 7520U, 8 ГБ памяти, SSD 512 ГБ, Radeon 610M, Windows 11.", characteristics: { model: "D2GT0EA", processor: "AMD Ryzen 5 7520U", graphics: "AMD Radeon 610M", memory: "8 GB", storage: "512 GB SSD", operatingSystem: "Windows 11" }, stockQuantity: 5, category_id: laptops.id },
    { name: "HP Victus 15-fb3077ci (CW2U7EA)", price: 499990, description: "Игровой ноутбук: Ryzen 7 7445H, GeForce RTX 4050 6 ГБ, 16 ГБ DDR5, SSD 512 ГБ, экран Full HD 144 Гц.", characteristics: { model: "CW2U7EA", processor: "AMD Ryzen 7 7445H", graphics: "NVIDIA GeForce RTX 4050 6 GB", memory: "16 GB DDR5", storage: "512 GB SSD", display: "15.6 inch FHD 144 Hz" }, stockQuantity: 3, category_id: laptops.id }
  ];
  const readyPcs = [
    { name: "Базовый ПК ARG Nomad — Ryzen 3 3200G", price: 179990, description: "Доступный системный блок для учёбы и офиса: Ryzen 3 3200G, Radeon Vega 8, 16 ГБ DDR4, SSD 256 ГБ, без ОС.", characteristics: { processor: "AMD Ryzen 3 3200G", graphics: "Radeon Vega 8", memory: "16 GB DDR4", storage: "256 GB SSD", operatingSystem: "Без ОС" }, stockQuantity: 3, category_id: readyPcsCategory.id },
    { name: "Домашний ПК ARG Nomad H501 — Core i3-12100", price: 239990, description: "Для дома, учёбы и повседневной работы: Core i3-12100, UHD 730, 16 ГБ DDR4, SSD 512 ГБ, без ОС.", characteristics: { processor: "Intel Core i3-12100", graphics: "Intel UHD 730", memory: "16 GB DDR4", storage: "512 GB SSD", operatingSystem: "Без ОС" }, stockQuantity: 3, category_id: readyPcsCategory.id },
    { name: "Игровой ПК ARG Nomad B310 — Core i5 / RTX 3050", price: 482990, description: "Начальный игровой уровень: Core i5-12400F, GeForce RTX 3050 6 ГБ, 16 ГБ DDR4, SSD 1 ТБ, без ОС.", characteristics: { processor: "Intel Core i5-12400F", graphics: "NVIDIA GeForce RTX 3050 6 GB", memory: "16 GB DDR4", storage: "1 TB SSD", operatingSystem: "Без ОС" }, stockQuantity: 2, category_id: readyPcsCategory.id },
    { name: "Игровой ПК TechnoGaming — Core i5 / RTX 4060", price: 543990, description: "Сборка для современных игр: Core i5-13400, GeForce RTX 4060 8 ГБ, 16 ГБ DDR5, SSD 1 ТБ, без ОС.", characteristics: { processor: "Intel Core i5-13400", graphics: "NVIDIA GeForce RTX 4060 8 GB", memory: "16 GB DDR5", storage: "1 TB SSD", operatingSystem: "Без ОС" }, stockQuantity: 2, category_id: readyPcsCategory.id },
    { name: "Мощный ПК TechnoGaming — Ryzen 7 / RTX 5070", price: 995990, description: "Для игр в высоком разрешении и тяжёлых задач: Ryzen 7 7700, GeForce RTX 5070 12 ГБ, 32 ГБ DDR5, SSD 1 ТБ, Windows 11.", characteristics: { processor: "AMD Ryzen 7 7700", graphics: "NVIDIA GeForce RTX 5070 12 GB", memory: "32 GB DDR5", storage: "1 TB SSD", operatingSystem: "Windows 11" }, stockQuantity: 1, category_id: readyPcsCategory.id },
    { name: "Топовый ПК TechnoGaming — Ryzen 7 7800X3D / RTX 5070", price: 1089990, description: "Высокопроизводительная игровая сборка: Ryzen 7 7800X3D, GeForce RTX 5070 12 ГБ, 32 ГБ DDR5, SSD 1 ТБ, Windows 11.", characteristics: { processor: "AMD Ryzen 7 7800X3D", graphics: "NVIDIA GeForce RTX 5070 12 GB", memory: "32 GB DDR5", storage: "1 TB SSD", operatingSystem: "Windows 11" }, stockQuantity: 1, category_id: readyPcsCategory.id }
  ];
  const oldDemoLaptop = await prisma.products.findFirst({ where: { name: "Laptop Pro" } });
  if (oldDemoLaptop) {
    await prisma.products.update({ where: { id: oldDemoLaptop.id }, data: laptopProducts[0] });
  }

  const mouseProducts = [
    { name: "Logitech G102 LIGHTSYNC", price: 13990, description: "Проводная игровая мышь с RGB-подсветкой LIGHTSYNC и оптическим сенсором до 8000 DPI.", characteristics: { brand: "Logitech", connection: "USB, проводная", sensor: "оптический", dpi: 8000, buttons: 6, lighting: "RGB LIGHTSYNC" }, stockQuantity: 12, category_id: accessories.id },
    { name: "Logitech G305 LIGHTSPEED", price: 27990, description: "Беспроводная игровая мышь с технологией LIGHTSPEED, сенсором HERO до 12000 DPI и питанием от AA.", characteristics: { brand: "Logitech", connection: "LIGHTSPEED 2.4 GHz, беспроводная", sensor: "HERO", dpi: 12000, buttons: 6, battery: "1 × AA" }, stockQuantity: 7, category_id: accessories.id },
    { name: "Logitech G502 HERO", price: 47990, description: "Проводная игровая мышь с сенсором HERO до 25600 DPI, 11 кнопками и регулируемыми грузиками.", characteristics: { brand: "Logitech", connection: "USB, проводная", sensor: "HERO", dpi: 25600, buttons: 11, lighting: "RGB" }, stockQuantity: 6, category_id: accessories.id },
    { name: "Razer DeathAdder Essential (2021)", price: 12690, description: "Эргономичная проводная игровая мышь с оптическим сенсором до 6400 DPI и пятью программируемыми кнопками.", characteristics: { brand: "Razer", connection: "USB, проводная", sensor: "оптический", dpi: 6400, buttons: 5 }, stockQuantity: 8, category_id: accessories.id },
    { name: "SteelSeries Rival 3", price: 16990, description: "Проводная игровая мышь с сенсором TrueMove Core до 8500 DPI и RGB-подсветкой.", characteristics: { brand: "SteelSeries", connection: "USB, проводная", sensor: "TrueMove Core", dpi: 8500, buttons: 6, lighting: "RGB" }, stockQuantity: 5, category_id: accessories.id }
  ];

  const products = [
    ...laptopProducts,
    ...readyPcs,
    ...mouseProducts,
    { name: "Kingston Fury Beast 16 GB DDR5", price: 45000, description: "Оперативная память для игрового и рабочего ПК.", characteristics: { capacity: "16 GB", type: "DDR5", frequency: "6000 MHz" }, stockQuantity: 12, category_id: memory.id },
    { name: "Corsair Vengeance 32 GB DDR5", price: 78000, description: "Комплект оперативной памяти 2 × 16 GB.", characteristics: { capacity: "32 GB", type: "DDR5", frequency: "6000 MHz" }, stockQuantity: 8, category_id: memory.id },
    { name: "Kingston Fury Beast 32 GB DDR5-6000", price: 279990, description: "Комплект 2 × 16 ГБ DDR5 для современных игровых и рабочих систем.", characteristics: { capacity: "32 GB", type: "DDR5", frequency: "6000 MHz", kit: "2 × 16 GB" }, stockQuantity: 6, category_id: memory.id },
    { name: "Kingston Fury Beast RGB 32 GB DDR5-6000", price: 319990, description: "Комплект памяти DDR5 с подсветкой ARGB.", characteristics: { capacity: "32 GB", type: "DDR5", frequency: "6000 MHz", lighting: "RGB", kit: "2 × 16 GB" }, stockQuantity: 5, category_id: memory.id },
    { name: "Kingston Fury Renegade 32 GB DDR5-7200", price: 299990, description: "Высокоскоростной комплект DDR5 для производительных систем.", characteristics: { capacity: "32 GB", type: "DDR5", frequency: "7200 MHz", kit: "2 × 16 GB" }, stockQuantity: 4, category_id: memory.id },
    { name: "MSI GeForce RTX 4060 Ventus 2X", price: 230000, description: "Видеокарта для игр в разрешении Full HD.", characteristics: { memory: "8 GB GDDR6", interface: "PCIe 4.0" }, stockQuantity: 5, category_id: graphics.id },
    { name: "Gigabyte GeForce RTX 4070 SUPER", price: 420000, description: "Производительная видеокарта для игр и графики.", characteristics: { memory: "12 GB GDDR6X", interface: "PCIe 4.0" }, stockQuantity: 3, category_id: graphics.id },
    { name: "ASUS Dual GeForce RTX 4070 OC 12 GB", price: 399990, description: "Видеокарта с 12 ГБ видеопамяти для игр в высоком разрешении.", characteristics: { memory: "12 GB GDDR6X", interface: "PCIe 4.0", cooling: "2 fans" }, stockQuantity: 2, category_id: graphics.id },
    { name: "MSI GeForce RTX 5060 8G Ventus 2X OC", price: 299990, description: "Компактная видеокарта актуального поколения для игровых ПК.", characteristics: { memory: "8 GB GDDR7", interface: "PCIe 5.0", cooling: "2 fans" }, stockQuantity: 3, category_id: graphics.id },
    { name: "Sapphire Pulse Radeon RX 7800 XT 16 GB", price: 499990, description: "Видеокарта AMD с 16 ГБ видеопамяти для игр в 1440p.", characteristics: { memory: "16 GB GDDR6", interface: "PCIe 4.0", cooling: "2 fans" }, stockQuantity: 2, category_id: graphics.id },
    { name: "DeepCool LE520", price: 43000, description: "Система жидкостного охлаждения с радиатором 240 mm.", characteristics: { radiator: "240 mm", fans: 2, lighting: "ARGB" }, stockQuantity: 7, category_id: cooling.id },
    { name: "ARCTIC Liquid Freezer III 360", price: 90000, description: "СЖО с радиатором 360 mm для мощных процессоров.", characteristics: { radiator: "360 mm", fans: 3, lighting: "нет" }, stockQuantity: 4, category_id: cooling.id },
    { name: "DeepCool LE720 360 mm", price: 59990, description: "Система жидкостного охлаждения с 360-мм радиатором и ARGB-подсветкой.", characteristics: { radiator: "360 mm", fans: 3, lighting: "ARGB" }, stockQuantity: 4, category_id: cooling.id },
    { name: "MSI MAG CoreLiquid 240R V2", price: 49990, description: "СЖО с радиатором 240 мм для игровых и рабочих сборок.", characteristics: { radiator: "240 mm", fans: 2, lighting: "ARGB" }, stockQuantity: 5, category_id: cooling.id },
    { name: "Cooler Master MasterLiquid 360L Core ARGB", price: 64990, description: "СЖО с 360-мм радиатором для эффективного охлаждения процессора.", characteristics: { radiator: "360 mm", fans: 3, lighting: "ARGB" }, stockQuantity: 3, category_id: cooling.id },
    { name: "AMD Ryzen 5 7600", price: 115000, description: "Шестиядерный процессор для платформы AM5.", characteristics: { cores: 6, threads: 12, socket: "AM5" }, stockQuantity: 10, category_id: processors.id },
    { name: "AMD Ryzen 7 7800X3D", price: 240000, description: "Восьмиядерный процессор с 3D V-Cache для игр.", characteristics: { cores: 8, threads: 16, socket: "AM5" }, stockQuantity: 4, category_id: processors.id },
    { name: "AMD Ryzen 5 5600", price: 64990, description: "Шестиядерный процессор для платформы AM4, подходит для игровых и домашних ПК.", characteristics: { cores: 6, threads: 12, socket: "AM4", baseClock: "3.5 GHz" }, stockQuantity: 8, category_id: processors.id },
    { name: "Intel Core i5-14400F", price: 119990, description: "Десятиъядерный процессор Intel для настольных ПК (6 производительных и 4 эффективных ядра).", characteristics: { cores: 10, threads: 16, socket: "LGA1700", graphics: "нет" }, stockQuantity: 6, category_id: processors.id },
    { name: "AMD Ryzen 7 7700", price: 169990, description: "Восьмиядерный процессор AM5 для игр, стриминга и многозадачной работы.", characteristics: { cores: 8, threads: 16, socket: "AM5", baseClock: "3.8 GHz" }, stockQuantity: 4, category_id: processors.id },
    { name: "MSI PRO B650M-A WIFI", price: 93000, description: "Материнская плата формата micro-ATX для AMD AM5.", characteristics: { socket: "AM5", chipset: "B650", memory: "DDR5", formFactor: "micro-ATX" }, stockQuantity: 6, category_id: motherboards.id },
    { name: "ASUS TUF GAMING B650-PLUS WIFI", price: 155000, description: "Материнская плата ATX с Wi-Fi для AMD AM5.", characteristics: { socket: "AM5", chipset: "B650", memory: "DDR5", formFactor: "ATX" }, stockQuantity: 4, category_id: motherboards.id },
    { name: "MSI B550M PRO-VDH WIFI", price: 50990, description: "Материнская плата micro-ATX для процессоров AMD Ryzen на AM4.", characteristics: { socket: "AM4", chipset: "B550", memory: "DDR4", formFactor: "micro-ATX", wifi: true }, stockQuantity: 5, category_id: motherboards.id },
    { name: "ASUS Prime B650M-A WIFI II", price: 71990, description: "Материнская плата AM5 с Wi-Fi для современных систем Ryzen.", characteristics: { socket: "AM5", chipset: "B650", memory: "DDR5", formFactor: "micro-ATX", wifi: true }, stockQuantity: 4, category_id: motherboards.id },
    { name: "MSI PRO B650-S WIFI", price: 71990, description: "Плата ATX для AM5 с DDR5 и беспроводной сетью Wi-Fi.", characteristics: { socket: "AM5", chipset: "B650", memory: "DDR5", formFactor: "ATX", wifi: true }, stockQuantity: 4, category_id: motherboards.id },
    { name: "DeepCool CC560 V2", price: 38000, description: "Корпус Mid Tower с хорошей вентиляцией и четырьмя вентиляторами.", characteristics: { formFactor: "Mid Tower", motherboard: "ATX, micro-ATX, Mini-ITX", fans: 4, color: "black" }, stockQuantity: 8, category_id: cases.id },
    { name: "Lian Li LANCOOL 216", price: 72000, description: "Просторный корпус Mid Tower с эффективным охлаждением.", characteristics: { formFactor: "Mid Tower", motherboard: "E-ATX, ATX, micro-ATX, Mini-ITX", fans: 2, color: "black" }, stockQuantity: 5, category_id: cases.id },
    { name: "NZXT H5 Flow", price: 49990, description: "Корпус Mid Tower с сетчатой передней панелью для хорошего воздушного потока.", characteristics: { formFactor: "Mid Tower", motherboard: "ATX, micro-ATX, Mini-ITX", fans: 2, color: "black" }, stockQuantity: 3, category_id: cases.id },
    { name: "MSI MAG Forge M100R", price: 25590, description: "Компактный корпус micro-ATX с ARGB-вентиляторами.", characteristics: { formFactor: "Mini Tower", motherboard: "micro-ATX, Mini-ITX", fans: 4, color: "black" }, stockQuantity: 5, category_id: cases.id },
    { name: "DeepCool CH370", price: 34990, description: "Компактный корпус micro-ATX с хорошей вентиляцией.", characteristics: { formFactor: "Mini Tower", motherboard: "micro-ATX, Mini-ITX", fans: 1, color: "black" }, stockQuantity: 4, category_id: cases.id },
    { name: "MSI MAG A650BN", price: 24990, description: "Блок питания 650 Вт с сертификатом 80 PLUS Bronze для игровых систем среднего уровня.", characteristics: { power: "650 W", efficiency: "80 PLUS Bronze", modular: false }, stockQuantity: 8, category_id: powerSupplies.id },
    { name: "MSI MAG A850GN PCIe5", price: 52590, description: "Блок питания 850 Вт с поддержкой PCIe 5 для производительной видеокарты.", characteristics: { power: "850 W", efficiency: "80 PLUS Gold", modular: true, standard: "ATX 3.0 / PCIe 5" }, stockQuantity: 4, category_id: powerSupplies.id },
    { name: "Lian Li SP750 Gold SFX", price: 63990, description: "Компактный модульный блок питания 750 Вт для сборок малого формата.", characteristics: { power: "750 W", efficiency: "80 PLUS Gold", modular: true, formFactor: "SFX" }, stockQuantity: 3, category_id: powerSupplies.id }
  ];
  const oldDemoMouse = await prisma.products.findFirst({ where: { name: "Wireless Mouse" } });
  if (oldDemoMouse) {
    const existingReplacement = await prisma.products.findFirst({ where: { name: mouseProducts[0].name } });
    if (!existingReplacement) {
      await prisma.products.update({ where: { id: oldDemoMouse.id }, data: mouseProducts[0] });
    }
  }
  for (const product of products) {
    await getOrCreateProduct(product.name, product);
  }
  console.log("Demo categories and products are ready");
}

main()
  .catch((error) => { console.error("Seed failed", error); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
