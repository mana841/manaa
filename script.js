/* ====================================================
   LUXE BOOTH — Premium Korean Photo Booth
   script.js — Full Interactive Logic
   ==================================================== */

'use strict';

/* ============ STATE ============ */
const STATE = {
  stream: null,
  mirrored: true,
  isShooting: false,
  countdownSeconds: 3,
  selectedLayout: 0,
  selectedFrame: 0,
  selectedFilter: 'none',
  shots: [],
  gallery: [],
  stickers: [],
  textItems: [],
  currentGalleryImg: null,
  currentGalleryIndex: -1,
  musicPlaying: false,
  currentTrack: 0,
  editorState: {
    brightness: 0, contrast: 0, saturation: 0,
    warmth: 0, blur: 0, vignette: 0,
    rotation: 0, flipH: false, flipV: false,
    filter: 'none', imageData: null
  },
  stickerDragging: null,
  activeStickerCat: 'all',
  activeFrameCat: 'all',
  printSize: 'strip'
};

/* ============ DATA: LAYOUTS ============ */
const LAYOUTS = [
  { name: 'Classic Strip', shots: 4, cols: 1, rows: 4, w: 1, h: 4, label: '4V' },
  { name: 'Korean Duo', shots: 2, cols: 1, rows: 2, w: 1, h: 2, label: '2V' },
  { name: 'Portrait 3', shots: 3, cols: 1, rows: 3, w: 1, h: 3, label: '3V' },
  { name: 'Square 4', shots: 4, cols: 2, rows: 2, w: 2, h: 2, label: '2x2' },
  { name: 'Instagram 6', shots: 6, cols: 2, rows: 3, w: 2, h: 3, label: '2x3' },
  { name: 'Wedding 2', shots: 2, cols: 2, rows: 1, w: 2, h: 1, label: '2H' },
  { name: 'Family 8', shots: 8, cols: 2, rows: 4, w: 2, h: 4, label: '2x4' },
  { name: 'Event 6', shots: 6, cols: 3, rows: 2, w: 3, h: 2, label: '3x2' },
  { name: 'Magazine 4', shots: 4, cols: 2, rows: 2, w: 2, h: 2, label: 'MAG' },
  { name: 'Polaroid 3', shots: 3, cols: 3, rows: 1, w: 3, h: 1, label: '3H' },
  { name: 'Wide Strip', shots: 3, cols: 1, rows: 3, w: 1, h: 3, label: 'WS' },
  { name: 'Big Square', shots: 1, cols: 1, rows: 1, w: 1, h: 1, label: '1x1' },
  { name: 'Trio H', shots: 3, cols: 3, rows: 1, w: 3, h: 1, label: '3H' },
  { name: 'Quad H', shots: 4, cols: 4, rows: 1, w: 4, h: 1, label: '4H' },
  { name: 'Grid 9', shots: 9, cols: 3, rows: 3, w: 3, h: 3, label: '3x3' },
  { name: 'Portrait 5', shots: 5, cols: 1, rows: 5, w: 1, h: 5, label: '5V' },
  { name: 'Mix 6', shots: 6, cols: 2, rows: 3, w: 2, h: 3, label: 'MIX' },
  { name: 'Cinematic', shots: 2, cols: 1, rows: 2, w: 1, h: 2, label: 'CIN' },
  { name: 'Diptych', shots: 2, cols: 2, rows: 1, w: 2, h: 1, label: 'DIP' },
  { name: 'Story 3', shots: 3, cols: 1, rows: 3, w: 1, h: 3, label: 'STR' }
];

/* ============ DATA: FRAMES ============ */
const FRAME_CATEGORIES = ['all', 'Korean', 'Luxury', 'Wedding', 'Birthday', 'Graduation', 'Aesthetic', 'Anime', 'Retro', 'Modern', 'Cute', 'Seasonal'];

