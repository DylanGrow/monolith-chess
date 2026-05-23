// src/main.js — controller for The Monolith 2-D chess
import { createEngine, resetGame, makeMove, getGame, undoMove } from './engine'
import { initBoard } from './board2d'

// ── DOM refs ──────────────────────────────────────────────────────────────
const boardContainer     = document.getElementById('board-container')
const turnLabel          = document.getElementById('turn-label')
const evaluation         = document.getElementById('evaluation')
const modeAiBtn          = document.getElementById('mode-ai-btn')
const modePvpBtn         = document.getElementById('mode-pvp-btn')
const playWhiteBtn       = document.getElementById('play-white-btn')
const playBlackBtn       = document.getElementById('play-black-btn')
const playAsSection      = document.getElementById('play-as-section')
const difficultySlider   = document.getElementById('difficulty')
const difficultyVal      = document.getElementById('difficulty-val')
const difficultySection  = document.getElementById('difficulty-section')
const newGameBtn         = document.getElementById('new-game-btn')
const undoBtn            = document.getElementById('undo-btn')
const flipBoardBtn       = document.getElementById('flip-board-btn')
const settingsPanel      = document.getElementById('settings-panel')
const panelToggle        = document.getElementById('panel-toggle')
const historyPanel       = document.getElementById('history-panel')
const historyToggle      = document.getElementById('history-toggle')
const moveHistoryContainer = document.getElementById('move-history')

// ── State ─────────────────────────────────────────────────────────────────
let gameMode       = 'ai' // 'ai' or 'pvp'
let playerColor    = 'w'
let selectedSquare = null
let boardFlipped   = false

const boardUI = initBoard(boardContainer)
const engine  = createEngine()

// ── Board sync ────────────────────────────────────────────────────────────
function syncBoard() {
  const game = getGame()
  boardUI.setPieces(game.board())
  boardUI.clearHighlights()

  if (selectedSquare) {
    boardUI.highlightSquare(selectedSquare)
    showLegalMovesFor(selectedSquare)
  }

  if (game.isGameOver()) {
    if (game.isCheckmate()) {
      const winner = game.turn() === 'w' ? 'BLACK' : 'WHITE'
      turnLabel.textContent = `${winner} WINS — CHECKMATE`
    } else if (game.isDraw()) {
      turnLabel.textContent = 'DRAW'
    } else {
      turnLabel.textContent = 'GAME OVER'
    }
    evaluation.textContent = 'GAME CONCLUDED'
    return
  }

  if (gameMode === 'pvp') {
    const activeText = game.turn() === 'w' ? "WHITE'S TURN" : "BLACK'S TURN"
    turnLabel.textContent = activeText
    turnLabel.style.color = game.turn() === 'w' ? '#f5f0e1' : '#c5a059'
    evaluation.textContent = 'LOCAL MATCH'
  } else {
    const yourTurn = game.turn() === playerColor
    turnLabel.textContent      = yourTurn ? 'YOUR TURN' : 'ENGINE THINKING…'
    turnLabel.style.color      = yourTurn ? '#c5a059'   : '#ffffff'
    evaluation.textContent     = 'ENGINE READY'
  }

  renderMoveHistory()
}

/** Highlight legal target squares for the selected square. */
function showLegalMovesFor(sq) {
  const game  = getGame()
  const moves = game.moves({ square: sq, verbose: true })
  const occupied = new Set(
    game.board().flat().filter(Boolean).map(p => p.square)
  )
  const empty   = moves.filter(m => !occupied.has(m.to)).map(m => m.to)
  const capture = moves.filter(m =>  occupied.has(m.to)).map(m => m.to)
  boardUI.showLegalMoves(empty, capture)
}

function formatMove(move) {
  if (!move) return ''
  const pieceNames = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' }
  const name = pieceNames[move.piece] || ''
  
  if (move.san === 'O-O') return 'Castle KS'
  if (move.san === 'O-O-O') return 'Castle QS'
  
  return `${name} ${move.san}`
}

function renderMoveHistory() {
  if (!moveHistoryContainer) return
  const history = getGame().history({ verbose: true })
  moveHistoryContainer.innerHTML = ''
  
  for (let i = 0; i < history.length; i += 2) {
    const moveNumber = Math.floor(i / 2) + 1
    const whiteMove = formatMove(history[i])
    const blackMove = formatMove(history[i + 1])
    
    const row = document.createElement('div')
    row.className = 'move-row'
    // Highlight the row if it contains the latest move
    if (i === history.length - 1 || i + 1 === history.length - 1) {
      row.classList.add('current-move')
    }
    
    row.innerHTML = `
      <div class="move-number">${moveNumber}.</div>
      <div class="move-white">${whiteMove}</div>
      <div class="move-black">${blackMove}</div>
    `
    moveHistoryContainer.appendChild(row)
  }
  
  // Auto-scroll to bottom
  moveHistoryContainer.scrollTop = moveHistoryContainer.scrollHeight
}

// ── Difficulty helper ─────────────────────────────────────────────────────
function getDifficulty() {
  return difficultySlider ? Number(difficultySlider.value) : 5
}

