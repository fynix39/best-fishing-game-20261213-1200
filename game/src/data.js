// The living catalogue of Port Sable: species, spots, contracts, gear, people.
// Every entry is named and placed so the harbour reads as a real town, not a menu.

export const SPOTS = [
  { id: 'pier', name: 'Sable Pier', short: 'PIER', depth: 'deep channel', tint: '#1d6f8e' },
  { id: 'kelp', name: 'Kelp Steps', short: 'KELP', depth: 'kelp beds', tint: '#1a7a63' },
  { id: 'shoal', name: 'Lantern Shoal', short: 'SHOAL', depth: 'bright shallows', tint: '#2a8fa8' },
  { id: 'dock', name: 'Gullmarket Dock', short: 'DOCK', depth: 'market runoff', tint: '#256b7d' },
];

// fight: surge rhythm the player must read — calm, darting, bulldog, leaper, royal.
export const SPECIES = [
  { id: 'sprat', name: 'Copper Sprat', spots: ['pier', 'dock'], tide: 'any', weather: 'any', kg: [0.2, 0.8], coins: 14, fight: 'calm', body: '#c97b3d', fin: '#8a4d1f', belly: '#f2d5a7', rarity: 'common' },
  { id: 'mullet', name: 'Harbour Mullet', spots: ['dock', 'pier'], tide: 'rising', weather: 'any', kg: [0.6, 2.2], coins: 22, fight: 'darting', body: '#7d93a8', fin: '#4a6076', belly: '#dfe9f0', rarity: 'common' },
  { id: 'wrasse', name: 'Kelp Wrasse', spots: ['kelp'], tide: 'any', weather: 'calm', kg: [0.5, 1.9], coins: 30, fight: 'darting', body: '#2e9e6b', fin: '#17603d', belly: '#cdeec9', rarity: 'common' },
  { id: 'bream', name: 'Lantern Bream', spots: ['shoal', 'pier'], tide: 'high', weather: 'any', kg: [0.8, 3.0], coins: 38, fight: 'calm', body: '#d9b84a', fin: '#9a7a1e', belly: '#fdf0c0', rarity: 'common' },
  { id: 'sole', name: 'Sable Sole', spots: ['shoal'], tide: 'falling', weather: 'any', kg: [0.7, 2.6], coins: 44, fight: 'bulldog', body: '#8a6b4a', fin: '#5d4429', belly: '#e8dcc4', rarity: 'uncommon' },
  { id: 'mackerel', name: 'Storm Mackerel', spots: ['pier', 'shoal'], tide: 'any', weather: 'squall', kg: [0.9, 3.4], coins: 52, fight: 'darting', body: '#3d7ea6', fin: '#1e4d6b', belly: '#cfe8f5', rarity: 'uncommon' },
  { id: 'eel', name: 'Glass Eel', spots: ['kelp', 'dock'], tide: 'low', weather: 'rain', kg: [0.4, 1.6], coins: 66, fight: 'darting', body: '#b9d6c9', fin: '#6f9c88', belly: '#f4fbf7', rarity: 'uncommon' },
  { id: 'bass', name: 'Breakwater Bass', spots: ['pier'], tide: 'rising', weather: 'breeze', kg: [1.8, 6.5], coins: 78, fight: 'bulldog', body: '#5b7d8c', fin: '#314a57', belly: '#e6eef2', rarity: 'uncommon' },
  { id: 'koi', name: 'Ember Koi', spots: ['shoal'], tide: 'high', weather: 'golden', kg: [1.2, 4.8], coins: 120, fight: 'leaper', body: '#e2603a', fin: '#a53a1c', belly: '#ffe3c2', rarity: 'rare' },
  { id: 'ray', name: 'Velvet Ray', spots: ['kelp', 'shoal'], tide: 'falling', weather: 'calm', kg: [2.5, 9.0], coins: 135, fight: 'bulldog', body: '#6b5b8e', fin: '#42365e', belly: '#d9d2ee', rarity: 'rare' },
  { id: 'tuna', name: 'Gullmarket Tuna', spots: ['dock', 'pier'], tide: 'any', weather: 'breeze', kg: [4.0, 14.0], coins: 160, fight: 'leaper', body: '#2e5f8a', fin: '#173d5c', belly: '#d7ecfa', rarity: 'rare' },
  { id: 'mooncarp', name: 'Gilded Mooncarp', spots: ['shoal', 'kelp'], tide: 'high', weather: 'rain', kg: [2.2, 7.5], coins: 240, fight: 'royal', body: '#e8c33c', fin: '#b8860b', belly: '#fff6d5', rarity: 'legendary' },
  { id: 'ghost', name: 'Pale Ghostfish', spots: ['kelp'], tide: 'low', weather: 'squall', kg: [1.0, 3.8], coins: 280, fight: 'royal', body: '#dfe8ee', fin: '#9db4c4', belly: '#ffffff', rarity: 'legendary' },
  { id: 'king', name: 'King of the Ledger', spots: ['pier', 'dock'], tide: 'rising', weather: 'golden', kg: [6.0, 18.0], coins: 420, fight: 'royal', body: '#7a2e4d', fin: '#4d1a30', belly: '#f3d9e4', rarity: 'legendary' },
];