const FRAMES = [
  // Korean Style
  { id: 0, name: 'K-Pop Idol', cat: 'Korean', style: { border: 12, color: '#ff69b4', bg: 'linear-gradient(135deg, #ff69b4, #da70d6)', corner: '★', accent: '#fff', topText: '✦ K-POP ✦', bottomText: '아이돌 포토부스' } },
  { id: 1, name: 'Cute Bunny', cat: 'Korean', style: { border: 10, color: '#ffb6c1', bg: 'linear-gradient(135deg, #ffe4e1, #ffb6c1)', corner: '🐰', accent: '#ff9fb2', topText: '귀여운 토끼', bottomText: '♡ Cute Booth ♡' } },
  { id: 2, name: 'Soft Pink', cat: 'Korean', style: { border: 8, color: '#f9a8d4', bg: 'linear-gradient(135deg, #fce7f3, #f9a8d4)', corner: '♡', accent: '#ec4899', topText: 'Soft & Pretty', bottomText: '✿ Photo Booth ✿' } },
  { id: 3, name: 'Seoul Neon', cat: 'Korean', style: { border: 14, color: '#a78bfa', bg: 'linear-gradient(135deg, #1e1b4b, #312e81)', corner: '✦', accent: '#7c3aed', topText: '서울 네온 스튜디오', bottomText: 'SEOUL NEON' } },
  { id: 4, name: 'Idol Stage', cat: 'Korean', style: { border: 12, color: '#fbbf24', bg: 'linear-gradient(135deg, #1c1917, #292524)', corner: '★', accent: '#f59e0b', topText: '★ IDOL STAGE ★', bottomText: '포토부스' } },
  // Luxury
  { id: 5, name: 'Gold Elite', cat: 'Luxury', style: { border: 16, color: '#d4af37', bg: 'linear-gradient(135deg, #0a0a0a, #1a1a1a)', corner: '◆', accent: '#ffd700', topText: '✦ LUXE STUDIO ✦', bottomText: 'Premium Gold' } },
  { id: 6, name: 'Black Gold', cat: 'Luxury', style: { border: 14, color: '#b8860b', bg: 'linear-gradient(135deg, #000000, #0d0d0d)', corner: '◈', accent: '#daa520', topText: 'BLACK GOLD', bottomText: 'Exclusive Edition' } },
  { id: 7, name: 'Diamond', cat: 'Luxury', style: { border: 18, color: '#b9f2ff', bg: 'linear-gradient(135deg, #0f172a, #1e3a5f)', corner: '◇', accent: '#38bdf8', topText: '◇ DIAMOND ◇', bottomText: 'Premium Experience' } },
  { id: 8, name: 'Silver Premium', cat: 'Luxury', style: { border: 12, color: '#c0c0c0', bg: 'linear-gradient(135deg, #1c1c1c, #2d2d2d)', corner: '✦', accent: '#e8e8e8', topText: 'PREMIUM SILVER', bottomText: 'Elite Collection' } },
  { id: 9, name: 'Rose Gold', cat: 'Luxury', style: { border: 14, color: '#e8a0a0', bg: 'linear-gradient(135deg, #1a0a0a, #2d1515)', corner: '♛', accent: '#e8a0a0', topText: '♛ ROSE GOLD ♛', bottomText: 'Luxury Booth' } },
  // Wedding
  { id: 10, name: 'Elegant White', cat: 'Wedding', style: { border: 16, color: '#f0e6d3', bg: 'linear-gradient(135deg, #fff8f0, #faebd7)', corner: '❦', accent: '#c9a96e', topText: 'Mr. & Mrs.', bottomText: '❦ Forever Together ❦' } },
  { id: 11, name: 'Floral Love', cat: 'Wedding', style: { border: 10, color: '#f9a8d4', bg: 'linear-gradient(135deg, #fdf2f8, #fce7f3)', corner: '🌸', accent: '#db2777', topText: '🌸 Wedding Day 🌸', bottomText: 'Love Story' } },
  { id: 12, name: 'Romantic', cat: 'Wedding', style: { border: 12, color: '#dc2626', bg: 'linear-gradient(135deg, #1c0505, #2d0f0f)', corner: '♥', accent: '#ef4444', topText: '♥ ROMANTIC ♥', bottomText: 'Our Love Story' } },
  // Birthday
  { id: 13, name: 'Party Time', cat: 'Birthday', style: { border: 12, color: '#f59e0b', bg: 'linear-gradient(135deg, #1c1005, #2d1a0a)', corner: '🎉', accent: '#fbbf24', topText: '🎉 HAPPY BIRTHDAY 🎉', bottomText: 'Celebration Booth' } },
  { id: 14, name: 'Balloon', cat: 'Birthday', style: { border: 10, color: '#06b6d4', bg: 'linear-gradient(135deg, #0c1a2e, #0f2d4a)', corner: '🎈', accent: '#67e8f9', topText: '🎈 Birthday Party 🎈', bottomText: 'Make a Wish!' } },
  { id: 15, name: 'Cake Frame', cat: 'Birthday', style: { border: 14, color: '#f472b6', bg: 'linear-gradient(135deg, #1a0a14, #2d1020)', corner: '🎂', accent: '#f9a8d4', topText: '🎂 Birthday Cake 🎂', bottomText: 'Sweet Memories' } },
  // Graduation
  { id: 16, name: 'University', cat: 'Graduation', style: { border: 14, color: '#1d4ed8', bg: 'linear-gradient(135deg, #0a0f1a, #0f1e3d)', corner: '🎓', accent: '#60a5fa', topText: '🎓 GRADUATION', bottomText: 'Class of 2025' } },
  { id: 17, name: 'Achievement', cat: 'Graduation', style: { border: 16, color: '#d4af37', bg: 'linear-gradient(135deg, #0a0805, #1a1405)', corner: '★', accent: '#ffd700', topText: '★ ACHIEVEMENT ★', bottomText: 'Congratulations!' } },
  // Aesthetic
  { id: 18, name: 'Minimal Clean', cat: 'Aesthetic', style: { border: 6, color: '#e5e5e5', bg: '#f5f5f5', corner: '·', accent: '#333', topText: 'minimal', bottomText: 'aesthetic' } },
  { id: 19, name: 'Beige Latte', cat: 'Aesthetic', style: { border: 8, color: '#d2b48c', bg: 'linear-gradient(135deg, #f5f0e8, #ede0d0)', corner: '◦', accent: '#8b6914', topText: 'latte aesthetic', bottomText: '☕ cozy vibes' } },
  { id: 20, name: 'Earth Tone', cat: 'Aesthetic', style: { border: 10, color: '#8b6914', bg: 'linear-gradient(135deg, #1a1206, #2d1e08)', corner: '○', accent: '#d2a96e', topText: 'Earth & Soul', bottomText: 'Natural Beauty' } },
  // Anime
  { id: 21, name: 'Sakura Blossom', cat: 'Anime', style: { border: 10, color: '#ffb7c5', bg: 'linear-gradient(135deg, #fff0f3, #ffe4eb)', corner: '🌸', accent: '#ff69b4', topText: '🌸 さくら 🌸', bottomText: 'Sakura Studio' } },
  { id: 22, name: 'Japanese Style', cat: 'Anime', style: { border: 12, color: '#dc2626', bg: 'linear-gradient(135deg, #fefce8, #fef3c7)', corner: '⛩', accent: '#b91c1c', topText: '日本スタイル', bottomText: '写真ブース' } },
  // Retro
  { id: 23, name: 'Vintage Film', cat: 'Retro', style: { border: 8, color: '#a0825a', bg: 'linear-gradient(135deg, #1a1108, #2d1e0a)', corner: '▣', accent: '#c8a96e', topText: 'KODAK ■■■', bottomText: 'Vintage Film 1985' } },
  { id: 24, name: 'Polaroid', cat: 'Retro', style: { border: 6, color: '#e5e5e5', bg: '#fffef0', corner: '□', accent: '#888', topText: 'POLAROID', bottomText: '■ Instant Camera' } },
  // Modern
  { id: 25, name: 'Neon Electric', cat: 'Modern', style: { border: 14, color: '#7c3aed', bg: 'linear-gradient(135deg, #0d0014, #1a0028)', corner: '⚡', accent: '#a855f7', topText: '⚡ NEON ELECTRIC ⚡', bottomText: 'Powered by Light' } },
  { id: 26, name: 'Cyberpunk', cat: 'Modern', style: { border: 16, color: '#00fff5', bg: 'linear-gradient(135deg, #000510, #001525)', corner: '◈', accent: '#ff0080', topText: 'CYBER//PUNK', bottomText: '2077 Photo Studio' } },
  { id: 27, name: 'Futuristic', cat: 'Modern', style: { border: 12, color: '#38bdf8', bg: 'linear-gradient(135deg, #020b18, #041c3a)', corner: '◎', accent: '#0ea5e9', topText: 'FUTURE LAB', bottomText: 'Next Gen Studio' } },
  // Cute
  { id: 28, name: 'Teddy Bear', cat: 'Cute', style: { border: 10, color: '#c8914a', bg: 'linear-gradient(135deg, #fff3e6, #ffe4c4)', corner: '🐻', accent: '#8b4513', topText: '🐻 Teddy Bear 🐻', bottomText: 'Soft & Cozy' } },
  { id: 29, name: 'Bunny Love', cat: 'Cute', style: { border: 8, color: '#ffb6c1', bg: 'linear-gradient(135deg, #fff0f3, #ffd6e0)', corner: '🐰', accent: '#ff69b4', topText: '🐰 Bunny Love 🐰', bottomText: 'So Cute!' } },
  { id: 30, name: 'Cat Theme', cat: 'Cute', style: { border: 10, color: '#f5c842', bg: 'linear-gradient(135deg, #1a1a05, #2d2d08)', corner: '🐱', accent: '#f5c842', topText: '🐱 Nyan Booth 🐱', bottomText: 'Meow~' } },
  // Seasonal
  { id: 31, name: 'Christmas', cat: 'Seasonal', style: { border: 14, color: '#dc2626', bg: 'linear-gradient(135deg, #0a1a0a, #0f2d0f)', corner: '🎄', accent: '#22c55e', topText: '🎄 Merry Christmas 🎄', bottomText: 'Season\'s Greetings' } },
  { id: 32, name: 'Halloween', cat: 'Seasonal', style: { border: 12, color: '#f97316', bg: 'linear-gradient(135deg, #0a0a00, #1a0f00)', corner: '🎃', accent: '#fb923c', topText: '🎃 Happy Halloween 🎃', bottomText: 'Trick or Treat!' } },
  { id: 33, name: 'Valentine', cat: 'Seasonal', style: { border: 12, color: '#ef4444', bg: 'linear-gradient(135deg, #1a0505, #2d0a0a)', corner: '❤️', accent: '#f87171', topText: '❤️ Happy Valentine ❤️', bottomText: 'Love is in the Air' } },
  { id: 34, name: 'New Year', cat: 'Seasonal', style: { border: 14, color: '#d4af37', bg: 'linear-gradient(135deg, #05050a, #0d0d1a)', corner: '🎆', accent: '#fbbf24', topText: '🎆 Happy New Year! 🎆', bottomText: '새해 복 많이 받으세요' } },
  // Extra frames to reach 50+
  { id: 35, name: 'Rainbow', cat: 'Modern', style: { border: 12, color: '#f59e0b', bg: 'linear-gradient(135deg, #0f0a1a, #1a0f2d)', corner: '🌈', accent: '#a855f7', topText: '🌈 Rainbow Studio 🌈', bottomText: 'Colors of Life' } },
  { id: 36, name: 'Pastel Dream', cat: 'Aesthetic', style: { border: 8, color: '#c4b5fd', bg: 'linear-gradient(135deg, #fdf4ff, #fce7f3)', corner: '✿', accent: '#a78bfa', topText: '✿ Pastel Dream ✿', bottomText: 'dreamy vibes' } },
  { id: 37, name: 'Dark Academia', cat: 'Aesthetic', style: { border: 10, color: '#92400e', bg: 'linear-gradient(135deg, #0f0a05, #1a1005)', corner: '📚', accent: '#b45309', topText: '📚 Dark Academia', bottomText: 'Knowledge & Art' } },
  { id: 38, name: 'Spring Garden', cat: 'Seasonal', style: { border: 10, color: '#4ade80', bg: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', corner: '🌻', accent: '#16a34a', topText: '🌻 Spring Garden 🌻', bottomText: 'Bloom & Blossom' } },
  { id: 39, name: 'Summer Vibes', cat: 'Seasonal', style: { border: 10, color: '#fbbf24', bg: 'linear-gradient(135deg, #fffbeb, #fef3c7)', corner: '☀️', accent: '#d97706', topText: '☀️ Summer Vibes ☀️', bottomText: 'Sun-kissed Moments' } },
  { id: 40, name: 'Space Galaxy', cat: 'Modern', style: { border: 16, color: '#818cf8', bg: 'linear-gradient(135deg, #000000, #0d0428)', corner: '✦', accent: '#6366f1', topText: '✦ SPACE GALAXY ✦', bottomText: 'Into the Universe' } },
  { id: 41, name: 'Ocean Blue', cat: 'Aesthetic', style: { border: 12, color: '#0ea5e9', bg: 'linear-gradient(135deg, #0c1a2e, #0f2d4a)', corner: '🌊', accent: '#38bdf8', topText: '🌊 Ocean Blue 🌊', bottomText: 'Deep Sea Studio' } },
  { id: 42, name: 'Forest Green', cat: 'Aesthetic', style: { border: 10, color: '#4ade80', bg: 'linear-gradient(135deg, #052005, #0a3d0a)', corner: '🌿', accent: '#22c55e', topText: '🌿 Forest Escape', bottomText: 'Nature\'s Studio' } },
  { id: 43, name: 'Midnight City', cat: 'Modern', style: { border: 14, color: '#60a5fa', bg: 'linear-gradient(135deg, #020409, #050d1a)', corner: '🌃', accent: '#3b82f6', topText: '🌃 MIDNIGHT CITY', bottomText: 'City Lights Studio' } },
  { id: 44, name: 'Lavender', cat: 'Cute', style: { border: 8, color: '#c4b5fd', bg: 'linear-gradient(135deg, #f5f3ff, #ede9fe)', corner: '💜', accent: '#8b5cf6', topText: '💜 Lavender Fields 💜', bottomText: 'Purple Haze' } },
  { id: 45, name: 'Cherry Blossom', cat: 'Anime', style: { border: 10, color: '#fda4af', bg: 'linear-gradient(135deg, #fff1f2, #ffe4e6)', corner: '🌺', accent: '#e11d48', topText: '🌺 Cherry Blossom 🌺', bottomText: '桜の季節' } },
  { id: 46, name: 'Sunset', cat: 'Aesthetic', style: { border: 12, color: '#f97316', bg: 'linear-gradient(135deg, #1a0505, #2d1005)', corner: '🌅', accent: '#fb923c', topText: '🌅 Golden Sunset', bottomText: 'Magic Hour Studio' } },
  { id: 47, name: 'Glitter', cat: 'Modern', style: { border: 14, color: '#fde68a', bg: 'linear-gradient(135deg, #1a1205, #2d1e08)', corner: '✨', accent: '#fbbf24', topText: '✨ GLITTER BOOTH ✨', bottomText: 'Sparkle & Shine' } },
  { id: 48, name: 'Holographic', cat: 'Modern', style: { border: 16, color: '#a5f3fc', bg: 'linear-gradient(135deg, #0a1a2e, #1a0a2e)', corner: '⬡', accent: '#22d3ee', topText: '⬡ HOLOGRAPHIC ⬡', bottomText: 'Prism Studio' } },
  { id: 49, name: 'Vintage Rose', cat: 'Retro', style: { border: 10, color: '#e8a0a0', bg: 'linear-gradient(135deg, #1a0a0a, #2d1010)', corner: '🥀', accent: '#d9534f', topText: '🥀 Vintage Rose', bottomText: 'Timeless Beauty' } },
  { id: 50, name: 'Studio Pro', cat: 'Modern', style: { border: 6, color: '#ffffff', bg: 'linear-gradient(135deg, #111111, #222222)', corner: '◉', accent: '#ffffff', topText: 'STUDIO PRO', bottomText: 'Professional Series' } }
];

/* ============ DATA: FILTERS ============ */
const FILTERS = [
  { id: 'none', name: 'Natural', css: '' },
  { id: 'vintage', name: 'Vintage', css: 'sepia(0.5) contrast(1.1) brightness(0.9)' },
  { id: 'retro', name: 'Retro', css: 'sepia(0.3) hue-rotate(10deg) saturate(1.4)' },
  { id: 'korean', name: 'Korean', css: 'brightness(1.1) contrast(0.95) saturate(1.2)' },
  { id: 'warm', name: 'Warm', css: 'sepia(0.2) brightness(1.05) saturate(1.3) hue-rotate(-10deg)' },
  { id: 'cool', name: 'Cool', css: 'brightness(1.05) saturate(0.9) hue-rotate(20deg)' },
  { id: 'bw', name: 'B&W', css: 'grayscale(1)' },
  { id: 'film', name: 'Film', css: 'sepia(0.4) contrast(1.2) brightness(0.95) saturate(0.8)' },
  { id: 'moody', name: 'Moody', css: 'brightness(0.85) contrast(1.2) saturate(0.7)' },
  { id: 'cinematic', name: 'Cinematic', css: 'contrast(1.15) brightness(0.92) saturate(0.85) hue-rotate(-5deg)' },
  { id: 'vivid', name: 'Vivid', css: 'saturate(1.8) contrast(1.1)' },
  { id: 'pastel', name: 'Pastel', css: 'brightness(1.15) saturate(0.7) contrast(0.85)' },
  { id: 'dramatic', name: 'Dramatic', css: 'contrast(1.4) brightness(0.8) saturate(1.1)' },
  { id: 'dreamy', name: 'Dreamy', css: 'brightness(1.1) saturate(1.3) contrast(0.9) blur(0.5px)' },
  { id: 'fade', name: 'Fade', css: 'brightness(1.1) contrast(0.85) saturate(0.8)' },
  { id: 'golden', name: 'Golden', css: 'sepia(0.6) brightness(1.1) contrast(1.05) hue-rotate(-15deg)' },
  { id: 'neon', name: 'Neon', css: 'saturate(2) contrast(1.3) brightness(0.9)' },
  { id: 'matte', name: 'Matte', css: 'contrast(0.85) saturate(0.7) brightness(1.05)' },
  { id: 'chrome', name: 'Chrome', css: 'saturate(0.5) contrast(1.3) brightness(1.05)' },
  { id: 'haze', name: 'Haze', css: 'brightness(1.2) contrast(0.8) saturate(0.9) blur(0.3px)' }
];

/* ============ DATA: STICKERS ============ */
const STICKER_CATS = {
  all: ['😍', '😊', '🥰', '😎', '🤩', '😂', '❤️', '💕', '💖', '💗', '💝', '🌸', '🌺', '🌹', '✨', '⭐', '🌟', '💫', '🎉', '🎊', '🎈', '🎀', '🎁', '🎂', '🍰', '🧁', '🌈', '☀️', '🦋', '🌙', '⚡', '🔥', '💧', '🌿', '🍀', '🦄', '🐱', '🐰', '🐻', '🦊', '🐼', '🐸', '🎵', '🎶', '💃', '👑', '💎', '🏆', '🌟', '✌️', '🤞', '💪', '👏', '🙌', '🤙', '💅', '🫶', '🤍', '🖤', '💛', '💙', '💚', '💜', '🧡', '❤️‍🔥', '🌊', '🏖️', '🌴', '🍃', '🌻', '🌷', '🍓', '🍒', '🍑', '🍭', '🍬', '🍫', '☕', '🧋', '🍵', '🦩', '🦚', '🦜', '🦢', '🐝', '🌼', '🌾', '🍁', '🎃', '🎄', '🎆', '🎇', '🎑', '🎋', '🎍', '🎎'],
  emoji: ['😍', '😊', '🥰', '😎', '🤩', '😂', '🤣', '😭', '😱', '🥹', '🫶', '👋', '✌️', '🤞', '💪', '👑', '💅', '🙌', '👏', '🤙'],
  love: ['❤️', '💕', '💖', '💗', '💝', '💓', '💞', '💘', '💟', '❤️‍🔥', '🩷', '🫀', '💌', '💋', '💏', '💑', '🌹', '🌷'],
  kawaii: ['🌸', '🍡', '🧸', '🎀', '🐱', '🐰', '🐻', '🦊', '🐼', '🐸', '🦄', '🌈', '⭐', '✨', '🍭', '🍬', '🍭', '🎮', '👾'],
  celebration: ['🎉', '🎊', '🎈', '🎁', '🎂', '🍰', '🧁', '🥂', '🍾', '🎆', '🎇', '🏆', '🥇', '🎖️', '🎗️', '🎓', '🥳'],
  korean: ['🇰🇷', '💜', '✨', '🌸', '⭐', '🎵', '💃', '🎤', '🎧', '💫', '🌟', '💝', '🎀', '🎭', '🦋', '🌺']
};

/* ============ DATA: MUSIC TRACKS ============ */
const MUSIC_TRACKS = [
  { name: '🎵 K-Pop Vibe', cat: 'K-Pop', freq: [440, 550, 660] },
  { name: '☕ LoFi Study', cat: 'LoFi', freq: [220, 330, 440] },
  { name: '🎷 Smooth Jazz', cat: 'Jazz', freq: [330, 415, 523] },
  { name: '🌊 Chill Wave', cat: 'Chill', freq: [261, 329, 392] },
  { name: '🌸 Korean Ballad', cat: 'K-Pop', freq: [392, 494, 587] },
  { name: '🎹 Dreamy Piano', cat: 'Chill', freq: [523, 659, 784] }
];

/* ============ AUDIO CONTEXT ============ */
let audioCtx = null;
let musicOscillators = [];

function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playBeep(freq = 800, duration = 0.1, type = 'sine') {
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch(e) {}
}

function playCountdownBeep(n) {
  if (n > 0) playBeep(n === 1 ? 1200 : 800, 0.15);
  else playBeep(1400, 0.3, 'square');
}

function playShutterSound() {
  try {
    const ctx = getAudioCtx();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 1000);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = 0.5;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  } catch(e) {}
}

/* ============ PARTICLE SYSTEM ============ */
function initParticles() {
  const container = document.getElementById('particles-container');
  const colors = ['#7C3AED', '#EC4899', '#38BDF8', '#a855f7', '#f472b6'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 1;
    p.style.cssText = `
      width: ${size}px; height: ${size}px;
      left: ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration: ${Math.random() * 15 + 10}s;
      animation-delay: ${Math.random() * 10}s;
      opacity: ${Math.random() * 0.6 + 0.2};
    `;
    container.appendChild(p);
  }
}

/* ============ SPLASH SCREEN ============ */
function initSplash() {
  setTimeout(() => {
    document.getElementById('splash-screen').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    document.getElementById('app').style.animation = 'sectionFadeIn 0.5s ease';
  }, 3200);
}

/* ============ NAVIGATION ============ */
function switchSection(name) {
  document.querySelectorAll('.app-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const section = document.getElementById(`section-${name}`);
  if (section) section.classList.add('active');
  const btn = document.querySelector(`[data-section="${name}"]`);
  if (btn) btn.classList.add('active');
}

function initNav() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchSection(btn.dataset.section));
  });
  document.getElementById('open-frames-btn').addEventListener('click', () => switchSection('frames'));
}

