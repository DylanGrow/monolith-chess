// src/pieces.js
// Staunton-style chess piece SVGs — 45 × 45 viewBox
// Knight paths adapted from Wikimedia Commons cburnett set (CC-BY-SA)

function svg(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" shape-rendering="geometricPrecision">${body}</svg>`
}

// White: warm cream fill, dark espresso stroke
// Black: dark espresso fill, warm cream stroke
const W = { f: '#f5eed6', s: '#2c1f0a' }
const B = { f: '#1e180c', s: '#e8d8a8' }

function t(template, c) {
  return template.replace(/\bF\b/g, c.f).replace(/\bS\b/g, c.s)
}

// ── PAWN ────────────────────────────────────────────────────────────────────
const PAWN = `
  <circle cx="22.5" cy="10" r="5.5" fill="F" stroke="S" stroke-width="1.5"/>
  <path d="M19,15 C14.5,19 13.5,23 13.5,27.5 H31.5 C31.5,23 30.5,19 26,15 Z"
        fill="F" stroke="S" stroke-width="1.5" stroke-linejoin="round"/>
  <rect x="11" y="27.5" width="23" height="3.5" rx="1.5"
        fill="F" stroke="S" stroke-width="1.5"/>
  <rect x="8" y="31" width="29" height="5.5" rx="2"
        fill="F" stroke="S" stroke-width="1.5"/>
`

// ── ROOK ────────────────────────────────────────────────────────────────────
const ROOK = `
  <rect x="9"  y="7" width="7" height="6" rx="1" fill="F" stroke="S" stroke-width="1.5"/>
  <rect x="19" y="7" width="7" height="6" rx="1" fill="F" stroke="S" stroke-width="1.5"/>
  <rect x="29" y="7" width="7" height="6" rx="1" fill="F" stroke="S" stroke-width="1.5"/>
  <rect x="9"  y="12.5" width="27" height="3"    fill="F" stroke="S" stroke-width="1.5"/>
  <rect x="10.5" y="15.5" width="24" height="12" fill="F" stroke="S" stroke-width="1.5"/>
  <rect x="8"  y="27.5" width="29" height="3.5" rx="1.5" fill="F" stroke="S" stroke-width="1.5"/>
  <rect x="6"  y="31"   width="33" height="5.5" rx="2"   fill="F" stroke="S" stroke-width="1.5"/>
`

// ── BISHOP ──────────────────────────────────────────────────────────────────
const BISHOP = `
  <circle cx="22.5" cy="7" r="3" fill="F" stroke="S" stroke-width="1.5"/>
  <line x1="22.5" y1="4.5" x2="22.5" y2="9.5" stroke="S" stroke-width="1.2" stroke-linecap="round"/>
  <line x1="20"   y1="7"   x2="25"   y2="7"   stroke="S" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M22.5,10 L20,15 C16.5,21 15,24.5 15,28.5 H30 C30,24.5 28.5,21 25,15 Z"
        fill="F" stroke="S" stroke-width="1.5" stroke-linejoin="round"/>
  <line x1="16" y1="22" x2="29" y2="22" stroke="S" stroke-width="1" opacity="0.6"/>
  <rect x="9"  y="28.5" width="27" height="3.5" rx="1.5" fill="F" stroke="S" stroke-width="1.5"/>
  <rect x="7"  y="32"   width="31" height="5.5" rx="2"   fill="F" stroke="S" stroke-width="1.5"/>
`

// ── KNIGHT ──────────────────────────────────────────────────────────────────
// Paths adapted from Wikimedia Commons — cburnett set (CC-BY-SA)
const KNIGHT = `
  <path d="M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18"
        fill="F" stroke="S" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31
           C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26
           C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5
           C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10"
        fill="F" stroke="S" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 9.5,25.5 A 0.5,0.5 0 1 1 8.5,25.5 A 0.5,0.5 0 1 1 9.5,25.5 Z" fill="S"/>
  <path d="M 15,15.5 A 0.5,1.5 0 1 1 14,15.5 A 0.5,1.5 0 1 1 15,15.5 Z"
        transform="matrix(0.866,0.5,-0.5,0.866,9.693,-5.173)" fill="S"/>
  <rect x="6.5" y="38.5" width="32" height="5" rx="2" fill="F" stroke="S" stroke-width="1.5"/>
`

// ── QUEEN ───────────────────────────────────────────────────────────────────
const QUEEN = `
  <circle cx="11"   cy="10" r="2.5" fill="F" stroke="S" stroke-width="1.5"/>
  <circle cx="17"   cy="7"  r="2.5" fill="F" stroke="S" stroke-width="1.5"/>
  <circle cx="22.5" cy="6"  r="2.5" fill="F" stroke="S" stroke-width="1.5"/>
  <circle cx="28"   cy="7"  r="2.5" fill="F" stroke="S" stroke-width="1.5"/>
  <circle cx="34"   cy="10" r="2.5" fill="F" stroke="S" stroke-width="1.5"/>
  <path d="M8.5,16 L11,10 L17,14 L17,7 L22,14 L22.5,6 L23,14 L28,7 L28,14 L34,10 L36.5,16 H8.5 Z"
        fill="F" stroke="S" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M11,16 C8,20 8,25 9,28.5 H36 C37,25 37,20 34,16 Z"
        fill="F" stroke="S" stroke-width="1.5" stroke-linejoin="round"/>
  <line x1="10" y1="22" x2="35" y2="22" stroke="S" stroke-width="1" opacity="0.6"/>
  <rect x="8"  y="28.5" width="29" height="3.5" rx="1.5" fill="F" stroke="S" stroke-width="1.5"/>
  <rect x="6"  y="32"   width="33" height="5.5" rx="2"   fill="F" stroke="S" stroke-width="1.5"/>
`

// ── KING ────────────────────────────────────────────────────────────────────
const KING = `
  <rect x="20" y="1.5" width="5"  height="12" rx="1.5" fill="F" stroke="S" stroke-width="1.5"/>
  <rect x="15" y="5"   width="15" height="5"  rx="1.5" fill="F" stroke="S" stroke-width="1.5"/>
  <path d="M11.5,22 L14,13.5 L22.5,16 L31,13.5 L33.5,22 L31,24 H14 Z"
        fill="F" stroke="S" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M13,24 C9.5,25.5 9,28 9,29 H36 C36,28 35.5,25.5 32,24 Z"
        fill="F" stroke="S" stroke-width="1.5" stroke-linejoin="round"/>
  <line x1="11" y1="26.5" x2="34" y2="26.5" stroke="S" stroke-width="1" opacity="0.6"/>
  <rect x="8"  y="29"   width="29" height="3.5" rx="1.5" fill="F" stroke="S" stroke-width="1.5"/>
  <rect x="6"  y="32.5" width="33" height="5"   rx="2"   fill="F" stroke="S" stroke-width="1.5"/>
`

export const PIECES = {
  wK: svg(t(KING,   W)),
  wQ: svg(t(QUEEN,  W)),
  wR: svg(t(ROOK,   W)),
  wB: svg(t(BISHOP, W)),
  wN: svg(t(KNIGHT, W)),
  wP: svg(t(PAWN,   W)),
  bK: svg(t(KING,   B)),
  bQ: svg(t(QUEEN,  B)),
  bR: svg(t(ROOK,   B)),
  bB: svg(t(BISHOP, B)),
  bN: svg(t(KNIGHT, B)),
  bP: svg(t(PAWN,   B)),
}
