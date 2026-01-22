# SMILES Tokenizer Visualizer

A web application for visualizing how BPE (Byte Pair Encoding) tokenization works on molecular SMILES strings.

Built with Next.js, TypeScript, Tailwind CSS, and a Rust-based WASM tokenizer.

## Features

- Real-time SMILES tokenization visualization
- Color-coded token display
- Multiple pre-trained vocabularies (ChEMBL 36, PubChem 10M)
- Compression statistics
- Example molecules for quick testing
- Pure client-side - no backend required

## Getting Started

### Prerequisites

- Node.js 18+
- Rust and Cargo (for rebuilding WASM)
- wasm-pack (`cargo install wasm-pack`)

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
# Build the app
npm run build

# The static site will be in the `out/` directory
```

### Rebuilding the WASM Module

If you modify the Rust tokenizer code:

```bash
npm run build:wasm
```

## Project Structure

```
smiles-tokenizer-viz/
├── app/                      # Next.js app directory
│   ├── page.tsx              # Main page
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles
├── components/
│   ├── SmilesInput.tsx       # SMILES input field
│   ├── TokenDisplay.tsx      # Token visualization
│   ├── VocabSelector.tsx     # Vocabulary selector
│   └── StatsPanel.tsx        # Statistics display
├── lib/
│   ├── tokenizer.ts          # WASM tokenizer wrapper
│   └── colors.ts             # Token color utilities
├── public/
│   ├── wasm/                 # WASM module files
│   └── vocab/                # Pre-trained vocabularies
└── crates/
    └── tokenizer-wasm/       # Rust WASM crate
```

## Pre-trained Vocabularies

- **ChEMBL 36**: Trained on 2.8M drug-like molecules (7,715 merges)
- **PubChem 10M**: Trained on 10M diverse molecules (6,385 merges)

## Related Projects

- [rustmolbpe](https://github.com/hfooladi/rustmolbpe) - The original Rust/Python BPE tokenizer library

## License

MIT