/* ============ LAYOUT GRID ============ */
function initLayouts() {
  const grid = document.getElementById('layout-grid');
  LAYOUTS.forEach((layout, i) => {
    const item = document.createElement('div');
    item.className = `layout-item${i === 0 ? ' active' : ''}`;
    item.title = layout.name;
    item.innerHTML = `
      <div class="layout-preview">${generateLayoutPreview(layout)}</div>
      <span class="layout-name">${layout.label}</span>
    `;
    item.addEventListener('click', () => {
      document.querySelectorAll('.layout-item').forEach(el => el.classList.remove('active'));
      item.classList.add('active');
      STATE.selectedLayout = i;
      updateShotDots();
      showToast(`Layout: ${layout.name}`);
    });
    grid.appendChild(item);
  });
}

function generateLayoutPreview(layout) {
  const cols = Math.min(layout.cols, 4);
  const rows = Math.min(layout.rows, 4);
  const w = Math.max(6, Math.floor(28 / cols));
  const h = Math.max(6, Math.floor(32 / rows));
  let html = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      html += `<div class="lp-rect" style="width:${w}px;height:${h}px;"></div>`;
    }
  }
  return `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:2px;">${html}</div>`;
}

/* ============ COUNTDOWN OPTIONS ============ */
function initCountdown() {
  document.querySelectorAll('.count-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      STATE.countdownSeconds = parseInt(btn.dataset.count);
    });
  });
}

