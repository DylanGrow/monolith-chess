# THE MONOLITH — Premium Chess Studio

A sleek, ultra-premium 2D web-based Chess application featuring a built-in Javascript AI engine, local PvP mode, and a high-contrast minimalist glassmorphic aesthetic.

## ♟️ Features

- **Built-in Chess Engine**: A pure Javascript minimax AI with alpha-beta pruning and piece-square evaluation tables. Zero external dependencies, instant response, and works directly in any browser environment without Web Workers or WASM.
- **Adjustable Difficulty**: Selectable AI skill level (1-10) mapping directly to search depths.
- **Pass & Play PvP**: Play locally against another human with automatic board orientation.
- **Premium Aesthetics**: Dark mode, gold accents, frosted glass panels (glassmorphism), and slick micro-animations.
- **Move History**: Collapsible sliding panel to track the entire move sequence.
- **Board Controls**: Real-time evaluation/turn status bar, flip board toggle, and undo move capabilities.

## 🚀 Getting Started

The project is built using vanilla Javascript and CSS on top of Vite for rapid development.

### Prerequisites

You need [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/DylanGrow/monolith-chess.git
   cd monolith-chess
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser to `http://localhost:5173/` to play.

## 🛠️ Technology Stack

- **Core**: Vanilla HTML, CSS, and Javascript.
- **Chess Logic**: [chess.js](https://github.com/jhlywa/chess.js) handles move generation and validation.
- **AI Engine**: Custom built-in minimax JS engine.
- **Bundler**: Vite.

## 📜 License

This project is open-source and available under the MIT License.
