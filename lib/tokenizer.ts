// WASM tokenizer wrapper

export interface TokenInfo {
  id: number;
  text: string;
  start: number;
  end: number;
}

export interface TokenizationResult {
  tokens: TokenInfo[];
  token_count: number;
  char_count: number;
  compression_ratio: number;
}

// Dynamic import types for WASM module
interface WasmModule {
  default: (input?: { module_or_path?: WebAssembly.Module | string }) => Promise<void>;
  SmilesTokenizer: new () => WasmTokenizer;
}

interface WasmTokenizer {
  loadVocabularyFromString(vocab: string): void;
  isLoaded(): boolean;
  vocabSize(): number;
  encode(smiles: string): Uint32Array;
  decode(ids: number[]): string;
  idToToken(id: number): string;
  encodeWithTokens(smiles: string): TokenizationResult;
  atomwiseTokenize(smiles: string): string[];
  free(): void;
}

let wasmModule: WasmModule | null = null;
let tokenizer: WasmTokenizer | null = null;
let currentVocab: string | null = null;

export async function initTokenizer(): Promise<void> {
  if (wasmModule) return;

  // Fetch and instantiate WASM at runtime
  const wasmUrl = '/wasm/smiles_tokenizer_wasm_bg.wasm';

  // Dynamically import the JS glue code
  const jsUrl = '/wasm/smiles_tokenizer_wasm.js';
  const response = await fetch(jsUrl);
  const jsCode = await response.text();

  // Create a blob URL to import as a module
  const blob = new Blob([jsCode], { type: 'application/javascript' });
  const blobUrl = URL.createObjectURL(blob);

  try {
    const wasm = await import(/* webpackIgnore: true */ blobUrl) as WasmModule;
    await wasm.default({ module_or_path: wasmUrl });
    wasmModule = wasm;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

export async function loadVocabulary(vocabName: 'chembl36' | 'pubchem_10M'): Promise<void> {
  if (!wasmModule) {
    await initTokenizer();
  }

  const vocabFile = vocabName === 'chembl36'
    ? '/vocab/chembl36_vocab.txt'
    : '/vocab/pubchem_10M_vocab.txt';

  // Only reload if vocabulary changed
  if (currentVocab === vocabFile && tokenizer?.isLoaded()) {
    return;
  }

  // Fetch vocabulary content
  const response = await fetch(vocabFile);
  if (!response.ok) {
    throw new Error(`Failed to load vocabulary: ${response.statusText}`);
  }
  const vocabContent = await response.text();

  // Create new tokenizer and load vocabulary
  if (tokenizer) {
    tokenizer.free();
  }
  tokenizer = new wasmModule!.SmilesTokenizer();
  tokenizer.loadVocabularyFromString(vocabContent);
  currentVocab = vocabFile;
}

export function encodeWithTokens(smiles: string): TokenizationResult | null {
  if (!tokenizer || !tokenizer.isLoaded()) {
    return null;
  }
  return tokenizer.encodeWithTokens(smiles);
}

export function getVocabSize(): number {
  if (!tokenizer) return 0;
  return tokenizer.vocabSize();
}

export function isLoaded(): boolean {
  return tokenizer?.isLoaded() ?? false;
}

export function atomwiseTokenize(smiles: string): string[] {
  if (!tokenizer) return [];
  return tokenizer.atomwiseTokenize(smiles);
}