/* ============ FRAME SYSTEM ============ */
function renderFrameCanvas(frame, canvas, w = 100, h = 133) {
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const s = frame.style;
  // Background
  if (s.bg.includes('gradient')) {
    const grd = ctx.createLinearGradient(0, 0, w, h);
    const match = s.bg.match(/#[0-9a-fA-F]{3,6}/g);
    if (match && match.length >= 2) {
      grd.addColorStop(0, match[0]);
      grd.addColorStop(1, match[1]);
    }
    ctx.fillStyle = grd;
  } else {
    ctx.fillStyle = s.bg;
  }
  ctx.fillRect(0, 0, w, h);
  // Border
  const b = s.border;
  ctx.strokeStyle = s.color;
  ctx.lineWidth = b / 4;
  ctx.strokeRect(b / 8, b / 8, w - b / 4, h - b / 4);
  // Photo area
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(b, b + 20, w - b * 2, h - b * 2 - 36);
  // Top text
  ctx.fillStyle = s.accent;
  ctx.font = `bold ${Math.max(6, w / 14)}px Poppins, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(s.topText || '', w / 2, b + 12);
  // Bottom text
  ctx.font = `${Math.max(5, w / 16)}px Poppins, sans-serif`;
  ctx.fillStyle = s.color;
  ctx.fillText(s.bottomText || '', w / 2, h - 6);
  // Corners
  const corners = [[b/2, b/2], [w - b/2, b/2], [b/2, h - b/2], [w - b/2, h - b/2]];
  ctx.font = `${Math.max(8, b)}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = s.accent;
    ctx.fillText(s.corner || '✦', cx, cy);
  });
}

function initFrames() {
  // Populate quick scroll
  const quickScroll = document.getElementById('frame-quick-scroll');
  const noFrame = document.createElement('div');
  noFrame.className = 'frame-thumb active';
  noFrame.style.cssText = 'background:#1e293b;border:2px solid #334155;font-size:0.6rem;color:#64748b;text-align:center;line-height:1.2;padding:4px;';
  noFrame.textContent = 'No Frame';
  noFrame.addEventListener('click', () => {
    document.querySelectorAll('.frame-thumb').forEach(t => t.classList.remove('active'));
    noFrame.classList.add('active');
    STATE.selectedFrame = -1;
    drawFrameOverlay();
    showToast('Frame removed');
  });
  quickScroll.appendChild(noFrame);

  FRAMES.slice(0, 12).forEach((frame, i) => {
    const thumb = document.createElement('div');
    thumb.className = 'frame-thumb';
    const c = document.createElement('canvas');
    renderFrameCanvas(frame, c, 56, 56);
    thumb.appendChild(c);
    thumb.style.padding = '0';
    thumb.style.overflow = 'hidden';
    thumb.addEventListener('click', () => {
      document.querySelectorAll('.frame-thumb').forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      STATE.selectedFrame = frame.id;
      drawFrameOverlay();
      showToast(`Frame: ${frame.name}`);
    });
    quickScroll.appendChild(thumb);
  });

  // Frame categories nav
  const catNav = document.getElementById('frame-categories-nav');
  FRAME_CATEGORIES.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = `frame-cat-btn${cat === 'all' ? ' active' : ''}`;
    btn.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
    btn.addEventListener('click', () => {
      document.querySelectorAll('.frame-cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      STATE.activeFrameCat = cat;
      renderFrameGallery();
    });
    catNav.appendChild(btn);
  });

  renderFrameGallery();

  // Frame search
  document.getElementById('frame-search').addEventListener('input', renderFrameGallery);
}

