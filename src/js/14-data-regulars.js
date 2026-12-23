// Named guests who drop by now and then. Each good visit earns a heart and the next part of their story.
const REGULARS = [
  { id: 'rosa', name: 'Nonna Rosa', item: 'secondary', hint: 'Lives just around the corner', when: () => true,
    look: { skin: '#f5c9a3', hair: 2, hairCol: '#d9d4cc', style: 'dress', top: '#8a4f7d', glasses: true },
    lines: ['Fifty years I baked for this street. Now I let you do it.', 'You kept my chair by the window. I noticed.', 'My grandson says order online. Then who do I gossip with?', 'That cat looks thin. I brought her half a sardine.', "Here's my shortbread recipe. Don't lose it, it's the only copy."] },
  { id: 'priya', name: 'Priya', item: 'primary', hint: 'Studying nearby', when: () => true,
    look: { skin: '#9c6440', hair: 3, hairCol: '#2b1a12', style: 'hoodie', top: '#2a9d8f', bottom: '#33415c', pack: true, top2: '#e9b44c', glasses: true },
    lines: ['Exam on Friday. I live here now.', 'Chapter nine makes sense after a second helping.', 'Someone left me an encouraging napkin. Was that you?', 'I passed! Ninety-one! I ran all the way here!', 'First pay from the clinic. Keep the change, I mean it.'] },
  { id: 'tom', name: 'Big Tom', item: 'primary', hint: 'An early bird: look for him before sunset', when: () => dayTime < 0.55,
    look: { skin: '#e6ae82', hair: 8, hairCol: '#7a4a26', style: 'tee', top: '#f07f2a', bottom: '#4b4a54', beard: true, hat: 'cap', hatCol: '#f5c026' },
    lines: ["Crew of six outside. I'm only buying for me. Don't tell them.", 'I laid the bricks on this corner, you know.', "Wobbly table by the door? Fixed it. You're welcome.", 'My little one drew your place. You have very big arms in it.', "Building another wing? I'll do it for free lunch."] },
  { id: 'zoe', name: 'Zoe Kickflip', item: 'secondary', hint: 'Rolls in from level 2', when: st => st.lvl >= 2,
    look: { skin: '#ffdcc0', hair: 7, hairCol: '#3f6f9e', style: 'hoodie', top: '#e2619f', bottom: '#2c3338', hat: 'beanie', hatCol: '#2f8f83' },
    lines: ['Skated here from the beach. Eleven minutes. New record.', 'Is the patio rail off limits? Asking for my board.', 'Ten minutes forty. I blame the hill.', 'Fell off. Worth it. Got anything cold for a knee?', 'Nine fifty-nine! I told them I trained on your food.'] },
  { id: 'mei', name: 'Mei', item: 'specialty', hint: 'Turns up when the lights come on', when: () => dayTime > 0.55,
    look: { skin: '#f5c9a3', hair: 1, hairCol: '#c85c8e', style: 'stripe', top: '#33415c', bottom: '#2c3338', hat: 'phones' },
    lines: ['I write songs at night. This corner has the best hum.', 'Your kitchen hums in B flat. Did you know?', "I borrowed your doorbell for a chorus. Hope that's fine.", 'Open mic went well. One person cried. It was my mum.', "The song's on the radio! It's called Corner Table."] },
  { id: 'salt', name: 'Captain Salt', item: 'primary', hint: 'Only comes ashore when it rains', when: () => Weather.raining,
    look: { skin: '#c98a5c', hair: 0, hairCol: '#d9d4cc', style: 'stripe', top: '#1f3a5f', bottom: '#22242e', beard: true, hat: 'cap', hatCol: '#1f2f52' },
    lines: ["Rain's only the sea visiting. Something warm, please.", 'Lost an umbrella to a gull today. Fair fight.', 'Forty years at sea and your floor still makes me sway.', "The gull brought the umbrella back. We're even.", 'I named the new boat after this place. She floats. Mostly.'] },
  { id: 'kit', name: 'Kit', item: 'secondary', hint: 'Mocha the cat has to like you first: pet her 3 times', when: () => SHOP_ORDER.reduce((n, id) => n + (saveData.shops[id].stats.pets || 0), 0) >= 3,
    look: { skin: '#74462b', hair: 6, hairCol: '#2b1a12', style: 'dress', top: '#e9b44c', hat: 'cat' },
    lines: ['Mocha told me about this place.', 'She says you give good chin scratches.', "She also says you're late with dinner.", "I can't really talk to cats. She just has an honest face.", "I painted her portrait. She walked across it. It's better now."] },
  { id: 'dot', name: 'Dot the Courier', item: 'primary', hint: 'Follows her nose to a drive-thru', when: st => !!st.unlockedPads.driveThruLane,
    look: { skin: '#e6ae82', hair: 3, hairCol: '#a5402a', style: 'shirt', top: '#d64545', bottom: '#33415c', pack: true, top2: '#d64545', hat: 'visor', hatCol: '#d64545' },
    lines: ['Twelve parcels left. Five minutes. Go.', 'I know every shortcut in town. They all pass your window.', 'Somebody posted a letter to "the cat". Here you go.', "Rode past four other places to get here. Don't tell them.", "Last parcel of the day. It's for you. Open it later."] },
  { id: 'marco', name: 'Chef Marco', item: 'secondary', hint: 'A rival who gets curious at level 5', when: st => st.lvl >= 5,
    look: { skin: '#f5c9a3', hair: 0, hairCol: '#2b1a12', style: 'shirt', top: '#f4f1ea', bottom: '#2c3338', beard: true, hat: 'chef' },
    lines: ["I'm not spying. I'm appreciating. With a notebook.", "Fine. It's good. Tell nobody I said so.", 'My customers keep leaving. I followed them. They came here.', "What is the secret? Butter? It's butter, isn't it.", 'I closed my place. Are you hiring? Asking for me.'] },
  { id: 'bloom', name: 'Professor Bloom', item: 'specialty', hint: 'Looking for a garden to sit in', when: st => !!st.unlockedPads.gardenWing,
    look: { skin: '#74462b', hair: 4, hairCol: '#d9d4cc', style: 'shirt', top: '#5aa469', bottom: '#7b5b45', glasses: true },
    lines: ['Is that a fiddle-leaf fig? Oh, you do have taste.', 'I talk to your plants. They speak highly of you.', "The fern wants more light. I'm only passing it on.", "A new orchid opened in my greenhouse. I'm naming it.", "It's official: the orchid is named after your café."] },
  { id: 'reginald', name: 'Sir Reginald', item: 'specialty', hint: 'Expects a VIP Lounge', when: st => !!st.unlockedPads.vipWing,
    look: { skin: '#ffdcc0', hair: 0, hairCol: '#5b5f66', style: 'suit', top: '#26443a', bottom: '#22242e', glasses: true, hat: 'tophat' },
    lines: ['I usually dine at the palace. The queue there is worse.', 'Splendid. I shall tell no one, to keep the tables free.', 'My butler has asked for your recipe. And your job.', 'I sat beside a builder called Tom. Marvellous fellow.', "I've sold the summer house. I was always here anyway."] },
  { id: 'luna', name: 'Luna Vex', item: 'specialty', hint: 'Strictly a creature of the night, from level 4', when: st => st.lvl >= 4 && dayTime > 0.76,
    look: { skin: '#ffdcc0', hair: 7, hairCol: '#2b1a12', style: 'dress', top: '#4a3578', hat: 'wizard' },
    lines: ["Don't mind the hat. It's load-bearing.", 'I read your tea leaves. They said "more tea".', 'Your cat and I have an understanding.', "I hexed your competitor's ice machine. Allegedly.", 'A small blessing on the till. No refunds.'] }
];
REGULARS.forEach(r => { r.look.key = 'reg-' + r.id; });
const MAX_HEARTS = 5, FRIEND_BONUS = 0.02;
const heartsOf = id => saveData.regulars[id] || 0;
const bestFriends = () => REGULARS.filter(r => heartsOf(r.id) >= MAX_HEARTS).length;

ACHIEVEMENTS.push(
  { id: 'reg1', name: 'The Usual?', icon: '👋', desc: 'Meet your first regular', reward: 120, check: () => REGULARS.some(r => heartsOf(r.id) > 0) },
  { id: 'friend1', name: 'Best Friends', icon: '💛', desc: 'Fill all 5 hearts with a regular', reward: 2500, check: () => bestFriends() >= 1 },
  { id: 'regAll', name: 'Everybody Knows Your Name', icon: '📖', desc: 'Meet all 12 regulars', reward: 6000, check: () => REGULARS.every(r => heartsOf(r.id) > 0) },
  { id: 'rain1', name: 'Singing in the Rain', icon: '☔', desc: 'Serve 20 guests while it rains', reward: 400, check: st => (st.stats.rain || 0) >= 20 },
  { id: 'photo1', name: 'Say Cheese', icon: '📸', desc: 'Take a photo of your café', reward: 150, check: st => (st.stats.photos || 0) >= 1 },
  { id: 'allShops', name: 'The Whole Empire', icon: '🌏', desc: 'Own all nine shops', reward: 50000, check: () => SHOP_ORDER.every(id => saveData.unlockedShops[id]) }
);
