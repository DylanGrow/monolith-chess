// src/board2d.js — 2D chess board renderer
import { PIECES } from './pieces.js'

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1]

/**
 * Initialise the 2-D board inside `container`.
 * Returns an API: { setPieces, clearHighlights, highlightSquare, showLegalMoves, setClickHandler, setFlipped }
 */
export function initBoard(container) {
  // Outer wrapper keeps labels + grid together
  const wrapper = document.createElement('div')
  wrapper.className = 'board-wrapper'

  const boardEl = document.createElement('div')
  boardEl.className = 'board2d'
  boardEl.setAttribute('role', 'grid')
  boardEl.setAttribute('aria-label', 'Chess board')

  const squares = {}

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const file = FILES[f]
      const rank = RANKS[r]
      const sq   = `${file}${rank}`
      const isLight = (f + r) % 2 === 0

      const cell = document.createElement('div')
      cell.className = `square ${isLight ? 'light' : 'dark'}`
      cell.dataset.square = sq
      cell.setAttribute('role', 'gridcell')
      cell.setAttribute('aria-label', sq)

      // Rank number label — leftmost column
      if (f === 0) {
        const lbl = document.createElement('span')
        lbl.className = 'coord coord-rank'
        lbl.textContent = rank
        cell.appendChild(lbl)
      }
      // File letter label — bottom row
      if (r === 7) {
        const lbl = document.createElement('span')
        lbl.className = 'coord coord-file'
        lbl.textContent = file
        cell.appendChild(lbl)
      }

      boardEl.appendChild(cell)
      squares[sq] = cell
    }
  }

  wrapper.appendChild(boardEl)
  container.appendChild(wrapper)

  // ── Event delegation ───────────────────────────────────────────────────────
  let clickCallback = null
  boardEl.addEventListener('click', e => {
    const cell = e.target.closest('[data-square]')
    if (cell && clickCallback) clickCallback(cell.dataset.square)
  })

  // ── Public API ─────────────────────────────────────────────────────────────

  /** Render pieces from chess.js board() array (8×8, row 0 = rank 8). */
  function setPieces(boardArray) {
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const piece = boardArray[r][f]
        const sq    = `${FILES[f]}${8 - r}`
        const cell  = squares[sq]

        const old = cell.querySelector('.piece')
        if (old) old.remove()

        if (piece) {
          const key  = `${piece.color}${piece.type.toUpperCase()}`
          const svgHtml = PIECES[key]
          if (svgHtml) {
            const wrap = document.createElement('div')
            wrap.className = 'piece'
            wrap.setAttribute('aria-label', `${piece.color === 'w' ? 'White' : 'Black'} ${piece.type}`)
            wrap.innerHTML = svgHtml
            cell.appendChild(wrap)
          }
        }
      }
    }
  }

  /** Remove all highlight / selection / legal-move classes. */
  function clearHighlights() {
    for (const sq in squares) {
      squares[sq].classList.remove('selected', 'legal-move', 'capture-move')
    }
  }

  /** Mark the selected square. */
  function highlightSquare(sq) {
    if (squares[sq]) squares[sq].classList.add('selected')
  }

  /**
   * Show legal-move dots.
   * @param {string[]} moveSqs  — target squares (empty squares)
   * @param {string[]} captureSqs — target squares that have an enemy piece
   */
  function showLegalMoves(moveSqs = [], captureSqs = []) {
    moveSqs.forEach(sq   => squares[sq] && squares[sq].classList.add('legal-move'))
    captureSqs.forEach(sq => squares[sq] && squares[sq].classList.add('capture-move'))
  }

  /** Register a click handler: cb(squareName) */
  function setClickHandler(cb) { clickCallback = cb }

  /** Flip the board for playing as black. */
  function setFlipped(flipped) {
    boardEl.classList.toggle('flipped', flipped)
  }

  return { setPieces, clearHighlights, highlightSquare, showLegalMoves, setClickHandler, setFlipped }
}