function renderFrameGallery(query = '') {
  const grid = document.getElementById('frames-grid');
  grid.innerHTML = '';
  const search = (document.getElementById('frame-search')?.value || query).toLowerCase();
  const cat = STATE.activeFrameCat;

  const filtered = FRAMES.filter(f => {
    const matchCat = cat === 'all' || f.cat.toLowerCase() === cat.toLowerCase();
    const matchSearch = !search || f.name.toLowerCase().includes(search) || f.cat.toLowerCase().includes(search);
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '<p style="color:rgba(248,250,252,0.3);padding:40px;grid-column:1/-1;text-align:center;">No frames found</p>';
    return;
  }

  filtered.forEach(frame => {
    const card = document.createElement('div');
    card.className = `frame-card${STATE.selectedFrame === frame.id ? ' selected' : ''}`;
    card.innerHTML = `<span class="selected-badge">✓ Selected</span>`;

    const canvas = document.createElement('canvas');
    canvas.className = 'frame-canvas-preview';
    renderFrameCanvas(frame, canvas, 200, 267);
    card.insertBefore(canvas, card.firstChild);

    const nameDiv = document.createElement('div');
    nameDiv.className = 'frame-card-name';
    nameDiv.textContent = frame.name;
    card.appendChild(nameDiv);

    card.addEventListener('click', () => {
      document.querySelectorAll('.frame-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      STATE.selectedFrame = frame.id;
      drawFrameOverlay();
      showToast(`Frame selected: ${frame.name}`);

      // Also update quick scroll
      switchSection('camera');
    });

    grid.appendChild(card);
  });
}

/* ============ FRAME OVERLAY ON VIDEO ============ */
function drawFrameOverlay() {
  const canvas = document.getElementById('frame-overlay');
  const viewport = document.getElementById('camera-viewport');
  canvas.width = viewport.offsetWidth;
  canvas.height = viewport.offsetHeight;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (STATE.selectedFrame < 0) return;
  const frame = FRAMES.find(f => f.id === STATE.selectedFrame);
  if (!frame) return;

  const s = frame.style;
  const w = canvas.width, h = canvas.height;
  const b = s.border * 2;

  // Border
  ctx.strokeStyle = s.color;
  ctx.lineWidth = b / 2;
  ctx.strokeRect(b / 4, b / 4, w - b / 2, h - b / 2);

  // Corner decorations
  const corners = [[b, b], [w - b, b], [b, h - b], [w - b, h - b]];
  ctx.font = `${b * 1.5}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = s.accent;
  corners.forEach(([cx, cy]) => ctx.fillText(s.corner || '✦', cx, cy));

  // Top text
  ctx.font = `bold ${16}px Poppins, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = s.accent;
  ctx.fillText(s.topText || '', w / 2, b * 2);

  // Bottom text
  ctx.font = `${13}px Poppins, sans-serif`;
  ctx.fillStyle = s.color;
  ctx.fillText(s.bottomText || '', w / 2, h - 10);
}

/* ============ FILTER SYSTEM ============ */
function initFilters() {
  const scroll = document.getElementById('filter-scroll');
  FILTERS.forEach(f => {
    const chip = document.createElement('div');
    chip.className = `filter-chip${f.id === 'none' ? ' active' : ''}`;
    chip.textContent = f.name;
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      STATE.selectedFilter = f.id;
      const filter = FILTERS.find(x => x.id === f.id);
      document.getElementById('video').style.filter = filter ? filter.css : '';
    });
    scroll.appendChild(chip);
  });
}

/* ============ STICKER SYSTEM ============ */
function initStickers() {
  const catContainer = document.getElementById('sticker-categories');
  const cats = ['all', 'emoji', 'love', 'kawaii', 'celebration', 'korean'];
  cats.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = `sticker-cat-btn${cat === 'all' ? ' active' : ''}`;
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sticker-cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      STATE.activeStickerCat = cat;
      renderStickers();
    });
    catContainer.appendChild(btn);
  });
  renderStickers();
}

function renderStickers() {
  const grid = document.getElementById('sticker-grid');
  grid.innerHTML = '';
  const stickers = STICKER_CATS[STATE.activeStickerCat] || STICKER_CATS.all;
  stickers.forEach(emoji => {
    const item = document.createElement('div');
    item.className = 'sticker-item';
    item.textContent = emoji;
    item.title = 'Click to add';
    item.addEventListener('click', () => addStickerToCanvas(emoji));
    grid.appendChild(item);
  });
}

const activeDragStickers = [];

function addStickerToCanvas(emoji) {
  const viewport = document.getElementById('camera-viewport');
  const canvas = document.getElementById('sticker-canvas');
  canvas.width = viewport.offsetWidth;
  canvas.height = viewport.offsetHeight;

  const sticker = {
    emoji,
    x: Math.random() * (canvas.width - 60) + 20,
    y: Math.random() * (canvas.height - 60) + 20,
    size: 40,
    rotation: 0,
    id: Date.now()
  };
  activeDragStickers.push(sticker);
  renderStickerCanvas();
  showToast('Sticker added! Drag to move.');
}

