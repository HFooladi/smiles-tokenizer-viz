# Roadmap

## Phase 1: Deployment (Next)

- [ ] **Deploy to Vercel**
  ```bash
  npx vercel --prod
  ```
  Or connect the GitHub repo at https://vercel.com/new

- [ ] **Set up custom domain** (optional)
  - Configure in Vercel dashboard
  - Suggested: `smilestokenizer.com` or `tokenizer.yourdomain.com`

- [ ] **Add Vercel Analytics** (optional)
  - Free tier available for basic usage tracking

## Phase 2: UI/UX Improvements

- [ ] **Dark mode support**
  - Add theme toggle
  - Persist preference in localStorage

- [ ] **Responsive design improvements**
  - Better mobile layout
  - Touch-friendly token selection

- [ ] **Share functionality**
  - URL with encoded SMILES (e.g., `?smiles=CCO&vocab=chembl36`)
  - Copy link button

- [ ] **Keyboard shortcuts**
  - `Ctrl+Enter` to tokenize
  - `Ctrl+1/2` to switch vocabularies

## Phase 3: Enhanced Features

- [ ] **Molecular structure visualization**
  - Integrate RDKit.js or SmilesDrawer
  - Color atoms based on token membership
  - Side-by-side SMILES and 2D structure view

- [ ] **Batch mode**
  - Paste multiple SMILES (one per line)
  - Show tokenization stats for all molecules
  - Export results as CSV/JSON

- [ ] **Custom vocabulary upload**
  - Allow users to upload their own vocab.txt
  - Validate format before loading

- [ ] **Tokenizer comparison**
  - Side-by-side comparison of different vocabularies
  - Show compression ratio differences

## Phase 4: Advanced Features

- [ ] **Token frequency analysis**
  - Show which tokens are most/least common
  - Histogram of token lengths

- [ ] **SMILES validation**
  - Validate SMILES syntax before tokenization
  - Show warnings for unusual patterns

- [ ] **API endpoint** (optional)
  - Add serverless function for programmatic access
  - Rate limiting for public API

- [ ] **PWA support**
  - Offline functionality
  - Install as app

## Phase 5: Documentation & Community

- [ ] **Interactive tutorial**
  - Explain BPE tokenization step-by-step
  - Show merge rules being applied

- [ ] **Add to rustmolbpe README**
  - Link to the visualizer
  - Screenshot/demo GIF

- [ ] **Blog post / Twitter announcement**
  - Explain the project
  - Share with cheminformatics community

## Technical Debt

- [ ] Add unit tests for React components
- [ ] Add E2E tests with Playwright
- [ ] Set up CI/CD pipeline
- [ ] Add error boundary for graceful error handling
- [ ] Optimize WASM loading (lazy load, show progress)

## Ideas Backlog

- Export token visualization as PNG/SVG
- Compare with character-level tokenization
- Show attention patterns (if integrating with ML models)
- Support for other molecular representations (SELFIES, InChI)