// ── Click handler ─────────────────────────────────────────────────────────
boardUI.setClickHandler(async (sq) => {
  const game = getGame()
  if (game.isGameOver()) return

  // Active player color is either the playerColor (in PvE mode) or whoever's turn it is (in PvP mode)
  const activeColor = gameMode === 'pvp' ? game.turn() : playerColor
  
  if (gameMode !== 'pvp' && game.turn() !== activeColor) return  // engine's turn — ignore clicks

  if (!selectedSquare) {
    // Select a piece that belongs to the active turn/player color
    const board = game.board()
    const file  = sq.charCodeAt(0) - 97
    const rank  = 8 - Number(sq[1])
    const piece = board[rank][file]
    if (piece && piece.color === activeColor) {
      selectedSquare = sq
      syncBoard()
    }
    return
  }

  // Attempt the move
  const move = makeMove(selectedSquare, sq)
  if (move) {
    selectedSquare = null
    syncBoard()

    // Engine's response (only if in PvE/AI mode)
    if (gameMode === 'ai' && !getGame().isGameOver() && getGame().turn() !== playerColor) {
      evaluation.textContent = 'ENGINE THINKING…'
      await new Promise(r => setTimeout(r, 200))
      const aiMove = await engine.requestMove(getGame().fen(), getDifficulty())
      if (aiMove) makeMove(aiMove.from, aiMove.to, aiMove.promotion)
      syncBoard()
    }
  } else if (sq === selectedSquare) {
    // Clicking the same square deselects
    selectedSquare = null
    syncBoard()
  } else {
    // Try re-selecting another own piece instead of deselecting
    const board = game.board()
    const file  = sq.charCodeAt(0) - 97
    const rank  = 8 - Number(sq[1])
    const piece = board[rank][file]
    if (piece && piece.color === activeColor) {
      selectedSquare = sq
      syncBoard()
    } else {
      selectedSquare = null
      syncBoard()
    }
  }
})

// ── New Game ──────────────────────────────────────────────────────────────
async function handleNewGame() {
  resetGame()
  selectedSquare = null
  syncBoard()

  if (gameMode === 'ai' && playerColor === 'b') {
    evaluation.textContent = 'ENGINE THINKING…'
    await new Promise(r => setTimeout(r, 400))
    const aiMove = await engine.requestMove(getGame().fen(), getDifficulty())
    if (aiMove) makeMove(aiMove.from, aiMove.to, aiMove.promotion)
    syncBoard()
  }
}

// ── Event listeners ───────────────────────────────────────────────────────
if (difficultySlider) {
  difficultySlider.addEventListener('input', () => {
    if (difficultyVal) difficultyVal.textContent = difficultySlider.value
  })
}

// Game Mode Toggles
modeAiBtn.addEventListener('click', () => {
  if (gameMode === 'ai') return
  gameMode = 'ai'
  modeAiBtn.classList.add('active-toggle')
  modePvpBtn.classList.remove('active-toggle')
  
  // Enable side controls
  playAsSection.classList.remove('dimmed')
  difficultySection.classList.remove('dimmed')
  
  handleNewGame()
})

modePvpBtn.addEventListener('click', () => {
  if (gameMode === 'pvp') return
  gameMode = 'pvp'
  modePvpBtn.classList.add('active-toggle')
  modeAiBtn.classList.remove('active-toggle')
  
  // Disable side controls (dim them)
  playAsSection.classList.add('dimmed')
  difficultySection.classList.add('dimmed')
  
  handleNewGame()
})

playWhiteBtn.addEventListener('click', () => {
  if (playerColor === 'w') return
  playerColor = 'w'
  boardFlipped = false
  boardUI.setFlipped(false)
  playWhiteBtn.classList.add('active-toggle')
  playBlackBtn.classList.remove('active-toggle')
  handleNewGame()
})

playBlackBtn.addEventListener('click', () => {
  if (playerColor === 'b') return
  playerColor = 'b'
  boardFlipped = true
  boardUI.setFlipped(true)
  playBlackBtn.classList.add('active-toggle')
  playWhiteBtn.classList.remove('active-toggle')
  handleNewGame()
})

newGameBtn.addEventListener('click', handleNewGame)

undoBtn.addEventListener('click', () => {
  const game = getGame()
  if (game.history().length === 0) return
  
  if (gameMode === 'pvp') {
    undoMove()
  } else {
    // If it's our turn, undo twice (the engine's move, then our move).
    // If it's the engine's turn (e.g., game over, or fast click), undo once.
    if (game.turn() === playerColor) {
      undoMove() // undo engine move
      undoMove() // undo player move
    } else {
      undoMove()
    }
  }
  
  selectedSquare = null
  syncBoard()
})

flipBoardBtn.addEventListener('click', () => {
  boardFlipped = !boardFlipped
  boardUI.setFlipped(boardFlipped)
})

panelToggle.addEventListener('click', () => {
  settingsPanel.classList.toggle('panel-hidden')
})

historyToggle.addEventListener('click', () => {
  historyPanel.classList.toggle('panel-hidden')
})

// ── Boot ──────────────────────────────────────────────────────────────────
syncBoard()