function renderStickerCanvas() {
  const canvas = document.getElementById('sticker-canvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  activeDragStickers.forEach(s => {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate((s.rotation * Math.PI) / 180);
    ctx.font = `${s.size}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.emoji, 0, 0);
    ctx.restore();
  });
}

function initStickerDrag() {
  const canvas = document.getElementById('sticker-canvas');
  let dragging = null, offsetX = 0, offsetY = 0;

  canvas.addEventListener('mousedown', e => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    for (let i = activeDragStickers.length - 1; i >= 0; i--) {
      const s = activeDragStickers[i];
      if (Math.abs(mx - s.x) < s.size && Math.abs(my - s.y) < s.size) {
        dragging = s;
        offsetX = mx - s.x;
        offsetY = my - s.y;
        break;
      }
    }
  });

  canvas.addEventListener('mousemove', e => {
    if (!dragging) return;
    const rect = canvas.getBoundingClientRect();
    dragging.x = e.clientX - rect.left - offsetX;
    dragging.y = e.clientY - rect.top - offsetY;
    renderStickerCanvas();
  });

  canvas.addEventListener('mouseup', () => { dragging = null; });

  // Double-click to delete
  canvas.addEventListener('dblclick', e => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    for (let i = activeDragStickers.length - 1; i >= 0; i--) {
      const s = activeDragStickers[i];
      if (Math.abs(mx - s.x) < s.size && Math.abs(my - s.y) < s.size) {
        activeDragStickers.splice(i, 1);
        renderStickerCanvas();
        showToast('Sticker removed');
        break;
      }
    }
  });
}

/* ============ TEXT TOOL ============ */
const canvasTexts = [];

function initTextTool() {
  document.getElementById('add-text-btn').addEventListener('click', () => {
    const text = document.getElementById('text-input').value.trim();
    if (!text) { showToast('Enter some text first'); return; }
    const color = document.getElementById('text-color').value;
    const font = document.getElementById('text-font').value;
    const size = document.getElementById('text-size').value;

    const canvas = document.getElementById('sticker-canvas');
    const viewport = document.getElementById('camera-viewport');
    canvas.width = viewport.offsetWidth;
    canvas.height = viewport.offsetHeight;

    activeDragStickers.push({
      emoji: null,
      text,
      color,
      font,
      size: parseInt(size),
      x: canvas.width / 2,
      y: canvas.height / 2,
      rotation: 0,
      id: Date.now()
    });

    renderStickerCanvas();
    document.getElementById('text-input').value = '';
    showToast('Text added!');
  });
}

// Override renderStickerCanvas to handle text too
const _originalRenderSticker = renderStickerCanvas;
// (already handles via unified system below)

/* ============ CAMERA SYSTEM ============ */
async function startCamera() {
  try {
    const constraints = { video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false };
    STATE.stream = await navigator.mediaDevices.getUserMedia(constraints);
    const video = document.getElementById('video');
    video.srcObject = STATE.stream;
    video.style.transform = STATE.mirrored ? 'scaleX(-1)' : 'scaleX(1)';

    document.getElementById('camera-offline').style.display = 'none';
    document.getElementById('cam-status').textContent = '● LIVE';
    document.getElementById('cam-status').classList.add('online');
    document.getElementById('capture-btn').disabled = false;

    showToast('📷 Camera activated!');

    // Resize frame overlay when video plays
    video.addEventListener('loadedmetadata', () => {
      setTimeout(drawFrameOverlay, 200);
      initStickerDrag();
    });
  } catch (err) {
    showToast('❌ Camera access denied. Please allow camera permission.');
    console.error('Camera error:', err);
  }
}

function initCamera() {
  document.getElementById('start-camera-btn').addEventListener('click', startCamera);
  document.getElementById('mirror-btn').addEventListener('click', () => {
    STATE.mirrored = !STATE.mirrored;
    document.getElementById('video').style.transform = STATE.mirrored ? 'scaleX(-1)' : 'scaleX(1)';
  });
  document.getElementById('fullcam-btn').addEventListener('click', () => {
    const vp = document.getElementById('camera-viewport');
    if (vp.requestFullscreen) vp.requestFullscreen();
  });
}

/* ============ SHOT SYSTEM ============ */
function updateShotDots() {
  const layout = LAYOUTS[STATE.selectedLayout];
  const dots = document.getElementById('shot-dots');
  const counter = document.getElementById('shot-counter');
  dots.innerHTML = '';
  for (let i = 0; i < layout.shots; i++) {
    const dot = document.createElement('div');
    dot.className = 'shot-dot';
    if (i < STATE.shots.length) dot.classList.add('taken');
    dots.appendChild(dot);
  }
  counter.textContent = `${STATE.shots.length} / ${layout.shots}`;
}

async function shootSequence() {
  if (!STATE.stream) { showToast('📷 Please activate camera first'); return; }
  if (STATE.isShooting) return;

  STATE.isShooting = true;
  STATE.shots = [];
  const layout = LAYOUTS[STATE.selectedLayout];
  const captureBtn = document.getElementById('capture-btn');
  const stopBtn = document.getElementById('stop-btn');

  captureBtn.style.display = 'none';
  stopBtn.style.display = 'block';
  document.getElementById('progress-shots').style.display = 'flex';
  updateShotDots();

  for (let i = 0; i < layout.shots; i++) {
    if (!STATE.isShooting) break;
    await countdown(STATE.countdownSeconds);
    if (!STATE.isShooting) break;
    const dataUrl = capturePhoto();
    STATE.shots.push(dataUrl);
    updateShotDots();
    showToast(`📸 Shot ${i + 1}/${layout.shots}`);
    await sleep(500);
  }

  if (STATE.isShooting && STATE.shots.length > 0) {
    await sleep(300);
    compilePhotos();
  }

  STATE.isShooting = false;
  captureBtn.style.display = 'flex';
  stopBtn.style.display = 'none';
}

function stopShooting() {
  STATE.isShooting = false;
  document.getElementById('capture-btn').style.display = 'flex';
  document.getElementById('stop-btn').style.display = 'none';
  showToast('Stopped');
}

function countdown(seconds) {
  return new Promise(resolve => {
    const overlay = document.getElementById('countdown-overlay');
    const number = document.getElementById('countdown-number');
    overlay.style.display = 'flex';
    let current = seconds;

    const tick = () => {
      if (!STATE.isShooting) { overlay.style.display = 'none'; resolve(); return; }
      if (current <= 0) {
        overlay.style.display = 'none';
        resolve();
        return;
      }
      number.textContent = current;
      number.style.animation = 'none';
      number.offsetHeight; // reflow
      number.style.animation = 'countPulse 1s ease';
      playCountdownBeep(current);
      current--;
      setTimeout(tick, 1000);
    };
    tick();
  });
}

function capturePhoto() {
  const video = document.getElementById('video');
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth || 640;
  canvas.height = video.videoHeight || 480;
  const ctx = canvas.getContext('2d');

  // Apply mirror
  if (STATE.mirrored) {
    ctx.scale(-1, 1);
    ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
    ctx.scale(-1, 1);
  } else {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  }

  // Apply CSS filter via offscreen approach
  applyFilterToCtx(ctx, canvas.width, canvas.height);

  // Flash
  const flash = document.getElementById('flash-overlay');
  flash.classList.add('flash');
  setTimeout(() => flash.classList.remove('flash'), 400);

  playShutterSound();

  return canvas.toDataURL('image/jpeg', 0.95);
}

function applyFilterToCtx(ctx, w, h) {
  const filter = FILTERS.find(f => f.id === STATE.selectedFilter);
  if (!filter || !filter.css) return;
  // Basic filter simulation for canvas
  if (STATE.selectedFilter === 'bw') {
    const img = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      const g = (img.data[i] * 0.299 + img.data[i+1] * 0.587 + img.data[i+2] * 0.114);
      img.data[i] = img.data[i+1] = img.data[i+2] = g;
    }
    ctx.putImageData(img, 0, 0);
  } else if (STATE.selectedFilter === 'vintage' || STATE.selectedFilter === 'retro') {
    const img = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      img.data[i] = Math.min(255, img.data[i] * 1.1 + 20);
      img.data[i+1] = Math.min(255, img.data[i+1] * 0.9 + 10);
      img.data[i+2] = Math.min(255, img.data[i+2] * 0.7);
    }
    ctx.putImageData(img, 0, 0);
  }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/* ============ COMPILE PHOTOS ============ */
function compilePhotos() {
  const layout = LAYOUTS[STATE.selectedLayout];
  const photoW = 400;
  const photoH = 300;
  const padding = 12;
  const headerH = 50;
  const footerH = 40;

  const totalW = photoW * layout.cols + padding * (layout.cols + 1);
  const totalH = photoH * layout.rows + padding * (layout.rows + 1) + headerH + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = totalW;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d');

  // Background
  if (STATE.selectedFrame >= 0) {
    const frame = FRAMES.find(f => f.id === STATE.selectedFrame);
    if (frame && frame.style.bg.includes('gradient')) {
      const grd = ctx.createLinearGradient(0, 0, totalW, totalH);
      const match = frame.style.bg.match(/#[0-9a-fA-F]{3,6}/g);
      if (match && match.length >= 2) {
        grd.addColorStop(0, match[0]);
        grd.addColorStop(1, match[1]);
      }
      ctx.fillStyle = grd;
    } else if (STATE.selectedFrame >= 0) {
      ctx.fillStyle = FRAMES.find(f => f.id === STATE.selectedFrame)?.style.bg || '#0f172a';
    }
  } else {
    ctx.fillStyle = '#0f172a';
  }
  ctx.fillRect(0, 0, totalW, totalH);

  // Header text
  const frame = STATE.selectedFrame >= 0 ? FRAMES.find(f => f.id === STATE.selectedFrame) : null;
  ctx.textAlign = 'center';
  if (frame) {
    ctx.fillStyle = frame.style.accent;
    ctx.font = `bold 18px Poppins, sans-serif`;
    ctx.fillText(frame.style.topText || 'LUXE BOOTH', totalW / 2, 30);
  } else {
    ctx.fillStyle = '#7C3AED';
    ctx.font = `bold 18px Poppins, sans-serif`;
    ctx.fillText('✦ LUXE BOOTH ✦', totalW / 2, 30);
  }

  // Draw photos
  const loadPromises = STATE.shots.map((src, idx) => new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const col = idx % layout.cols;
      const row = Math.floor(idx / layout.cols);
      const x = padding + col * (photoW + padding);
      const y = headerH + padding + row * (photoH + padding);
      // Rounded rect clip
      ctx.save();
      ctx.beginPath();
      roundRect(ctx, x, y, photoW, photoH, 8);
      ctx.clip();
      ctx.drawImage(img, x, y, photoW, photoH);
      ctx.restore();
      resolve();
    };
    img.src = src;
  }));

  Promise.all(loadPromises).then(() => {
    // Frame border overlay
    if (frame) {
      const s = frame.style;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.border;
      ctx.strokeRect(s.border / 2, s.border / 2, totalW - s.border, totalH - s.border);
      // Corners
      const cornerSize = s.border * 3;
      const corners = [[cornerSize, cornerSize], [totalW - cornerSize, cornerSize], [cornerSize, totalH - cornerSize], [totalW - cornerSize, totalH - cornerSize]];
      ctx.font = `${cornerSize}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = s.accent;
      corners.forEach(([cx, cy]) => ctx.fillText(s.corner || '✦', cx, cy));
    }

    // Footer
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth()+1).padStart(2,'0')}.${String(now.getDate()).padStart(2,'0')}`;
    ctx.fillStyle = frame ? frame.style.color : 'rgba(255,255,255,0.5)';
    ctx.font = `12px Poppins, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(frame ? (frame.style.bottomText || dateStr) : dateStr, totalW / 2, totalH - 14);

    const dataUrl = canvas.toDataURL('image/png');
    openEditor(dataUrl);
    addToGallery(dataUrl);
    updateRecentPhotos(dataUrl);
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function addToGallery(dataUrl) {
  const item = { url: dataUrl, date: new Date().toLocaleString('id-ID'), id: Date.now() };
  STATE.gallery.unshift(item);
  renderGallery();
}

