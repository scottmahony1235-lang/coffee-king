// What every decor pad actually does. `txt` is shown to the player; the other keys feed perkSum().
const PAD_PERKS = {
  bagRack: { txt: '+5% all prices', all: 0.05 },
  tipJar: { txt: 'Bigger cash magnet' },
  pastryCounter: { txt: '+15% side prices', secondary: 0.15 },
  plantDecor: { txt: 'Guests wait 25% longer', patience: 0.25 },
  loungeBench: { txt: 'Guests wait 15% longer', patience: 0.15 },
  fountain: { txt: '+20% all prices' },
  dtPrepCounter: { txt: '+15% drive-thru pay', dt: 0.15 },
  dtBagStation: { txt: '+15% drive-thru pay', dt: 0.15 },
  dtFastLane: { txt: 'Fits a 4th car, faster' },
  dtTipBell: { txt: '+25% drive-thru pay' },
  chandelier: { txt: '+50% VIP tips' },
  franchiseArch: { txt: '+10% all prices & next shop', all: 0.10 },
  mobileShelf: { txt: 'Earns while you work', passive: 14 },
  courierBell: { txt: 'More delivery orders', passive: 16 },
  expressBoard: { txt: '+50% catering reward', cater: 0.5 },
  patioPlanterW: { txt: '+3% all prices', all: 0.03 },
  patioPlanterE: { txt: '+3% all prices', all: 0.03 },
  roasteryBaristaPad1: { txt: '+15% main brew speed', brewPrimary: 0.15 },
  roasteryBaristaPad2: { txt: '+15% main prices', primary: 0.15 },
  dessertBakerPad: { txt: '+15% side brew speed', brewSecondary: 0.15 },
  sunroomPlanter1: { txt: '+5% all prices', all: 0.05 },
  sunroomPlanter2: { txt: '+5% all prices', all: 0.05 },
  sunroomFountain: { txt: '+15% all prices', all: 0.15 },
  merchMugsShelf: { txt: 'Sells merch by itself', passive: 40 },
  merchBeansShelf: { txt: 'Sells merch by itself', passive: 50 },
  merchApparelRack: { txt: 'Sells merch by itself', passive: 60 },
  expressCourierPad1: { txt: 'Delivery income', passive: 65 },
  expressCourierPad2: { txt: 'Delivery income', passive: 75 },
  vipPrestigeStatue: { txt: '+20% VIP tips', vip: 0.2 },
  grandChandelier2: { txt: '+30% VIP tips', vip: 0.3 },
  empireCrownPad: { txt: '+50% all prices', all: 0.5 }
};

const SHOP_LOOKS = {
  coffee: { floor: 'planks', music: 0, tag: 'Espresso bar', machines: ['espresso', 'case', 'taps'] },
  icecream: { floor: 'checker', music: 1, tag: 'Dessert parlour', machines: ['softserve', 'waffle', 'tubs'] },
  pizza: { floor: 'checker', music: 2, tag: 'Wood-fired pizzeria', machines: ['dome', 'deck', 'deck'] },
  burger: { floor: 'checker', music: 3, tag: 'Classic diner', machines: ['grill', 'fryer', 'blender'] },
  bakery: { floor: 'parquet', music: 4, tag: 'French patisserie', machines: ['deck', 'case', 'case'] },
  sushi: { floor: 'tatami', music: 5, tag: 'Sushi bar', machines: ['neta', 'steamer', 'kettle'] },
  ramen: { floor: 'planks', music: 5, tag: 'Noodle house', machines: ['pots', 'steamer', 'pots'] },
  taco: { floor: 'talavera', music: 6, tag: 'Taqueria', machines: ['trompo', 'warmer', 'fryer'] },
  smoothie: { floor: 'terrazzo', music: 7, tag: 'Juice bar', machines: ['blender', 'tubs', 'blender'] }
};

const HATS = [
  { id: 'crown', name: 'Royal Crown', cost: 0, desc: 'Where it all began' },
  { id: 'cap', name: 'Barista Cap', cost: 150, desc: 'Shift-ready classic' },
  { id: 'beanie', name: 'Slouchy Beanie', cost: 400, desc: 'Third-wave approved' },
  { id: 'chef', name: "Chef's Toque", cost: 1200, desc: 'Yes, chef!' },
  { id: 'phones', name: 'Lo-Fi Headphones', cost: 3500, desc: 'Beats to brew to' },
  { id: 'cat', name: 'Cat Ears', cost: 9000, desc: 'Mocha approves' },
  { id: 'tophat', name: 'Velvet Top Hat', cost: 40000, desc: 'Tips itself' },
  { id: 'wizard', name: 'Bean Wizard', cost: 150000, desc: 'Conjures crema' }
];