export const WEATHERS = [
  { id: 'calm', name: 'Glass Calm', note: 'kelp fish rise', bite: 1.0 },
  { id: 'breeze', name: 'Trade Breeze', note: 'bass & tuna run', bite: 1.15 },
  { id: 'rain', name: 'Silver Rain', note: 'mooncarp stirring', bite: 1.3 },
  { id: 'squall', name: 'Rain Squall', note: 'rare fish rising!', bite: 1.45 },
  { id: 'golden', name: 'Golden Hour', note: 'ember koi glow', bite: 1.25 },
];

export const CONTRACTS = [
  { id: 'c1', who: 'Chef Marisol Vane', title: "Marisol's Supper Service", want: 'bream', count: 2, minKg: 0, pay: 140, due: '14:00' },
  { id: 'c2', who: 'Old Tam', title: "Tam's Specimen Jar", want: 'eel', count: 1, minKg: 0.8, pay: 180, due: '16:00' },
  { id: 'c3', who: 'Ines Quill, critic', title: "The Critic's Tasting", want: 'bass', count: 1, minKg: 3, pay: 260, due: '18:00' },
  { id: 'c4', who: 'Pip of the Pier', title: "Pip's Bucket Brigade", want: 'sprat', count: 4, minKg: 0, pay: 120, due: '12:00' },
  { id: 'c5', who: 'Chef Marisol Vane', title: 'Kelp-Butter Wrasse Night', want: 'wrasse', count: 3, minKg: 0, pay: 210, due: '17:00' },
  { id: 'c6', who: 'Harbourmaster Odo', title: 'Storm Watch Provisions', want: 'mackerel', count: 2, minKg: 1.5, pay: 240, due: '15:00' },
  { id: 'c7', who: 'Old Tam', title: 'A Ray for the Museum', want: 'ray', count: 1, minKg: 4, pay: 380, due: '19:00' },
  { id: 'c8', who: 'Ines Quill, critic', title: 'Golden Hour, Gilded', want: 'mooncarp', count: 1, minKg: 0, pay: 650, due: '20:00' },
  { id: 'c9', who: 'Gullmarket Guild', title: 'Tuna for the Auction Bell', want: 'tuna', count: 1, minKg: 6, pay: 520, due: '19:30' },
  { id: 'c10', who: 'Pip of the Pier', title: "Pip's Solemn Sole", want: 'sole', count: 2, minKg: 0, pay: 190, due: '18:30' },
];

export const UPGRADES = [
  { id: 'rod2', name: 'Ashwood Rod', desc: '+25% reel speed', cost: 180, slot: 'rod' },
  { id: 'rod3', name: 'Ledgerline Rod', desc: '+55% reel, softer surges', cost: 460, slot: 'rod' },
  { id: 'line2', name: 'Braided Line', desc: 'tension limit +30', cost: 150, slot: 'line' },
  { id: 'line3', name: 'Harbourmaster Line', desc: 'tension limit +65', cost: 380, slot: 'line' },
  { id: 'bait2', name: 'Silver Rain Bait', desc: 'bites 35% sooner', cost: 140, slot: 'bait' },
  { id: 'bait3', name: 'Moonmoth Lure', desc: 'rare fish notice you', cost: 420, slot: 'bait' },
  { id: 'creel', name: 'Iced Creel', desc: 'catches worth +20%', cost: 260, slot: 'creel' },
  { id: 'lantern', name: 'Storm Lantern', desc: 'bite window +60%', cost: 200, slot: 'lantern' },
];

export const PEOPLE = {
  marisol: { name: 'Chef Marisol Vane', role: 'Gullmarket kitchen', coat: '#b03a48', skin: '#c98a5e', hair: '#2b1a12' },
  tam: { name: 'Old Tam', role: 'specimen collector', coat: '#3d6b5e', skin: '#d9a878', hair: '#e8e4da' },
  ines: { name: 'Ines Quill', role: 'harbour food critic', coat: '#4a3d7a', skin: '#e8bfa0', hair: '#14101f' },
  pip: { name: 'Pip of the Pier', role: 'bucket brigade', coat: '#d9a03c', skin: '#a86b42', hair: '#1c120a' },
  odo: { name: 'Harbourmaster Odo', role: 'tide ledger keeper', coat: '#2e4a63', skin: '#8a5a3d', hair: '#d8d2c4' },
};

export const LINES = {
  bite: ['Pip: "Now! Now! Strike now!"', 'Odo: "The ledger notes a nibble."'],
  snap: ['Tam: "The one that got away grows yearly."', 'Pip: "Oof. The gulls are laughing."'],
  rare: ['Ines: "Oh. Oh my. Keep your nerve."', 'Marisol: "That one sings in butter."'],
  contract: ['Marisol: "Port Sable eats well tonight."', 'Odo: "Stamped, sealed, entered."', 'Ines: "A column is forming in my mind."'],
  weather: ['Odo: "Weather turns; so do the fish."', 'Tam: "Squall fish bite like gossip."'],
};