function updateRecentPhotos(dataUrl) {
  const container = document.getElementById('recent-photos');
  const emptyMsg = container.querySelector('.empty-msg');
  if (emptyMsg) emptyMsg.remove();

  const thumb = document.createElement('div');
  thumb.className = 'recent-thumb';
  const img = document.createElement('img');
  img.src = dataUrl;
  thumb.appendChild(img);
  thumb.addEventListener('click', () => openLightbox(dataUrl));
  container.insertBefore(thumb, container.firstChild);

  // Keep max 4
  while (container.children.length > 4) container.removeChild(container.lastChild);
}

/* ============ GALLERY ============ */
function renderGallery() {
  const grid = document.getElementById('gallery-grid');
  if (STATE.gallery.length === 0) {
    grid.innerHTML = `<div class="gallery-empty"><div class="empty-icon">📷</div><p>Your photos will appear here</p><button class="btn-primary" onclick="switchSection('camera')">Take Photos</button></div>`;
    return;
  }
  grid.innerHTML = '';
  STATE.gallery.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'gallery-card';
    card.innerHTML = `
      <img src="${item.url}" alt="Photo ${idx+1}" loading="lazy">
      <div class="gallery-card-info">
        <span class="gallery-card-date">${item.date}</span>
        <div class="gallery-card-actions">
          <button class="card-icon-btn" data-idx="${idx}" data-action="edit" title="Edit">✏</button>
          <button class="card-icon-btn" data-idx="${idx}" data-action="download" title="Download">⬇</button>
          <button class="card-icon-btn" data-idx="${idx}" data-action="delete" title="Delete">🗑</button>
        </div>
      </div>
    `;
    card.querySelector('img').addEventListener('click', () => openLightbox(item.url, idx));
    card.querySelectorAll('.card-icon-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const i = parseInt(btn.dataset.idx);
        const action = btn.dataset.action;
        if (action === 'edit') openEditor(STATE.gallery[i].url);
        else if (action === 'download') downloadImage(STATE.gallery[i].url);
        else if (action === 'delete') {
          STATE.gallery.splice(i, 1);
          renderGallery();
          showToast('Photo deleted');
        }
      });
    });
    grid.appendChild(card);
  });
}

document.getElementById('clear-gallery-btn')?.addEventListener('click', () => {
  if (STATE.gallery.length === 0) return;
  STATE.gallery = [];
  renderGallery();
  showToast('Gallery cleared');
});

/* ============ LIGHTBOX ============ */
function openLightbox(url, idx = -1) {
  STATE.currentGalleryImg = url;
  STATE.currentGalleryIndex = idx;
  document.getElementById('lightbox-img').src = url;
  document.getElementById('lightbox').style.display = 'flex';
}

function initLightbox() {
  document.getElementById('lightbox-close').addEventListener('click', () => {
    document.getElementById('lightbox').style.display = 'none';
  });
  document.getElementById('lightbox').addEventListener('click', e => {
    if (e.target === document.getElementById('lightbox')) document.getElementById('lightbox').style.display = 'none';
  });
  document.getElementById('lightbox-edit-btn').addEventListener('click', () => {
    document.getElementById('lightbox').style.display = 'none';
    openEditor(STATE.currentGalleryImg);
  });
  document.getElementById('lightbox-download-btn').addEventListener('click', () => downloadImage(STATE.currentGalleryImg));
  document.getElementById('lightbox-delete-btn').addEventListener('click', () => {
    if (STATE.currentGalleryIndex >= 0) {
      STATE.gallery.splice(STATE.currentGalleryIndex, 1);
      renderGallery();
    }
    document.getElementById('lightbox').style.display = 'none';
    showToast('Photo deleted');
  });
}

/* ============ PHOTO EDITOR ============ */
function openEditor(url) {
  const modal = document.getElementById('editor-modal');
  const canvas = document.getElementById('editor-canvas');
  modal.style.display = 'flex';

  STATE.editorState = {
    brightness: 0, contrast: 0, saturation: 0,
    warmth: 0, blur: 0, vignette: 0,
    rotation: 0, flipH: false, flipV: false,
    filter: 'none', sourceUrl: url
  };

  // Reset sliders
  ['brightness', 'contrast', 'saturation', 'warmth', 'blur', 'vignette'].forEach(key => {
    const el = document.getElementById(`adj-${key}`);
    if (el) { el.value = 0; document.getElementById(`${key}-val`).textContent = '0'; }
  });

  // Reset filter pills
  document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
  const nonePill = document.querySelector('.filter-pill[data-filter="none"]');
  if (nonePill) nonePill.classList.add('active');

  renderEditorCanvas();
}

function renderEditorCanvas() {
  const canvas = document.getElementById('editor-canvas');
  const ctx = canvas.getContext('2d');
  const url = STATE.editorState.sourceUrl;
  if (!url) return;

  const img = new Image();
  img.onload = () => {
    const es = STATE.editorState;
    let w = img.width, h = img.height;

    // Rotation dims
    const angle = (es.rotation * Math.PI) / 180;
    if (es.rotation % 180 !== 0) { [w, h] = [h, w]; }

    // Scale to fit display
    const maxW = 500, maxH = 500;
    const scale = Math.min(maxW / w, maxH / h, 1);
    canvas.width = w * scale;
    canvas.height = h * scale;

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(angle);
    if (es.flipH) ctx.scale(-1, 1);
    if (es.flipV) ctx.scale(1, -1);
    ctx.drawImage(img, -img.width * scale / 2, -img.height * scale / 2, img.width * scale, img.height * scale);
    ctx.restore();

    // Build filter string
    let filterStr = '';
    filterStr += `brightness(${1 + es.brightness / 100}) `;
    filterStr += `contrast(${1 + es.contrast / 100}) `;
    filterStr += `saturate(${1 + es.saturation / 100}) `;
    if (es.blur > 0) filterStr += `blur(${es.blur * 0.5}px) `;

    // Apply preset filter on top
    const preset = FILTERS.find(f => f.id === es.filter);
    if (preset && preset.css) filterStr += preset.css;

    canvas.style.filter = filterStr.trim();

    // Vignette
    applyVignette(ctx, canvas.width, canvas.height, es.vignette / 100);
  };
  img.src = url;
}

function applyVignette(ctx, w, h, intensity) {
  if (intensity <= 0) return;
  const grd = ctx.createRadialGradient(w/2, h/2, Math.min(w,h)*0.3, w/2, h/2, Math.max(w,h)*0.7);
  grd.addColorStop(0, 'rgba(0,0,0,0)');
  grd.addColorStop(1, `rgba(0,0,0,${intensity * 0.8})`);
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, w, h);
}