const DAILY_REWARDS = [
  { cash: 1.0, label: 'Warm-up' }, { cash: 1.5, label: 'Regular' }, { cash: 2.2, label: 'Fresh batch' },
  { cash: 3.0, label: 'Double shot' }, { cash: 4.0, label: 'House blend' }, { cash: 5.5, label: 'Reserve' }, { cash: 10, label: 'Royal feast' }
];

const WHEEL = [
  { id: 'cash', w: 24, label: 'Cash', icon: 'cash', col: '#3fb56b', mult: 1 },
  { id: 'speed', w: 16, label: 'Speed', icon: 'bolt', col: '#3d8bd4', secs: 45 },
  { id: 'cash2', w: 14, label: 'Big cash', icon: 'cash', col: '#e8a21f', mult: 3 },
  { id: 'tips', w: 16, label: '2× tips', icon: 'star', col: '#d0568f', secs: 45 },
  { id: 'cash', w: 12, label: 'Cash', icon: 'cash', col: '#3fb56b', mult: 1.4 },
  { id: 'rush', w: 10, label: 'Rush', icon: 'flame', col: '#e2572f', secs: 30 },
  { id: 'xp', w: 10, label: 'XP', icon: 'crown', col: '#8a5fd3' },
  { id: 'jackpot', w: 3, label: 'JACKPOT', icon: 'gift', col: '#c98a12', mult: 12 }
];

ACHIEVEMENTS.push(
  { id: 'serve250', name: 'Neighbourhood Icon', icon: '🌆', desc: 'Serve 250 customers', reward: 1500, check: st => st.stats.serve >= 250 },
  { id: 'serve1000', name: 'Coffee Dynasty', icon: '🏛️', desc: 'Serve 1,000 customers', reward: 8000, check: st => st.stats.serve >= 1000 },
  { id: 'perfect25', name: 'Speed Demon', icon: '⏱️', desc: '25 perfect (fast) serves', reward: 300, check: st => (st.stats.perfect || 0) >= 25 },
  { id: 'fiveStar', name: 'Five-Star Service', icon: '🌟', desc: 'Reach a 4.8★ rating', reward: 900, check: st => (st.rep || 0) >= 4.8 },
  { id: 'cat5', name: 'Cat Person', icon: '🐈', desc: 'Pet Mocha 5 times', reward: 200, check: st => (st.stats.pets || 0) >= 5 },
  { id: 'combo15', name: 'Unstoppable', icon: '🌪️', desc: 'Hit a 15× serve combo', reward: 1200, check: st => (st.stats.maxCombo || 0) >= 15 },
  { id: 'cater1', name: 'Event Planner', icon: '🚐', desc: 'Finish a catering order', reward: 500, check: st => (st.stats.cater || 0) >= 1 },
  { id: 'shop2', name: 'Franchise Founder', icon: '🗺️', desc: 'Open a second shop', reward: 2000, check: () => SHOP_ORDER.filter(id => saveData.unlockedShops[id]).length >= 2 }
);

Object.entries({ barista: 6, cashier: 3, busser: 4, baker: 4 }).forEach(([role, max]) => { STAFF_ROLES.find(r => r.role === role).max = max; });
Object.assign(STAFF_ROLES.find(r => r.role === 'cashier'), { desc: 'Serves guests much faster at a register' });
Object.assign(STAFF_ROLES.find(r => r.role === 'barista'), { desc: 'Carries fresh orders to the counters' });
Object.assign(STAFF_ROLES.find(r => r.role === 'busser'), { desc: 'Wipes tables and picks up cash' });
Object.assign(STAFF_ROLES.find(r => r.role === 'baker'), { desc: 'Stocks sides and specialties first' });
Object.assign(STAFF_ROLES.find(r => r.role === 'window'), { desc: 'Runs the drive-thru window' });
Object.assign(STAFF_ROLES.find(r => r.role === 'vipHost'), { desc: 'VIPs tip 30% more' });
