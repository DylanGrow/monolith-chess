// src/engine.js — Pure JS chess engine with minimax + alpha-beta pruning
// Zero external dependencies. No workers. No WASM. Works everywhere.

import { Chess } from 'chess.js'

const game = new Chess()

// ── Piece-Square Tables (from white's perspective) ────────────────────────
// Values are centipawns added to the base piece value based on position.
const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 }

const PST = {
  p: [
     0,  0,  0,  0,  0,  0,  0,  0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
     5,  5, 10, 25, 25, 10,  5,  5,
     0,  0,  0, 20, 20,  0,  0,  0,
     5, -5,-10,  0,  0,-10, -5,  5,
     5, 10, 10,-20,-20, 10, 10,  5,
     0,  0,  0,  0,  0,  0,  0,  0
  ],
  n: [
    -50,-40,-30,-30,-30,-30,-40,-50,
    -40,-20,  0,  0,  0,  0,-20,-40,
    -30,  0, 10, 15, 15, 10,  0,-30,
    -30,  5, 15, 20, 20, 15,  5,-30,
    -30,  0, 15, 20, 20, 15,  0,-30,
    -30,  5, 10, 15, 15, 10,  5,-30,
    -40,-20,  0,  5,  5,  0,-20,-40,
    -50,-40,-30,-30,-30,-30,-40,-50
  ],
  b: [
    -20,-10,-10,-10,-10,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0, 10, 10, 10, 10,  0,-10,
    -10,  5,  5, 10, 10,  5,  5,-10,
    -10,  0, 10, 10, 10, 10,  0,-10,
    -10, 10, 10, 10, 10, 10, 10,-10,
    -10,  5,  0,  0,  0,  0,  5,-10,
    -20,-10,-10,-10,-10,-10,-10,-20
  ],
  r: [
     0,  0,  0,  0,  0,  0,  0,  0,
     5, 10, 10, 10, 10, 10, 10,  5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
     0,  0,  0,  5,  5,  0,  0,  0
  ],
  q: [
    -20,-10,-10, -5, -5,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5,  5,  5,  5,  0,-10,
     -5,  0,  5,  5,  5,  5,  0, -5,
      0,  0,  5,  5,  5,  5,  0, -5,
    -10,  5,  5,  5,  5,  5,  0,-10,
    -10,  0,  5,  0,  0,  0,  0,-10,
    -20,-10,-10, -5, -5,-10,-10,-20
  ],
  k: [
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -20,-30,-30,-40,-40,-30,-30,-20,
    -10,-20,-20,-20,-20,-20,-20,-10,
     20, 20,  0,  0,  0,  0, 20, 20,
     20, 30, 10,  0,  0, 10, 30, 20
  ]
}

// ── Static Evaluation ─────────────────────────────────────────────────────
function evaluate(g) {
  if (g.isCheckmate()) {
    return g.turn() === 'w' ? -99999 : 99999
  }
  if (g.isDraw() || g.isStalemate()) return 0

  let score = 0
  const board = g.board()

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const piece = board[r][f]
      if (!piece) continue

      const val = PIECE_VALUES[piece.type] || 0
      // White reads PST top-to-bottom, Black reads bottom-to-top
      const pstIdx = piece.color === 'w' ? r * 8 + f : (7 - r) * 8 + f
      const pstVal = (PST[piece.type] || [])[pstIdx] || 0

      if (piece.color === 'w') {
        score += val + pstVal
      } else {
        score -= val + pstVal
      }
    }
  }

  return score
}

// ── Minimax with Alpha-Beta Pruning ───────────────────────────────────────
function minimax(g, depth, alpha, beta, isMaximizing) {
  if (depth === 0 || g.isGameOver()) {
    return evaluate(g)
  }

  const moves = g.moves()

  if (isMaximizing) {
    let best = -Infinity
    for (const move of moves) {
      g.move(move)
      const val = minimax(g, depth - 1, alpha, beta, false)
      g.undo()
      best = Math.max(best, val)
      alpha = Math.max(alpha, val)
      if (beta <= alpha) break
    }
    return best
  } else {
    let best = Infinity
    for (const move of moves) {
      g.move(move)
      const val = minimax(g, depth - 1, alpha, beta, true)
      g.undo()
      best = Math.min(best, val)
      beta = Math.min(beta, val)
      if (beta <= alpha) break
    }
    return best
  }
}

// ── Best Move Finder ──────────────────────────────────────────────────────
function findBestMove(g, difficulty) {
  // Map difficulty 1-10 to search depth 1-4
  const depth = Math.max(1, Math.min(4, Math.ceil(difficulty / 3)))
  const isWhite = g.turn() === 'w'
  const moves = g.moves({ verbose: true })

  if (moves.length === 0) return null

  // Shuffle moves for variety at equal evaluations
  for (let i = moves.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[moves[i], moves[j]] = [moves[j], moves[i]]
  }

  let bestMove = moves[0]
  let bestScore = isWhite ? -Infinity : Infinity

  for (const move of moves) {
    g.move(move.san)
    const score = minimax(g, depth - 1, -Infinity, Infinity, !isWhite)
    g.undo()

    if (isWhite ? score > bestScore : score < bestScore) {
      bestScore = score
      bestMove = move
    }
  }

  return bestMove
}

// ── Public API ────────────────────────────────────────────────────────────

export function createEngine() {
  return { requestMove }
}

export function getGame() {
  return game
}

export function resetGame() {
  game.reset()
}

export function undoMove() {
  return game.undo()
}

export function makeMove(from, to, promotion = 'q') {
  try {
    return game.move({ from, to, promotion })
  } catch (e) {
    return null
  }
}

function requestMove(fen, difficulty) {
  return new Promise(resolve => {
    // Use a short timeout so the UI can repaint "ENGINE THINKING…" first
    setTimeout(() => {
      // Create a temporary Chess instance from the FEN to search
      const searchGame = new Chess(fen)
      const best = findBestMove(searchGame, difficulty)

      if (best) {
        resolve({
          from: best.from,
          to: best.to,
          promotion: best.promotion || 'q'
        })
      } else {
        resolve(null)
      }
    }, 50)
  })
}
