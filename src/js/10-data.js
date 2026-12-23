  // ==================== ROYAL 9-SHOP EMPIRE THEMES ====================
  const SHOPS = {
    coffee: {
      id: 'coffee', name: 'Coffee King', badge: 'SHOP 1', badgeClass: '', icon: '☕', priceScale: 1.0,
      primaryEmoji: '☕', secondaryEmoji: '🥐', specialtyEmoji: '🧋',
      primaryName: 'Espresso', secondaryName: 'Croissant', specialtyName: 'Cold Brew',
      vehicleName: 'Car', vehicleEmoji: '🚗',
      wallColor: '#f6ebd7', wallTrim: '#265c3b', floorA: '#dbb07e', floorB: '#ca9a66',
      patioA: '#cbb590', patioB: '#b9a27b', vipA: '#6b2737', vipB: '#541e2b',
      roadColor: '#45484f', counterColor: '#734521', counterTop: '#fff4e0',
      accent: '#2c7a4b', gold: '#f2b73a', umbrellaA: '#2c7a4b', umbrellaB: '#fffaf0',
      apronColor: '#2c7a4b', skyColor: '#cde4f2', ambientHex: 0xfff5e4, groundBounceHex: 0xa67c52,
      prices: { primary: 3, secondary: 5, specialty: 7 },
      itemColors: { primary: 0xffffff, secondary: 0xe6a145, specialty: 0x8fd6e8 },
      itemHex: { primary: '#ffffff', secondary: '#e6a145', specialty: '#8fd6e8' }
    },
    icecream: {
      id: 'icecream', name: 'Ice-Cream Queen', badge: 'SHOP 2', badgeClass: 'pink', icon: '🍦', priceScale: 1.45,
      primaryEmoji: '🍦', secondaryEmoji: '🧇', specialtyEmoji: '🍨',
      primaryName: 'Soft-Serve', secondaryName: 'Waffle Cone', specialtyName: 'Sundae',
      vehicleName: 'Ice-Cream Truck', vehicleEmoji: '🚐',
      wallColor: '#fff0f5', wallTrim: '#d95d84', floorA: '#f7d9e3', floorB: '#d9f2ea',
      patioA: '#9be0d0', patioB: '#85ccbc', vipA: '#b565a7', vipB: '#934b87',
      roadColor: '#505561', counterColor: '#d95d84', counterTop: '#fffaf5',
      accent: '#d95d84', gold: '#ffd166', umbrellaA: '#e86f99', umbrellaB: '#fffaf5',
      apronColor: '#e86f99', skyColor: '#ffe7f0', ambientHex: 0xfff0f5, groundBounceHex: 0x87cbb9,
      prices: { primary: 5, secondary: 8, specialty: 12 },
      itemColors: { primary: 0xffb3c6, secondary: 0xf4c07a, specialty: 0xbde0fe },
      itemHex: { primary: '#ffb3c6', secondary: '#f4c07a', specialty: '#bde0fe' }
    },
    pizza: {
      id: 'pizza', name: 'Pizza Prince', badge: 'SHOP 3', badgeClass: 'red', icon: '🍕', priceScale: 2.0,
      primaryEmoji: '🍕', secondaryEmoji: '🥖', specialtyEmoji: '🥟',
      primaryName: 'Pepperoni', secondaryName: 'Garlic Knots', specialtyName: 'Calzone',
      vehicleName: 'Delivery Scooter', vehicleEmoji: '🛵',
      wallColor: '#edd0b7', wallTrim: '#b33827', floorA: '#fff5e6', floorB: '#d9483b',
      patioA: '#d2b48c', patioB: '#bf9f76', vipA: '#7a251c', vipB: '#5c1a13',
      roadColor: '#4a4745', counterColor: '#8c3226', counterTop: '#fff3e6',
      accent: '#2e7d32', gold: '#f2b73a', umbrellaA: '#c93d2d', umbrellaB: '#fffaf0',
      apronColor: '#c93d2d', skyColor: '#f7e4d0', ambientHex: 0xffe8d2, groundBounceHex: 0x995838,
      prices: { primary: 8, secondary: 13, specialty: 19 },
      itemColors: { primary: 0xf4a261, secondary: 0xe9c46a, specialty: 0xd68a4d },
      itemHex: { primary: '#f4a261', secondary: '#e9c46a', specialty: '#d68a4d' }
    },
    burger: {
      id: 'burger', name: 'Burger Baron', badge: 'SHOP 4', badgeClass: 'red', icon: '🍔', priceScale: 2.6,
      primaryEmoji: '🍔', secondaryEmoji: '🍟', specialtyEmoji: '🥤',
      primaryName: 'Cheeseburger', secondaryName: 'Crispy Fries', specialtyName: 'Milkshake',
      vehicleName: 'Burger Cruiser', vehicleEmoji: '🚙',
      wallColor: '#f5e1cc', wallTrim: '#a83226', floorA: '#e8d0b5', floorB: '#cf986b',
      patioA: '#c9a682', patioB: '#b5916d', vipA: '#6b2626', vipB: '#4f1a1a',
      roadColor: '#3f4247', counterColor: '#8c2d23', counterTop: '#fff5e6',
      accent: '#d97706', gold: '#fbbf24', umbrellaA: '#b91c1c', umbrellaB: '#fef3c7',
      apronColor: '#b91c1c', skyColor: '#fdebd0', ambientHex: 0xfff0d4, groundBounceHex: 0x8f5d38,
      prices: { primary: 11, secondary: 17, specialty: 25 },
      itemColors: { primary: 0xd97706, secondary: 0xfbbf24, specialty: 0xf9a8d4 },
      itemHex: { primary: '#d97706', secondary: '#fbbf24', specialty: '#f9a8d4' }
    },
    bakery: {
      id: 'bakery', name: 'Bakery Duchess', badge: 'SHOP 5', badgeClass: 'pink', icon: '🥐', priceScale: 3.3,
      primaryEmoji: '🥐', secondaryEmoji: '🎂', specialtyEmoji: '🧁',
      primaryName: 'Artisan Croissant', secondaryName: 'Tiered Cake', specialtyName: 'Macaron Box',
      vehicleName: 'Pastry Van', vehicleEmoji: '🚐',
      wallColor: '#fff7ee', wallTrim: '#c97b84', floorA: '#f5e4d7', floorB: '#e6cfc0',
      patioA: '#d9d2c5', patioB: '#c4bcb0', vipA: '#945264', vipB: '#733b4b',
      roadColor: '#524e54', counterColor: '#b86b77', counterTop: '#fffaf7',
      accent: '#c97b84', gold: '#f4c95d', umbrellaA: '#c97b84', umbrellaB: '#fffaf7',
      apronColor: '#b86b77', skyColor: '#fce8ec', ambientHex: 0xfff5f0, groundBounceHex: 0xc29e8d,
      prices: { primary: 15, secondary: 23, specialty: 34 },
      itemColors: { primary: 0xe6a145, secondary: 0xfbcfe8, specialty: 0xf9a8d4 },
      itemHex: { primary: '#e6a145', secondary: '#fbcfe8', specialty: '#f9a8d4' }
    },
    sushi: {
      id: 'sushi', name: 'Sushi Sovereign', badge: 'SHOP 6', badgeClass: '', icon: '🍣', priceScale: 4.2,
      primaryEmoji: '🍣', secondaryEmoji: '🍱', specialtyEmoji: '🍵',
      primaryName: 'Salmon Nigiri', secondaryName: 'Bento Box', specialtyName: 'Matcha Roll',
      vehicleName: 'Zen Courier', vehicleEmoji: '🛵',
      wallColor: '#f0ece1', wallTrim: '#2d4a3e', floorA: '#d9ccb2', floorB: '#c4b495',
      patioA: '#aeb5a4', patioB: '#9aa190', vipA: '#263832', vipB: '#1a2824',
      roadColor: '#43464b', counterColor: '#4a3525', counterTop: '#faf5eb',
      accent: '#3d6e55', gold: '#d4af37', umbrellaA: '#2d4a3e', umbrellaB: '#f5efe1',
      apronColor: '#2d4a3e', skyColor: '#dce8e2', ambientHex: 0xf4f7f2, groundBounceHex: 0x7d8c78,
      prices: { primary: 20, secondary: 31, specialty: 46 },
      itemColors: { primary: 0xf97316, secondary: 0x374151, specialty: 0x86efac },
      itemHex: { primary: '#f97316', secondary: '#374151', specialty: '#86efac' }
    },
    ramen: {
      id: 'ramen', name: 'Ramen Regent', badge: 'SHOP 7', badgeClass: 'red', icon: '🍜', priceScale: 5.3,
      primaryEmoji: '🍜', secondaryEmoji: '🥟', specialtyEmoji: '🌶️',
      primaryName: 'Tonkotsu Bowl', secondaryName: 'Gyoza Plate', specialtyName: 'Spicy Miso',
      vehicleName: 'Noodle Express', vehicleEmoji: '🚲',
      wallColor: '#ede0cf', wallTrim: '#8b261d', floorA: '#c9a679', floorB: '#b08b5c',
      patioA: '#9e9589', patioB: '#8a8075', vipA: '#5c1f1a', vipB: '#401410',
      roadColor: '#3d3c40', counterColor: '#5c2d1f', counterTop: '#f7ece0',
      accent: '#b91c1c', gold: '#eab308', umbrellaA: '#8b261d', umbrellaB: '#fef3c7',
      apronColor: '#8b261d', skyColor: '#f2e0d4', ambientHex: 0xffe8d6, groundBounceHex: 0x825e42,
      prices: { primary: 27, secondary: 42, specialty: 62 },
      itemColors: { primary: 0xf59e0b, secondary: 0xfde68a, specialty: 0xef4444 },
      itemHex: { primary: '#f59e0b', secondary: '#fde68a', specialty: '#ef4444' }
    },
    taco: {
      id: 'taco', name: 'Taco Titan', badge: 'SHOP 8', badgeClass: '', icon: '🌮', priceScale: 6.6,
      primaryEmoji: '🌮', secondaryEmoji: '🧀', specialtyEmoji: '🥖',
      primaryName: 'Street Taco', secondaryName: 'Loaded Nachos', specialtyName: 'Churros',
      vehicleName: 'Fiesta Truck', vehicleEmoji: '🚚',
      wallColor: '#fcebd2', wallTrim: '#0f766e', floorA: '#e0a96d', floorB: '#c98e52',
      patioA: '#d4b483', patioB: '#bf9d6b', vipA: '#7c2d12', vipB: '#591e0b',
      roadColor: '#484a4f', counterColor: '#0f766e', counterTop: '#fff7e6',
      accent: '#ea580c', gold: '#facc15', umbrellaA: '#ea580c', umbrellaB: '#fef9c3',
      apronColor: '#0f766e', skyColor: '#ffedd5', ambientHex: 0xfff3db, groundBounceHex: 0xa67346,
      prices: { primary: 36, secondary: 56, specialty: 82 },
      itemColors: { primary: 0xfacc15, secondary: 0xf97316, specialty: 0xb45309 },
      itemHex: { primary: '#facc15', secondary: '#f97316', specialty: '#b45309' }
    },
    smoothie: {
      id: 'smoothie', name: 'Smoothie Sultan', badge: 'SHOP 9', badgeClass: 'pink', icon: '🥤', priceScale: 8.2,
      primaryEmoji: '🥤', secondaryEmoji: '🫐', specialtyEmoji: '💪',
      primaryName: 'Berry Blend', secondaryName: 'Acai Bowl', specialtyName: 'Protein Shake',
      vehicleName: 'Juice Buggy', vehicleEmoji: '🛺',
      wallColor: '#f3e8ff', wallTrim: '#7e22ce', floorA: '#e9d5ff', floorB: '#bae6fd',
      patioA: '#99f6e4', patioB: '#7dd3fc', vipA: '#581c87', vipB: '#3b0764',
      roadColor: '#4c4f59', counterColor: '#7e22ce', counterTop: '#faf5ff',
      accent: '#0d9488', gold: '#facc15', umbrellaA: '#7e22ce', umbrellaB: '#fef08a',
      apronColor: '#0d9488', skyColor: '#e0f2fe', ambientHex: 0xf5f0ff, groundBounceHex: 0x7ab8b0,
      prices: { primary: 48, secondary: 74, specialty: 108 },
      itemColors: { primary: 0xc084fc, secondary: 0x6366f1, specialty: 0x2dd4bf },
      itemHex: { primary: '#c084fc', secondary: '#6366f1', specialty: '#2dd4bf' }
    }
  };
  const SHOP_ORDER = ['coffee', 'icecream', 'pizza', 'burger', 'bakery', 'sushi', 'ramen', 'taco', 'smoothie'];

  // ==================== 5-WING FLOORPLAN WITH 30 PHYSICAL FLOOR PADS ====================
  const DT_WALL_X = 11.4;
  const DT_WIN_CENTER_Z = -3.0;
  const DT_LANE_X = 15.4;
  const REG1_CASH_MAT = { x: 5.85, z: -1.5 };
  const REG2_CASH_MAT = { x: -5.45, z: -1.5 };
  const DT_CASH_MAT = { x: 7.75, z: -3.0 };

  const PAD_DEFS = [
    // CORE HALL (LVL 1) — 7 pads (Extra-wide 23×18 hall!)
    { id: 'machine2', label: 'Machine #2', icon: '⚡', x: -3.2, z: -6.4, w: 1.9, d: 1.55, reqLvl: 1, basePrice: 60, kind: 'station' },
    { id: 'machine3', label: 'Machine #3', icon: '🔥', x: 1.0, z: -6.4, w: 1.9, d: 1.55, reqLvl: 1, reqPad: 'machine2', basePrice: 120, kind: 'station' },
    { id: 'reg2', label: 'Register #2', icon: '🧾', x: -2.8, z: -1.5, w: 2.35, d: 1.45, reqLvl: 1, basePrice: 320, kind: 'register' },
    { id: 'bagRack', label: 'Takeout Bag Rack', icon: '🛍️', x: 5.8, z: -6.4, w: 1.75, d: 1.45, reqLvl: 1, basePrice: 95, kind: 'decor' },
    { id: 'tipJar', label: 'Cash Magnet Jar', icon: '🍯', x: 5.2, z: 0.7, w: 1.35, d: 1.35, reqLvl: 1, basePrice: 75, kind: 'decor' },
    { id: 'table3', label: 'Table #3', icon: '🪑', x: 3.6, z: 4.4, w: 1.8, d: 1.8, reqLvl: 1, basePrice: 45, kind: 'table' },
    { id: 'table4', label: 'Table #4', icon: '🪑', x: 8.2, z: 4.4, w: 1.8, d: 1.8, reqLvl: 1, reqPad: 'table3', basePrice: 115, kind: 'table' },

    // WEST BAKERY WING (LVL 2) — 8 pads (Expansive 11.5×18 wing!)
    { id: 'bakeryWing', label: 'Bakery Wing', icon: '🏗️', x: -9.8, z: 0.6, w: 1.75, d: 2.1, reqLvl: 2, basePrice: 260, kind: 'expansion' },
    { id: 'deckOven1', label: 'Deck Oven #1', icon: '🔥', x: -19.2, z: -6.2, w: 2.0, d: 1.6, reqLvl: 2, reqPad: 'bakeryWing', basePrice: 520, kind: 'station' },
    { id: 'deckOven2', label: 'Deck Oven #2', icon: '🔥', x: -14.8, z: -6.2, w: 2.0, d: 1.6, reqLvl: 2, reqPad: 'deckOven1', basePrice: 680, kind: 'station' },
    { id: 'pastryCase', label: 'Pastry Display', icon: '🥐', x: -19.2, z: -1.0, w: 2.0, d: 1.55, reqLvl: 2, reqPad: 'bakeryWing', basePrice: 780, kind: 'station' },
    { id: 'pastryCounter', label: 'Pastry Counter', icon: '🧁', x: -14.8, z: -1.0, w: 2.0, d: 1.55, reqLvl: 2, reqPad: 'pastryCase', basePrice: 920, kind: 'decor' },
    { id: 'table5', label: 'Bakery Table #5', icon: '🪑', x: -19.0, z: 4.8, w: 1.8, d: 1.8, reqLvl: 2, reqPad: 'bakeryWing', basePrice: 350, kind: 'table' },
    { id: 'table6', label: 'Bakery Table #6', icon: '🪑', x: -14.6, z: 4.8, w: 1.8, d: 1.8, reqLvl: 2, reqPad: 'table5', basePrice: 440, kind: 'table' },
    { id: 'plantDecor', label: 'Botanical Sign', icon: '🌿', x: -21.2, z: 1.8, w: 1.45, d: 1.45, reqLvl: 2, reqPad: 'bakeryWing', basePrice: 290, kind: 'decor' },

    // SOUTH PATIO TERRACE (LVL 3) — 9 pads (Sweeping 23×10.4 terrace!)
    { id: 'patioWing', label: 'Patio Terrace', icon: '⛱️', x: 0.0, z: 7.4, w: 2.1, d: 1.55, reqLvl: 3, basePrice: 1350, kind: 'expansion' },
    { id: 'coldTap1', label: 'Specialty Tap #1', icon: '🧋', x: -8.2, z: 12.0, w: 1.95, d: 1.55, reqLvl: 3, reqPad: 'patioWing', basePrice: 3100, kind: 'station' },
    { id: 'coldTap2', label: 'Specialty Tap #2', icon: '🧋', x: 8.2, z: 12.0, w: 1.95, d: 1.55, reqLvl: 3, reqPad: 'coldTap1', basePrice: 3800, kind: 'station' },
    { id: 'table7', label: 'Patio Table #7', icon: '⛱️', x: -7.8, z: 16.4, w: 1.85, d: 1.85, reqLvl: 3, reqPad: 'patioWing', basePrice: 1250, kind: 'table' },
    { id: 'table8', label: 'Patio Table #8', icon: '⛱️', x: -3.4, z: 16.4, w: 1.85, d: 1.85, reqLvl: 3, reqPad: 'table7', basePrice: 1650, kind: 'table' },
    { id: 'table9', label: 'Patio Table #9', icon: '⛱️', x: 3.4, z: 16.4, w: 1.85, d: 1.85, reqLvl: 3, reqPad: 'table8', basePrice: 2100, kind: 'table' },
    { id: 'table10', label: 'Patio Table #10', icon: '⛱️', x: 7.8, z: 16.4, w: 1.85, d: 1.85, reqLvl: 3, reqPad: 'table9', basePrice: 2600, kind: 'table' },
    { id: 'loungeBench', label: 'Lounge Bench', icon: '🛋️', x: 0.0, z: 12.0, w: 2.2, d: 1.35, reqLvl: 3, reqPad: 'patioWing', basePrice: 1950, kind: 'decor' },
    { id: 'fountain', label: 'Royal Fountain', icon: '⛲', x: 0.0, z: 16.6, w: 1.85, d: 1.85, reqLvl: 3, reqPad: 'loungeBench', basePrice: 4600, kind: 'decor' },

    // EAST DRIVE-THRU WING (LVL 4) — 5 pads (Roomy East lane!)
    { id: 'driveThruLane', label: 'Drive-Thru Window', icon: '🚗', x: 8.6, z: -3.0, w: 1.8, d: 2.0, reqLvl: 4, basePrice: 6500, kind: 'expansion' },
    { id: 'dtPrepCounter', label: 'DT Prep Counter', icon: '📦', x: 9.2, z: 1.2, w: 1.65, d: 1.5, reqLvl: 4, reqPad: 'driveThruLane', basePrice: 7800, kind: 'decor' },
    { id: 'dtBagStation', label: 'Express Bagging', icon: '🛍️', x: 9.2, z: -6.4, w: 1.65, d: 1.5, reqLvl: 4, reqPad: 'driveThruLane', basePrice: 9200, kind: 'decor' },
    { id: 'dtFastLane', label: 'Fast Lane Slot', icon: '🏎️', x: 8.0, z: -5.0, w: 1.5, d: 1.25, reqLvl: 4, reqPad: 'dtBagStation', basePrice: 12500, kind: 'decor' },
    { id: 'dtTipBell', label: 'DT Tip Bell', icon: '🔔', x: 7.4, z: -0.6, w: 1.35, d: 1.25, reqLvl: 4, reqPad: 'dtPrepCounter', basePrice: 14800, kind: 'decor' },

    // NORTH VIP ROYAL LOUNGE (LVL 5–6) — 6 pads (Grand 18.6×8.8 lounge!)
    { id: 'vipWing', label: 'VIP Royal Lounge', icon: '👑', x: 3.4, z: -7.9, w: 2.0, d: 1.45, reqLvl: 5, basePrice: 48000, kind: 'expansion' },
    { id: 'masterRoaster', label: 'Master Roaster', icon: '🏆', x: -5.4, z: -15.2, w: 2.2, d: 1.6, reqLvl: 5, reqPad: 'vipWing', basePrice: 68000, kind: 'station' },
    { id: 'vipBooth1', label: 'VIP Booth #11', icon: '👑', x: 0.4, z: -15.0, w: 1.95, d: 1.85, reqLvl: 5, reqPad: 'vipWing', basePrice: 54000, kind: 'table' },
    { id: 'vipBooth2', label: 'VIP Booth #12', icon: '👑', x: 5.4, z: -15.0, w: 1.95, d: 1.85, reqLvl: 5, reqPad: 'vipBooth1', basePrice: 62000, kind: 'table' },
    { id: 'chandelier', label: 'Crown Chandelier', icon: '💎', x: 0.4, z: -11.6, w: 1.75, d: 1.5, reqLvl: 6, reqPad: 'vipBooth1', basePrice: 78000, kind: 'decor' },
    { id: 'franchiseArch', label: 'Franchise Arch', icon: '🌟', x: 5.8, z: -11.6, w: 1.95, d: 1.6, reqLvl: 6, reqPad: 'chandelier', basePrice: 92000, kind: 'decor' },

    // SKY GARDEN CONSERVATORY (LVL 6) — 4 pads (West-South wing!)
    { id: 'gardenWing', label: 'Sky Garden', icon: '🌿', x: -11.0, z: 12.6, w: 1.85, d: 1.5, reqLvl: 6, reqPad: 'patioWing', basePrice: 28000, kind: 'expansion' },
    { id: 'pourOverBar', label: 'Pour-Over Bar', icon: '🫖', x: -19.2, z: 11.6, w: 2.1, d: 1.55, reqLvl: 6, reqPad: 'gardenWing', basePrice: 44000, kind: 'station' },
    { id: 'gardenTable1', label: 'Garden Table #13', icon: '🌸', x: -19.0, z: 16.0, w: 1.85, d: 1.85, reqLvl: 6, reqPad: 'gardenWing', basePrice: 34000, kind: 'table' },
    { id: 'gardenTable2', label: 'Garden Table #14', icon: '🌸', x: -14.2, z: 16.0, w: 1.85, d: 1.85, reqLvl: 6, reqPad: 'gardenTable1', basePrice: 38000, kind: 'table' },

    // EXPRESS DELIVERY HUB (LVL 7) — 4 pads (West-North wing!)
    { id: 'deliveryWing', label: 'Delivery Hub', icon: '🛵', x: -11.0, z: -13.4, w: 1.85, d: 1.5, reqLvl: 7, reqPad: 'vipWing', basePrice: 56000, kind: 'expansion' },
    { id: 'mobileShelf', label: 'Mobile Order Shelf', icon: '📦', x: -19.2, z: -15.2, w: 2.1, d: 1.55, reqLvl: 7, reqPad: 'deliveryWing', basePrice: 66000, kind: 'decor' },
    { id: 'courierBell', label: 'Courier Bell', icon: '🛎️', x: -14.6, z: -15.2, w: 1.75, d: 1.45, reqLvl: 7, reqPad: 'deliveryWing', basePrice: 74000, kind: 'decor' },
    { id: 'expressBoard', label: 'Express Board', icon: '📋', x: -16.8, z: -11.4, w: 2.0, d: 1.45, reqLvl: 7, reqPad: 'courierBell', basePrice: 85000, kind: 'decor' },

    // v8 EXPANSION PADS (BIGGER SHOP 1) — 5 new pads (48 total!)
    { id: 'table15', label: 'Hall Table #15', icon: '🪑', x: -10.8, z: 4.8, w: 1.8, d: 1.8, reqLvl: 2, reqPad: 'bakeryWing', basePrice: 240, kind: 'table' },
    { id: 'table16', label: 'Patio Bistro #16', icon: '⛱️', x: -14.8, z: 11.6, w: 1.8, d: 1.8, reqLvl: 6, reqPad: 'gardenWing', basePrice: 31000, kind: 'table' },
    { id: 'patioPlanterW', label: 'Olive Planter W', icon: '🪴', x: -4.2, z: 12.0, w: 1.4, d: 1.4, reqLvl: 3, reqPad: 'patioWing', basePrice: 1450, kind: 'decor' },
    { id: 'patioPlanterE', label: 'Olive Planter E', icon: '🪴', x: 4.2, z: 12.0, w: 1.4, d: 1.4, reqLvl: 3, reqPad: 'patioWing', basePrice: 1550, kind: 'decor' },
    { id: 'roasteryBar', label: 'Artisan Roastery', icon: '☕', x: -10.2, z: -15.2, w: 2.0, d: 1.55, reqLvl: 7, reqPad: 'deliveryWing', basePrice: 95000, kind: 'station' },

    // WING 8: GRAND ROASTERY HALL (x: -32..-23, z: -9..9) — 8 pads ($110k–$215k)
    { id: 'grandRoasteryWing', label: 'Grand Roastery', icon: '🔥', x: -24.0, z: -3.2, w: 2.0, d: 1.8, reqLvl: 5, reqPad: 'bakeryWing', basePrice: 110000, kind: 'expansion' },
    { id: 'roastDrum1', label: 'Roast Drum #1', icon: '⚙️', x: -28.0, z: -6.4, w: 2.1, d: 1.6, reqLvl: 5, reqPad: 'grandRoasteryWing', basePrice: 125000, kind: 'station' },
    { id: 'roastDrum2', label: 'Roast Drum #2', icon: '⚙️', x: -31.4, z: -6.4, w: 2.1, d: 1.6, reqLvl: 5, reqPad: 'roastDrum1', basePrice: 145000, kind: 'station' },
    { id: 'coldBrewTower', label: 'Cold Brew Tower', icon: '🧊', x: -28.0, z: -1.6, w: 2.0, d: 1.6, reqLvl: 5, reqPad: 'grandRoasteryWing', basePrice: 158000, kind: 'station' },
    { id: 'roasteryBaristaPad1', label: 'Head Roaster Desk', icon: '👨‍🍳', x: -31.4, z: -1.6, w: 1.8, d: 1.5, reqLvl: 5, reqPad: 'coldBrewTower', basePrice: 165000, kind: 'decor' },
    { id: 'roasteryBaristaPad2', label: 'Cupping Table', icon: '🥄', x: -24.8, z: 1.6, w: 1.9, d: 1.5, reqLvl: 5, reqPad: 'grandRoasteryWing', basePrice: 175000, kind: 'decor' },
    { id: 'roasteryTastingTable1', label: 'Tasting Table #21', icon: '🪑', x: -28.0, z: 5.0, w: 1.8, d: 1.8, reqLvl: 5, reqPad: 'grandRoasteryWing', basePrice: 190000, kind: 'table' },
    { id: 'roasteryTastingTable2', label: 'Tasting Table #22', icon: '🪑', x: -31.6, z: 5.0, w: 1.8, d: 1.8, reqLvl: 5, reqPad: 'roasteryTastingTable1', basePrice: 215000, kind: 'table' },

    // WING 9: ARTISAN BAKERY & DESSERT GALLERY (x: -32..-23, z: -18..-10) — 7 pads ($135k–$260k)
    { id: 'dessertGalleryWing', label: 'Dessert Gallery', icon: '🍰', x: -24.0, z: -13.0, w: 2.0, d: 1.8, reqLvl: 6, reqPad: 'deliveryWing', basePrice: 135000, kind: 'expansion' },
    { id: 'macaronCase', label: 'Macaron Showcase', icon: '🧁', x: -28.0, z: -16.4, w: 2.1, d: 1.55, reqLvl: 6, reqPad: 'dessertGalleryWing', basePrice: 155000, kind: 'station' },
    { id: 'cakeDisplay', label: 'Royal Cake Case', icon: '🎂', x: -31.4, z: -16.4, w: 2.1, d: 1.55, reqLvl: 6, reqPad: 'macaronCase', basePrice: 185000, kind: 'station' },
    { id: 'pastryOven3', label: 'Stone Hearth Oven', icon: '🔥', x: -28.0, z: -11.4, w: 2.1, d: 1.55, reqLvl: 6, reqPad: 'dessertGalleryWing', basePrice: 210000, kind: 'station' },
    { id: 'dessertBakerPad', label: 'Pastry Chef Bench', icon: '🥐', x: -31.4, z: -11.4, w: 1.8, d: 1.5, reqLvl: 6, reqPad: 'pastryOven3', basePrice: 225000, kind: 'decor' },
    { id: 'dessertTable1', label: 'Gallery Table #23', icon: '🪑', x: -24.8, z: -16.4, w: 1.8, d: 1.8, reqLvl: 6, reqPad: 'dessertGalleryWing', basePrice: 240000, kind: 'table' },
    { id: 'dessertTable2', label: 'Gallery Table #24', icon: '🪑', x: -24.8, z: -9.8, w: 1.8, d: 1.8, reqLvl: 6, reqPad: 'dessertTable1', basePrice: 260000, kind: 'table' },

    // WING 10: SUNROOM & BOTANICAL TERRACE (x: -11..10, z: 19..27) — 8 pads ($120k–$295k)
    { id: 'sunroomWing', label: 'Sunroom Terrace', icon: '☀️', x: 0.0, z: 19.8, w: 2.2, d: 1.6, reqLvl: 6, reqPad: 'patioWing', basePrice: 120000, kind: 'expansion' },
    { id: 'table17', label: 'Sunroom Table #17', icon: '⛱️', x: -8.2, z: 22.8, w: 1.85, d: 1.85, reqLvl: 6, reqPad: 'sunroomWing', basePrice: 140000, kind: 'table' },
    { id: 'table18', label: 'Sunroom Table #18', icon: '⛱️', x: -3.6, z: 22.8, w: 1.85, d: 1.85, reqLvl: 6, reqPad: 'table17', basePrice: 165000, kind: 'table' },
    { id: 'table19', label: 'Sunroom Table #19', icon: '⛱️', x: 3.6, z: 22.8, w: 1.85, d: 1.85, reqLvl: 6, reqPad: 'table18', basePrice: 190000, kind: 'table' },
    { id: 'table20', label: 'Sunroom Table #20', icon: '⛱️', x: 8.2, z: 22.8, w: 1.85, d: 1.85, reqLvl: 6, reqPad: 'table19', basePrice: 215000, kind: 'table' },
    { id: 'sunroomPlanter1', label: 'Palm Planter W', icon: '🌴', x: -6.0, z: 25.8, w: 1.6, d: 1.6, reqLvl: 6, reqPad: 'sunroomWing', basePrice: 245000, kind: 'decor' },
    { id: 'sunroomPlanter2', label: 'Palm Planter E', icon: '🌴', x: 6.0, z: 25.8, w: 1.6, d: 1.6, reqLvl: 6, reqPad: 'sunroomWing', basePrice: 255000, kind: 'decor' },
    { id: 'sunroomFountain', label: 'Grand Sun Fountain', icon: '⛲', x: 0.0, z: 24.4, w: 2.0, d: 2.0, reqLvl: 6, reqPad: 'sunroomPlanter1', basePrice: 295000, kind: 'decor' },

    // WING 11: MERCH BOUTIQUE, REGISTER #3 & PRESTIGE FINALES — 13 pads ($180k–$500k)
    { id: 'merchWing', label: 'Merch Boutique', icon: '🛍️', x: 12.2, z: 11.4, w: 2.0, d: 1.8, reqLvl: 7, reqPad: 'driveThruLane', basePrice: 180000, kind: 'expansion' },
    { id: 'reg3', label: 'Register #3', icon: '🧾', x: 13.6, z: 7.4, w: 2.2, d: 1.45, reqLvl: 7, reqPad: 'merchWing', basePrice: 240000, kind: 'register' },
    { id: 'merchMugsShelf', label: 'Crown Mug Shelf', icon: '☕', x: 17.6, z: 10.2, w: 2.0, d: 1.5, reqLvl: 7, reqPad: 'merchWing', basePrice: 215000, kind: 'decor' },
    { id: 'merchBeansShelf', label: 'Reserve Bean Wall', icon: '🫘', x: 17.6, z: 13.8, w: 2.0, d: 1.5, reqLvl: 7, reqPad: 'merchMugsShelf', basePrice: 255000, kind: 'decor' },
    { id: 'merchApparelRack', label: 'Apron & Tote Rack', icon: '👕', x: 17.6, z: 17.4, w: 2.0, d: 1.5, reqLvl: 7, reqPad: 'merchBeansShelf', basePrice: 295000, kind: 'decor' },
    { id: 'merchTable', label: 'Boutique Table #25', icon: '🪑', x: 13.2, z: 16.0, w: 1.85, d: 1.85, reqLvl: 7, reqPad: 'merchWing', basePrice: 270000, kind: 'table' },
    { id: 'expressCourierPad1', label: 'Courier Bay #1', icon: '🛵', x: -24.8, z: 11.8, w: 2.0, d: 1.6, reqLvl: 7, reqPad: 'gardenWing', basePrice: 310000, kind: 'decor' },
    { id: 'expressCourierPad2', label: 'Courier Bay #2', icon: '🛵', x: -28.8, z: 11.8, w: 2.0, d: 1.6, reqLvl: 7, reqPad: 'expressCourierPad1', basePrice: 345000, kind: 'decor' },
    { id: 'vipLoungeBooth3', label: 'Executive Booth #26', icon: '👑', x: -5.4, z: -21.8, w: 2.0, d: 1.85, reqLvl: 7, reqPad: 'vipWing', basePrice: 360000, kind: 'table' },
    { id: 'vipLoungeBooth4', label: 'Executive Booth #27', icon: '👑', x: 0.4, z: -21.8, w: 2.0, d: 1.85, reqLvl: 7, reqPad: 'vipLoungeBooth3', basePrice: 395000, kind: 'table' },
    { id: 'vipPrestigeStatue', label: 'Golden Crown Statue', icon: '🏆', x: 5.8, z: -21.8, w: 1.9, d: 1.9, reqLvl: 7, reqPad: 'vipLoungeBooth4', basePrice: 430000, kind: 'decor' },
    { id: 'grandChandelier2', label: 'Empress Chandelier', icon: '💎', x: -2.4, z: -18.8, w: 1.8, d: 1.5, reqLvl: 7, reqPad: 'chandelier', basePrice: 465000, kind: 'decor' },
    { id: 'empireCrownPad', label: 'Coffee Empire Crown', icon: '🌟', x: 13.6, z: 21.8, w: 2.2, d: 2.0, reqLvl: 7, reqPad: 'merchApparelRack', basePrice: 500000, kind: 'decor' }
  ];

  // ==================== 4 UNLOCKABLE DECOR THEMES ====================
  const DECOR_THEMES = [
    { id: 'classic', name: 'Classic Forest', cost: 0, reqLvl: 1, icon: '🌲', desc: 'Signature warm oak & emerald', overrides: null },
    { id: 'royal', name: 'Royal Gold', cost: 500, reqLvl: 3, icon: '👑', desc: 'Gilded marble & deep crimson', overrides: { wallColor: '#fff8e6', wallTrim: '#b8860b', floorA: '#ead2a4', floorB: '#d8b77e', patioA: '#e0cfa6', patioB: '#cfb98c', accent: '#c58f1c', apronColor: '#996515', umbrellaA: '#c58f1c', umbrellaB: '#fffaf0' } },
    { id: 'midnight', name: 'Midnight Roastery', cost: 900, reqLvl: 5, icon: '🌙', desc: 'Slate espresso & warm brass', overrides: { wallColor: '#3a3430', wallTrim: '#d4a03a', floorA: '#7a6352', floorB: '#665142', patioA: '#5f686e', patioB: '#4f575c', accent: '#d4a03a', apronColor: '#2c3e50', umbrellaA: '#2c3e50', umbrellaB: '#f2d08b', counterColor: '#3d2c22', counterTop: '#ede0cc' } },
    { id: 'blossom', name: 'Pastel Blossom', cost: 1200, reqLvl: 6, icon: '🌸', desc: 'Sakura pink & mint terrace', overrides: { wallColor: '#fff0f5', wallTrim: '#d96b96', floorA: '#f5d9e4', floorB: '#e8c5d3', patioA: '#bfe6d8', patioB: '#a8d6c6', accent: '#d96b96', apronColor: '#d96b96', umbrellaA: '#e879a8', umbrellaB: '#fffaf5', counterColor: '#b85a7e', counterTop: '#fff7fa' } }
  ];

  // ==================== 16 ACHIEVEMENTS / TROPHIES ====================
  const ACHIEVEMENTS = [
    { id: 'firstServe', name: 'First Brew', icon: '☕', desc: 'Serve 1 customer', reward: 40, check: st => st.stats.serve >= 1 },
    { id: 'serve15', name: 'Busy Barista', icon: '🔥', desc: 'Serve 15 customers', reward: 120, check: st => st.stats.serve >= 15 },
    { id: 'serve50', name: 'Cafe Legend', icon: '🏅', desc: 'Serve 50 customers', reward: 350, check: st => st.stats.serve >= 50 },
    { id: 'firstPad', name: 'Grand Builder', icon: '🏗️', desc: 'Unlock 1 floor pad', reward: 60, check: st => unlockedPadCount(st) >= 1 },
    { id: 'pads12', name: 'Expanding Fast', icon: '📐', desc: 'Unlock 12 floor pads', reward: 220, check: st => unlockedPadCount(st) >= 12 },
    { id: 'pads25', name: 'Mega Estate', icon: '🏰', desc: 'Unlock 25 floor pads', reward: 550, check: st => unlockedPadCount(st) >= 25 },
    { id: 'padsAll', name: 'Royal Architect', icon: '👑', desc: 'Unlock all 84 pads', reward: 1200, check: st => unlockedPadCount(st) >= PAD_DEFS.length },
    { id: 'firstHire', name: 'Team Leader', icon: '👷', desc: 'Hire your first staff', reward: 90, check: st => totalStaff(st) >= 1 },
    { id: 'team6', name: 'Dream Team', icon: '🤝', desc: 'Hire 6 staff members', reward: 300, check: st => totalStaff(st) >= 6 },
    { id: 'vip3', name: 'Royal Host', icon: '💎', desc: 'Serve 3 VIP guests', reward: 260, check: st => st.stats.vip >= 3 },
    { id: 'dt5', name: 'Drive-Thru Pro', icon: '🚗', desc: 'Serve 5 DT cars', reward: 280, check: st => st.stats.dtServe >= 5 },
    { id: 'clean10', name: 'Spotless Hall', icon: '✨', desc: 'Clean 10 dirty tables', reward: 160, check: st => st.stats.clean >= 10 },
    { id: 'combo6', name: 'Combo Master', icon: '⚡', desc: 'Hit a 6× serve combo', reward: 180, check: st => (st.stats.maxCombo || 0) >= 6 },
    { id: 'satchel1', name: 'Lucky Tip!', icon: '💰', desc: 'Collect a Golden Satchel', reward: 150, check: st => (st.stats.satchels || 0) >= 1 },
    { id: 'rush1', name: 'Rush Survivor', icon: '🌅', desc: 'Finish a Rush Hour wave', reward: 220, check: st => st.stats.rush >= 1 },
    { id: 'themeBuy', name: 'Interior Designer', icon: '🎨', desc: 'Unlock a decor theme', reward: 200, check: () => (saveData.unlockedThemes || []).length >= 2 }
  ];

  // ==================== DEEP UPGRADE TREE (3 TABS!) ====================
  const PLAYER_UPGRADES = [
    { key: 'pSpeed', name: 'Move Speed', icon: '👟', desc: '+7.5% walking speed per level', base: 40, step: 1.62, max: 10 },
    { key: 'pCap', name: 'Carry Capacity', icon: '📦', desc: '+2 max overhead stack per level', base: 50, step: 1.66, max: 10 },
    { key: 'pMagnet', name: 'Cash Magnet Radius', icon: '🧲', desc: 'Vacuum floor cash from further away', base: 60, step: 1.64, max: 10 },
    { key: 'pClean', name: 'Clean & Wipe Speed', icon: '✨', desc: 'Wipe dirty tables & toss trash faster', base: 55, step: 1.58, max: 10 },
    { key: 'pBag', name: 'Takeout Bag Speed', icon: '🛍️', desc: 'Faster Drive-Thru & takeout handoff', base: 75, step: 1.65, max: 10 },
    { key: 'pAura', name: 'Golden Aura', icon: '👑', desc: '+8% bonus tips near customers/level', base: 90, step: 1.68, max: 10 }
  ];

  const STAFF_ROLES = [
    { role: 'barista', name: 'Barista / Chef', icon: '👨‍🍳', desc: 'Carries drinks from machines to counters', base: 80, step: 1.65, max: 4, color: '#2b6cb0' },
    { role: 'cashier', name: 'Cashier', icon: '🧑‍💼', desc: 'Runs Register #1 & #2 automatically', base: 105, step: 1.85, max: 2, color: '#2f855a' },
    { role: 'busser', name: 'Busser / Runner', icon: '🧹', desc: 'Wipes tables, tosses trash & collects cash', base: 90, step: 1.7, max: 3, color: '#d69e2e' },
    { role: 'baker', name: 'Baker / Side Chef', icon: '🥐', desc: 'Stocks Bakery Wing & Specialty Taps', base: 160, step: 1.8, max: 2, reqLvl: 2, color: '#c05621' },
    { role: 'window', name: 'Drive-Thru Clerk', icon: '🎧', desc: 'Serves cars at the East Drive-Thru', base: 195, step: 1.85, max: 2, reqLvl: 4, color: '#9b2c2c' },
    { role: 'vipHost', name: 'VIP Royal Host', icon: '🤵', desc: 'Boosts VIP patience & +30% VIP tips', base: 340, step: 2.0, max: 1, reqLvl: 5, color: '#6b46c1' }
  ];

  const STAFF_UPGRADES = [
    { key: 'sSpeed', name: 'Staff Move Speed', icon: '🏃', desc: '+7.5% staff walk speed per level', base: 75, step: 1.66, max: 10 },
    { key: 'sCap', name: 'Staff Carry Capacity', icon: '🧺', desc: '+1 stack size per worker/level', base: 95, step: 1.7, max: 10 },
    { key: 'sTrain', name: 'Staff Training', icon: '🎓', desc: 'Faster serve, clean & pickup speed', base: 110, step: 1.68, max: 10 }
  ];

  const SHOP_UPGRADES = [
    { key: 'mPrimary', name: 'Primary Brew Speed', icon: '☕', desc: 'Espresso / Soft-Serve / Oven speed', base: 60, step: 1.64, max: 10 },
    { key: 'mSecond', name: 'Bakery Oven Speed', icon: '🥐', desc: 'Faster pastries, cones & knots', base: 110, step: 1.66, max: 10 },
    { key: 'mSpec', name: 'Specialty Bar Speed', icon: '🧋', desc: 'Faster cold brew, sundaes & calzones', base: 160, step: 1.68, max: 10 },
    { key: 'prPrimary', name: 'Primary Price', icon: '💵', desc: '+15% base price per level', base: 70, step: 1.68, max: 10 },
    { key: 'prSecond', name: 'Pastry / Side Price', icon: '💎', desc: '+18% bakery price per level', base: 120, step: 1.7, max: 10 },
    { key: 'prSpec', name: 'Specialty Price', icon: '✨', desc: '+20% specialty price per level', base: 175, step: 1.72, max: 10 },
    { key: 'turnover', name: 'Table Turnover', icon: '⏱️', desc: 'Guests finish faster & tip quicker', base: 85, step: 1.65, max: 10 },
    { key: 'dtVip', name: 'Drive-Thru & VIP', icon: '👑', desc: 'Higher VIP chance & DT payout', base: 140, step: 1.72, max: 10 }
  ];

  // ==================== 30+ SEQUENTIAL GUIDED TASKS ====================
  const TASK_TEMPLATES = [
    { type: 'serve', target: 4, reward: 65, text: 'Serve 4 Customers' },
    { type: 'pad', target: 1, reward: 75, text: 'Unlock 1 Floor Pad' },
    { type: 'clean', target: 2, reward: 60, text: 'Clean 2 Tables' },
    { type: 'hire', target: 1, reward: 110, text: 'Hire First Staff Member' },
    { type: 'serve', target: 10, reward: 125, text: 'Serve 10 Customers' },
    { type: 'lvl', target: 2, reward: 160, text: 'Reach Shop LVL 2' },
    { type: 'padId', id: 'bakeryWing', target: 1, reward: 190, text: 'Open West Bakery Wing' },
    { type: 'serve', target: 16, reward: 210, text: 'Serve 16 Customers' },
    { type: 'clean', target: 4, reward: 160, text: 'Wipe 4 Dirty Tables' },
    { type: 'trash', target: 2, reward: 140, text: 'Toss 2 Items in Trash' },
    { type: 'vip', target: 1, reward: 260, text: 'Serve 1 VIP Crown Guest' },
    { type: 'hire', target: 3, reward: 240, text: 'Grow Team to 3 Staff' },
    { type: 'lvl', target: 3, reward: 300, text: 'Reach Shop LVL 3' },
    { type: 'padId', id: 'patioWing', target: 1, reward: 340, text: 'Open Patio Terrace' },
    { type: 'rush', target: 1, reward: 320, text: 'Survive a Rush Hour' },
    { type: 'serve', target: 26, reward: 380, text: 'Serve 26 Customers' },
    { type: 'pad', target: 8, reward: 400, text: 'Unlock 8 Floor Pads' },
    { type: 'clean', target: 8, reward: 290, text: 'Clean 8 Tables' },
    { type: 'lvl', target: 4, reward: 460, text: 'Reach Shop LVL 4' },
    { type: 'padId', id: 'driveThruLane', target: 1, reward: 520, text: 'Open East Drive-Thru' },
    { type: 'dtServe', target: 3, reward: 480, text: 'Serve 3 Drive-Thru Cars' },
    { type: 'hire', target: 6, reward: 500, text: 'Build a 6-Worker Team' },
    { type: 'vip', target: 3, reward: 600, text: 'Serve 3 VIP Guests' },
    { type: 'lvl', target: 5, reward: 680, text: 'Reach Shop LVL 5' },
    { type: 'padId', id: 'vipWing', target: 1, reward: 780, text: 'Open VIP Royal Lounge' },
    { type: 'dtServe', target: 8, reward: 740, text: 'Serve 8 Drive-Thru Cars' },
    { type: 'pad', target: 20, reward: 950, text: 'Unlock 20 Floor Pads' },
    { type: 'lvl', target: 6, reward: 1100, text: 'Reach Shop LVL 6' },
    { type: 'padId', id: 'chandelier', target: 1, reward: 1300, text: 'Hang Crown Chandelier' },
    { type: 'padId', id: 'franchiseArch', target: 1, reward: 1800, text: 'Build Franchise Arch!' },
    { type: 'combo', target: 5, reward: 420, text: 'Hit a 5× Serve Combo' },
    { type: 'satchels', target: 1, reward: 380, text: 'Grab a Golden Tip Satchel' },
    { type: 'padId', id: 'gardenWing', target: 1, reward: 950, text: 'Open Sky Garden' },
    { type: 'padId', id: 'pourOverBar', target: 1, reward: 1100, text: 'Build Pour-Over Bar' },
    { type: 'pad', target: 32, reward: 1250, text: 'Unlock 32 Floor Pads' },
    { type: 'lvl', target: 7, reward: 1450, text: 'Reach Shop LVL 7' },
    { type: 'padId', id: 'deliveryWing', target: 1, reward: 1600, text: 'Open Express Delivery Hub' },
    { type: 'padId', id: 'mobileShelf', target: 1, reward: 1750, text: 'Install Mobile Order Shelf' },
    { type: 'padId', id: 'expressBoard', target: 1, reward: 2100, text: 'Mount Express Board' },
    { type: 'pad', target: 84, reward: 25000, text: 'Master All 84 Floor Pads!' }
  ];

  const SECRET_RECIPES = [
    { id: 'c1', shop: 'coffee', icon: '☕', name: 'Golden Cortado', bonus: 0.03, reqServe: 5, reqLvl: 1 },
    { id: 'c2', shop: 'coffee', icon: '🥐', name: 'Honey Oat Croissant', bonus: 0.05, reqServe: 15, reqLvl: 2 },
    { id: 'c3', shop: 'coffee', icon: '🧋', name: 'Royal Cold Brew', bonus: 0.08, reqServe: 30, reqLvl: 4 },
    { id: 'i1', shop: 'icecream', icon: '🍦', name: 'Strawberry Swirl', bonus: 0.03, reqServe: 5, reqLvl: 1 },
    { id: 'i2', shop: 'icecream', icon: '🧇', name: 'Waffle Crown', bonus: 0.05, reqServe: 15, reqLvl: 2 },
    { id: 'i3', shop: 'icecream', icon: '🍨', name: 'Starlight Sundae', bonus: 0.08, reqServe: 30, reqLvl: 4 },
    { id: 'p1', shop: 'pizza', icon: '🍕', name: 'Truffle Pepperoni', bonus: 0.03, reqServe: 5, reqLvl: 1 },
    { id: 'p2', shop: 'pizza', icon: '🥖', name: 'Garlic Knot Tower', bonus: 0.05, reqServe: 15, reqLvl: 2 },
    { id: 'p3', shop: 'pizza', icon: '🥟', name: 'Emperor Calzone', bonus: 0.08, reqServe: 30, reqLvl: 4 },
    { id: 'b1', shop: 'burger', icon: '🍔', name: 'Double Baron Smash', bonus: 0.03, reqServe: 5, reqLvl: 1 },
    { id: 'b2', shop: 'burger', icon: '🍟', name: 'Truffle Gold Fries', bonus: 0.05, reqServe: 15, reqLvl: 2 },
    { id: 'b3', shop: 'burger', icon: '🥤', name: 'Velvet Malt Shake', bonus: 0.08, reqServe: 30, reqLvl: 4 },
    { id: 'k1', shop: 'bakery', icon: '🥐', name: 'Almond Butter Croissant', bonus: 0.03, reqServe: 5, reqLvl: 1 },
    { id: 'k2', shop: 'bakery', icon: '🎂', name: 'Chantilly Royale Cake', bonus: 0.05, reqServe: 15, reqLvl: 2 },
    { id: 'k3', shop: 'bakery', icon: '🧁', name: 'Rose Macaron Tower', bonus: 0.08, reqServe: 30, reqLvl: 4 },
    { id: 's1', shop: 'sushi', icon: '🍣', name: 'Torched Aburi Nigiri', bonus: 0.03, reqServe: 5, reqLvl: 1 },
    { id: 's2', shop: 'sushi', icon: '🍱', name: 'Shogun Deluxe Bento', bonus: 0.05, reqServe: 15, reqLvl: 2 },
    { id: 's3', shop: 'sushi', icon: '🍵', name: 'Ceremonial Matcha Roll', bonus: 0.08, reqServe: 30, reqLvl: 4 },
    { id: 'r1', shop: 'ramen', icon: '🍜', name: 'Black Garlic Tonkotsu', bonus: 0.03, reqServe: 5, reqLvl: 1 },
    { id: 'r2', shop: 'ramen', icon: '🥟', name: 'Crispy Pork Gyoza', bonus: 0.05, reqServe: 15, reqLvl: 2 },
    { id: 'r3', shop: 'ramen', icon: '🌶️', name: 'Dragon Spicy Miso', bonus: 0.08, reqServe: 30, reqLvl: 4 },
    { id: 't1', shop: 'taco', icon: '🌮', name: 'Birria Crunch Taco', bonus: 0.03, reqServe: 5, reqLvl: 1 },
    { id: 't2', shop: 'taco', icon: '🧀', name: 'Volcano Loaded Nachos', bonus: 0.05, reqServe: 15, reqLvl: 2 },
    { id: 't3', shop: 'taco', icon: '🥖', name: 'Cinnamon Gold Churros', bonus: 0.08, reqServe: 30, reqLvl: 4 },
    { id: 'm1', shop: 'smoothie', icon: '🥤', name: 'Ruby Berry Blast', bonus: 0.03, reqServe: 5, reqLvl: 1 },
    { id: 'm2', shop: 'smoothie', icon: '🫐', name: 'Amazon Acai Crown', bonus: 0.05, reqServe: 15, reqLvl: 2 },
    { id: 'm3', shop: 'smoothie', icon: '💪', name: 'Titan Vanilla Shake', bonus: 0.08, reqServe: 30, reqLvl: 4 }
  ];

  // ==================== SYDNEY / NSW / AUSTRALIA HOLIDAY THEMES ====================
  const HOLIDAY_THEMES = [
    {
      id: 'christmas', label: 'Christmas', badge: '🎄 Christmas',
      badgeBg: 'linear-gradient(180deg, #c62828 0%, #8e1b1b 100%)', badgeBorder: '#f5c542', badgeColor: '#fff8e7',
      lights: ['#e53935', '#f5c542', '#2e7d32', '#fff8e7'],
      overrides: {
        wallColor: '#fff7f0', wallTrim: '#1d5e3a', umbrellaA: '#b8242e', umbrellaB: '#fff8f0',
        patioA: '#dce6dc', patioB: '#c5d6c5', apronColor: '#b8242e', apronHex: 0xb8242e,
        accent: '#b8242e', gold: '#f5c542', skyColor: '#cfe8f7', ambientHex: 0xfff3e0, groundBounceHex: 0x6f8c6e
      }
    },
    {
      id: 'newyear', label: 'New Year', badge: '🎆 New Year',
      badgeBg: 'linear-gradient(180deg, #1e2d52 0%, #101930 100%)', badgeBorder: '#f5c84b', badgeColor: '#fff6d6',
      lights: ['#f5c84b', '#e8edf5', '#ffd700', '#70b5ff'],
      overrides: {
        wallColor: '#f3f5fa', wallTrim: '#182442', umbrellaA: '#182442', umbrellaB: '#f5c84b',
        patioA: '#d4d9e6', patioB: '#bec6d8', apronColor: '#182442', apronHex: 0x182442,
        accent: '#f5c84b', gold: '#f5c84b', skyColor: '#1e2c4a', ambientHex: 0xeaf0ff, groundBounceHex: 0x6c758f
      }
    },
    {
      id: 'australiaday', label: 'Australia Day', badge: '🦘 Australia Day',
      badgeBg: 'linear-gradient(180deg, #00843d 0%, #005a2a 100%)', badgeBorder: '#ffcd00', badgeColor: '#fffbe0',
      lights: ['#00843d', '#ffcd00', '#003f87', '#ffffff'],
      overrides: {
        wallColor: '#fffdf2', wallTrim: '#00843d', umbrellaA: '#00843d', umbrellaB: '#ffcd00',
        patioA: '#e8dfc5', patioB: '#d6cba8', apronColor: '#003f87', apronHex: 0x003f87,
        accent: '#00843d', gold: '#ffcd00', skyColor: '#a8dcf5', ambientHex: 0xfff8dc, groundBounceHex: 0x999e75
      }
    },
    {
      id: 'valentines', label: "Valentine's", badge: "💖 Valentine's",
      badgeBg: 'linear-gradient(180deg, #d6336c 0%, #a61e4d 100%)', badgeBorder: '#ffd6e2', badgeColor: '#fff5f7',
      lights: ['#e64980', '#ffc2d4', '#ff87ab', '#fff0f3'],
      overrides: {
        wallColor: '#fff5f7', wallTrim: '#c92a54', umbrellaA: '#c92a54', umbrellaB: '#ffd6e2',
        patioA: '#f2dfe5', patioB: '#e3c8d1', apronColor: '#c92a54', apronHex: 0xc92a54,
        accent: '#c92a54', gold: '#f4a261', skyColor: '#fde2ea', ambientHex: 0xfff0f4, groundBounceHex: 0xb58f9b
      }
    },
    {
      id: 'easter', label: 'Easter', badge: '🐣 Easter',
      badgeBg: 'linear-gradient(180deg, #8b6cd1 0%, #6849ad 100%)', badgeBorder: '#ffe699', badgeColor: '#fffdf5',
      lights: ['#b197fc', '#9be0c4', '#ffe699', '#ffc9c9'],
      overrides: {
        wallColor: '#fcf9ff', wallTrim: '#8b6cd1', umbrellaA: '#9d7ad9', umbrellaB: '#ffe699',
        patioA: '#d9f0e6', patioB: '#c5e2d5', apronColor: '#7a59c2', apronHex: 0x7a59c2,
        accent: '#9d7ad9', gold: '#f5d061', skyColor: '#e5f2ff', ambientHex: 0xfffdf2, groundBounceHex: 0x99b3a6
      }
    },
    {
      id: 'anzac', label: 'ANZAC Day', badge: '🌺 ANZAC Day',
      badgeBg: 'linear-gradient(180deg, #4d6044 0%, #34422e 100%)', badgeBorder: '#b82a2a', badgeColor: '#faf3e6',
      lights: ['#b82a2a', '#e8ddc8', '#6b805e', '#f5c542'],
      overrides: {
        wallColor: '#f5eee0', wallTrim: '#4d6044', umbrellaA: '#4d6044', umbrellaB: '#e8ddc8',
        patioA: '#dcd2be', patioB: '#c9beaa', apronColor: '#b82a2a', apronHex: 0xb82a2a,
        accent: '#b82a2a', gold: '#c9a24b', skyColor: '#d9d3c7', ambientHex: 0xf7eee0, groundBounceHex: 0x8f8a77
      }
    },
    {
      id: 'kingsbirthday', label: "King's Birthday", badge: "👑 King's Birthday",
      badgeBg: 'linear-gradient(180deg, #7b1f3a 0%, #521226 100%)', badgeBorder: '#e8b838', badgeColor: '#faf3e6',
      lights: ['#e8b838', '#7b1f3a', '#faf3e6', '#d4af37'],
      overrides: {
        wallColor: '#faf3e6', wallTrim: '#7b1f3a', umbrellaA: '#7b1f3a', umbrellaB: '#e8b838',
        patioA: '#e0d6c8', patioB: '#ccc1b1', apronColor: '#7b1f3a', apronHex: 0x7b1f3a,
        accent: '#7b1f3a', gold: '#e8b838', skyColor: '#d6e3f0', ambientHex: 0xfff6e8, groundBounceHex: 0x9c8b78
      }
    },
    {
      id: 'vivid', label: 'Vivid Sydney', badge: '✨ Vivid Sydney',
      badgeBg: 'linear-gradient(180deg, #c2258a 0%, #3b1c7a 100%)', badgeBorder: '#36d6e7', badgeColor: '#ffffff',
      lights: ['#e8389b', '#36d6e7', '#a855f7', '#ffe066'],
      overrides: {
        wallColor: '#ede9f7', wallTrim: '#1d1b3f', umbrellaA: '#e8389b', umbrellaB: '#36d6e7',
        patioA: '#cfc8e6', patioB: '#b9b0d6', apronColor: '#1d1b3f', apronHex: 0x1d1b3f,
        accent: '#e8389b', gold: '#36d6e7', skyColor: '#251e4f', ambientHex: 0xe6e0ff, groundBounceHex: 0x5c4e8a
      }
    },
    {
      id: 'naidoc', label: 'NAIDOC Week', badge: '🖤💛❤️ NAIDOC Week',
      badgeBg: 'linear-gradient(180deg, #2b2623 0%, #1a1614 100%)', badgeBorder: '#f2b705', badgeColor: '#f2b705',
      lights: ['#b84020', '#f2b705', '#e85d04', '#ffffff'],
      overrides: {
        wallColor: '#f7ece0', wallTrim: '#2b2623', umbrellaA: '#b84020', umbrellaB: '#f2b705',
        patioA: '#d9c5a8', patioB: '#c4af90', apronColor: '#2b2623', apronHex: 0x2b2623,
        accent: '#b84020', gold: '#f2b705', skyColor: '#e8d5c0', ambientHex: 0xfff0d4, groundBounceHex: 0x9c7b5c
      }
    },
    {
      id: 'labourday', label: 'Spring & Labour Day', badge: '🌸 Spring & Labour Day',
      badgeBg: 'linear-gradient(180deg, #7e57c2 0%, #5e35b1 100%)', badgeBorder: '#a8e6cf', badgeColor: '#ffffff',
      lights: ['#b39ddb', '#5cb874', '#ffe082', '#f48fb1'],
      overrides: {
        wallColor: '#f8f5ff', wallTrim: '#6c4db8', umbrellaA: '#8e6ad8', umbrellaB: '#e8f5e9',
        patioA: '#d4ebd8', patioB: '#bedcc3', apronColor: '#5cb874', apronHex: 0x5cb874,
        accent: '#8e6ad8', gold: '#f5c542', skyColor: '#d9eeff', ambientHex: 0xf7fbff, groundBounceHex: 0x89b092
      }
    },
    {
      id: 'halloween', label: 'Halloween', badge: '🎃 Halloween',
      badgeBg: 'linear-gradient(180deg, #e06d1b 0%, #a8490b 100%)', badgeBorder: '#ffcf54', badgeColor: '#241430',
      lights: ['#e06d1b', '#ffcf54', '#9c36b5', '#69db7c'],
      overrides: {
        wallColor: '#f3ebf7', wallTrim: '#351f47', umbrellaA: '#e06d1b', umbrellaB: '#351f47',
        patioA: '#d4c9db', patioB: '#bfb2c7', apronColor: '#351f47', apronHex: 0x351f47,
        accent: '#e06d1b', gold: '#ffcf54', skyColor: '#3b244d', ambientHex: 0xffe4c4, groundBounceHex: 0x6b5178
      }
    }
  ];
  const HOLIDAY_ORDER = ['auto', ...HOLIDAY_THEMES.map(h => h.id), 'off'];