function initEditor() {
  document.getElementById('editor-close').addEventListener('click', () => {
    document.getElementById('editor-modal').style.display = 'none';
  });

  // Adjustment sliders
  ['brightness', 'contrast', 'saturation', 'warmth', 'blur', 'vignette'].forEach(key => {
    const el = document.getElementById(`adj-${key}`);
    if (!el) return;
    el.addEventListener('input', () => {
      STATE.editorState[key] = parseInt(el.value);
      document.getElementById(`${key}-val`).textContent = el.value;
      renderEditorCanvas();
    });
  });

  // Transform
  document.getElementById('rotate-left-btn').addEventListener('click', () => {
    STATE.editorState.rotation = (STATE.editorState.rotation - 90 + 360) % 360;
    renderEditorCanvas();
  });
  document.getElementById('rotate-right-btn').addEventListener('click', () => {
    STATE.editorState.rotation = (STATE.editorState.rotation + 90) % 360;
    renderEditorCanvas();
  });
  document.getElementById('flip-h-btn').addEventListener('click', () => {
    STATE.editorState.flipH = !STATE.editorState.flipH;
    renderEditorCanvas();
  });
  document.getElementById('flip-v-btn').addEventListener('click', () => {
    STATE.editorState.flipV = !STATE.editorState.flipV;
    renderEditorCanvas();
  });

  // Download
  document.getElementById('download-btn').addEventListener('click', () => {
    const canvas = document.getElementById('editor-canvas');
    const format = document.getElementById('export-format').value;
    const quality = parseFloat(document.getElementById('export-quality').value);
    const link = document.createElement('a');
    link.download = `luxebooth-${Date.now()}.${format}`;
    link.href = canvas.toDataURL(`image/${format}`, quality);
    link.click();
    showToast('📥 Photo downloaded!');
  });

  // Save to gallery
  document.getElementById('save-gallery-btn').addEventListener('click', () => {
    const canvas = document.getElementById('editor-canvas');
    const url = canvas.toDataURL('image/png');
    addToGallery(url);
    showToast('💾 Saved to gallery!');
  });

  // Print
  document.getElementById('print-btn').addEventListener('click', () => {
    document.getElementById('editor-modal').style.display = 'none';
    openPrintModal(STATE.editorState.sourceUrl);
  });

  // Editor filters
  const filterContainer = document.getElementById('editor-filters');
  FILTERS.forEach(f => {
    const pill = document.createElement('button');
    pill.className = `filter-pill${f.id === 'none' ? ' active' : ''}`;
    pill.textContent = f.name;
    pill.dataset.filter = f.id;
    pill.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      STATE.editorState.filter = f.id;
      renderEditorCanvas();
    });
    filterContainer.appendChild(pill);
  });
}

/* ============ PRINT SYSTEM ============ */
function openPrintModal(url) {
  const modal = document.getElementById('print-modal');
  modal.style.display = 'flex';
  renderPrintPreview(url);
}

function renderPrintPreview(url) {
  const area = document.getElementById('print-preview-area');
  area.innerHTML = '';
  const img = document.createElement('img');
  img.src = url;

  const sizes = { strip: '100px', '4r': '150px', '5r': '180px', a4: '220px' };
  img.style.width = sizes[STATE.printSize] || '100px';
  area.appendChild(img);
}

function initPrintModal() {
  document.getElementById('print-close').addEventListener('click', () => {
    document.getElementById('print-modal').style.display = 'none';
  });

  document.querySelectorAll('.print-size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.print-size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      STATE.printSize = btn.dataset.size;
    });
  });

  document.getElementById('do-print-btn').addEventListener('click', () => {
    window.print();
    showToast('🖨 Sending to printer...');
  });
}

/* ============ DOWNLOAD ============ */
function downloadImage(url, filename = `luxebooth-${Date.now()}.png`) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  showToast('📥 Downloading...');
}

/* ============ MUSIC SYSTEM ============ */
function initMusic() {
  document.getElementById('music-toggle').addEventListener('click', () => {
    const player = document.getElementById('music-player');
    player.style.display = player.style.display === 'none' ? 'block' : 'none';
  });

  document.getElementById('music-close').addEventListener('click', () => {
    document.getElementById('music-player').style.display = 'none';
  });

  const trackList = document.getElementById('music-tracks');
  MUSIC_TRACKS.forEach((track, i) => {
    const div = document.createElement('div');
    div.className = `music-track${i === 0 ? ' active' : ''}`;
    div.textContent = track.name;
    div.addEventListener('click', () => {
      document.querySelectorAll('.music-track').forEach(t => t.classList.remove('active'));
      div.classList.add('active');
      STATE.currentTrack = i;
      if (STATE.musicPlaying) { stopMusic(); startMusic(); }
    });
    trackList.appendChild(div);
  });

  document.getElementById('music-play').addEventListener('click', () => {
    if (STATE.musicPlaying) { stopMusic(); document.getElementById('music-play').textContent = '▶'; }
    else { startMusic(); document.getElementById('music-play').textContent = '⏸'; }
    STATE.musicPlaying = !STATE.musicPlaying;
  });

  document.getElementById('music-prev').addEventListener('click', () => {
    STATE.currentTrack = (STATE.currentTrack - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    updateMusicTrack();
  });

  document.getElementById('music-next').addEventListener('click', () => {
    STATE.currentTrack = (STATE.currentTrack + 1) % MUSIC_TRACKS.length;
    updateMusicTrack();
  });
}

function updateMusicTrack() {
  document.querySelectorAll('.music-track').forEach((t, i) => {
    t.classList.toggle('active', i === STATE.currentTrack);
  });
  if (STATE.musicPlaying) { stopMusic(); startMusic(); }
}

let musicInterval = null;
function startMusic() {
  const track = MUSIC_TRACKS[STATE.currentTrack];
  let fi = 0;
  musicInterval = setInterval(() => {
    playBeep(track.freq[fi % track.freq.length], 0.4, 'sine');
    fi++;
  }, 500);
}

function stopMusic() {
  if (musicInterval) { clearInterval(musicInterval); musicInterval = null; }
}

/* ============ FULLSCREEN ============ */
function initFullscreen() {
  document.getElementById('fullscreen-btn').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });
}

/* ============ TOAST ============ */
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

/* ============ CAPTURE BUTTON ============ */
function initCaptureBtn() {
  document.getElementById('capture-btn').addEventListener('click', shootSequence);
  document.getElementById('stop-btn').addEventListener('click', stopShooting);
}

/* ============ RESIZE OBSERVER ============ */
function initResizeObserver() {
  const viewport = document.getElementById('camera-viewport');
  const ro = new ResizeObserver(() => {
    drawFrameOverlay();
    const sc = document.getElementById('sticker-canvas');
    sc.width = viewport.offsetWidth;
    sc.height = viewport.offsetHeight;
    renderStickerCanvas();
  });
  ro.observe(viewport);
}

/* ============ WINDOW RESIZE ============ */
window.addEventListener('resize', () => {
  drawFrameOverlay();
});

/* ============ KEYBOARD SHORTCUTS ============ */
document.addEventListener('keydown', e => {
  if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
    e.preventDefault();
    if (!STATE.isShooting) document.getElementById('capture-btn').click();
  }
  if (e.code === 'Escape') {
    document.getElementById('editor-modal').style.display = 'none';
    document.getElementById('lightbox').style.display = 'none';
    document.getElementById('print-modal').style.display = 'none';
  }
});

/* ============ INIT ALL ============ */
function init() {
  initParticles();
  initSplash();
  initNav();
  initLayouts();
  initCountdown();
  initFilters();
  initFrames();
  initStickers();
  initTextTool();
  initCamera();
  initCaptureBtn();
  initLightbox();
  initEditor();
  initPrintModal();
  initMusic();
  initFullscreen();
  initResizeObserver();
  updateShotDots();

  // Auto start camera after splash
  setTimeout(() => {
    showToast('✨ Welcome to LUXE BOOTH! Click "Aktifkan Kamera" to start.');
  }, 3500);
}

// Unified sticker/text render
function renderStickerCanvas() {
  const canvas = document.getElementById('sticker-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  activeDragStickers.forEach(s => {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate((s.rotation * Math.PI) / 180);
    if (s.text) {
      ctx.font = `bold ${s.size}px ${s.font || 'Poppins'}, sans-serif`;
      ctx.fillStyle = s.color || '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 4;
      ctx.fillText(s.text, 0, 0);
    } else {
      ctx.font = `${s.size}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.emoji, 0, 0);
    }
    ctx.restore();
  });
}

document.addEventListener('DOMContentLoaded', init);
