/* tslint:disable */
/* eslint-disable */

/**
 * WASM-compatible SMILES BPE tokenizer
 */
export class SmilesTokenizer {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Tokenize SMILES into atom-level tokens (pre-BPE)
     */
    atomwiseTokenize(smiles: string): string[];
    /**
     * Decode token IDs back to SMILES string
     */
    decode(ids: Uint32Array): string;
    /**
     * Encode SMILES to token IDs
     */
    encode(smiles: string): Uint32Array;
    /**
     * Encode SMILES and return detailed token information for visualization
     * Returns a JS object with tokens array, counts, and compression ratio
     */
    encodeWithTokens(smiles: string): any;
    /**
     * Get token string for an ID
     */
    idToToken(id: number): string;
    /**
     * Check if vocabulary is loaded
     */
    isLoaded(): boolean;
    /**
     * Load vocabulary from a string (SMILESPE format: one merge per line, "token1 token2")
     */
    loadVocabularyFromString(vocab_content: string): void;
    /**
     * Create a new tokenizer with special tokens initialized
     */
    constructor();
    /**
     * Get vocabulary size
     */
    vocabSize(): number;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_smilestokenizer_free: (a: number, b: number) => void;
    readonly smilestokenizer_atomwiseTokenize: (a: number, b: number, c: number) => [number, number];
    readonly smilestokenizer_decode: (a: number, b: number, c: number) => [number, number, number, number];
    readonly smilestokenizer_encode: (a: number, b: number, c: number) => [number, number];
    readonly smilestokenizer_encodeWithTokens: (a: number, b: number, c: number) => [number, number, number];
    readonly smilestokenizer_idToToken: (a: number, b: number) => [number, number, number, number];
    readonly smilestokenizer_isLoaded: (a: number) => number;
    readonly smilestokenizer_loadVocabularyFromString: (a: number, b: number, c: number) => [number, number];
    readonly smilestokenizer_new: () => number;
    readonly smilestokenizer_vocabSize: (a: number) => number;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __externref_drop_slice: (a: number, b: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
