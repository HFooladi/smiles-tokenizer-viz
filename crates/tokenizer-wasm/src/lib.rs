//! WASM-based SMILES BPE tokenizer for web visualization.
//!
//! This is a standalone WASM module that provides SMILES tokenization
//! functionality for browser-based visualization applications.

use std::collections::{HashMap, HashSet};

use compact_str::CompactString;
use regex::Regex;
use serde::Serialize;
use wasm_bindgen::prelude::*;

// ============================================================================
// Constants
// ============================================================================

/// SMILES atom-level tokenization regex pattern
const SMILES_ATOM_PATTERN: &str = r"(\[[^\]]+]|Br?|Cl?|N|O|S|P|F|I|b|c|n|o|s|p|\(|\)|\.|=|#|-|\+|\\|\/|:|~|@|\?|>|\*|\$|\%[0-9]{2}|[0-9])";

/// Special tokens
const PAD_TOKEN: &str = "<pad>";
const UNK_TOKEN: &str = "<unk>";
const BOS_TOKEN: &str = "<bos>";
const EOS_TOKEN: &str = "<eos>";

// ============================================================================
// Token Info for Visualization
// ============================================================================

/// Information about a single token for visualization purposes
#[derive(Serialize)]
pub struct TokenInfo {
    /// Token ID
    pub id: u32,
    /// Token text/string
    pub text: String,
    /// Start position in original SMILES (character index)
    pub start: usize,
    /// End position in original SMILES (character index, exclusive)
    pub end: usize,
}

/// Result of tokenization with visualization info
#[derive(Serialize)]
pub struct TokenizationResult {
    /// List of tokens with their positions
    pub tokens: Vec<TokenInfo>,
    /// Total number of tokens
    pub token_count: usize,
    /// Original SMILES length in characters
    pub char_count: usize,
    /// Compression ratio (chars / tokens)
    pub compression_ratio: f64,
}

// ============================================================================
// Core Tokenization Functions
// ============================================================================

/// Tokenize a SMILES string into atom-level tokens
fn atomwise_tokenize(smiles: &str, pattern: &Regex) -> Vec<(CompactString, usize, usize)> {
    let mut tokens = Vec::new();
    for m in pattern.find_iter(smiles) {
        tokens.push((
            CompactString::from(m.as_str()),
            m.start(),
            m.end(),
        ));
    }
    tokens
}

/// Encode atoms to token IDs using greedy longest-match
fn encode_greedy(
    atoms: &[(CompactString, usize, usize)],
    atom_to_id: &HashMap<CompactString, u32>,
    unk_token_id: u32,
) -> Vec<(u32, usize, usize)> {
    if atoms.is_empty() {
        return Vec::new();
    }

    let mut result = Vec::new();
    let mut pos = 0;

    while pos < atoms.len() {
        let mut best_len = 1;
        let mut best_id = atom_to_id.get(&atoms[pos].0).copied();
        let start_char = atoms[pos].1;

        // Try progressively longer matches (up to reasonable limit)
        let max_len = std::cmp::min(atoms.len() - pos, 32);
        let mut concat = atoms[pos].0.clone();

        for len in 2..=max_len {
            concat.push_str(&atoms[pos + len - 1].0);
            if let Some(&id) = atom_to_id.get(&concat) {
                best_len = len;
                best_id = Some(id);
            }
        }

        let end_char = atoms[pos + best_len - 1].2;
        result.push((best_id.unwrap_or(unk_token_id), start_char, end_char));
        pos += best_len;
    }

    result
}

// ============================================================================
// WASM Tokenizer
// ============================================================================

/// WASM-compatible SMILES BPE tokenizer
#[wasm_bindgen]
pub struct SmilesTokenizer {
    /// Maps atom/token strings to IDs
    atom_to_id: HashMap<CompactString, u32>,
    /// Maps IDs back to strings
    id_to_atom: Vec<CompactString>,
    /// Compiled regex pattern
    compiled_pattern: Regex,
}

#[wasm_bindgen]
impl SmilesTokenizer {
    /// Create a new tokenizer with special tokens initialized
    #[wasm_bindgen(constructor)]
    pub fn new() -> Self {
        // Set up panic hook for better error messages in browser console
        console_error_panic_hook::set_once();

        let mut atom_to_id = HashMap::new();
        let mut id_to_atom = Vec::new();

        // Initialize special tokens at fixed IDs
        for (id, token) in [PAD_TOKEN, UNK_TOKEN, BOS_TOKEN, EOS_TOKEN].iter().enumerate() {
            let token_str = CompactString::from(*token);
            atom_to_id.insert(token_str.clone(), id as u32);
            id_to_atom.push(token_str);
        }

        Self {
            atom_to_id,
            id_to_atom,
            compiled_pattern: Regex::new(SMILES_ATOM_PATTERN).expect("Invalid SMILES pattern"),
        }
    }

    /// Load vocabulary from a string (SMILESPE format: one merge per line, "token1 token2")
    #[wasm_bindgen(js_name = loadVocabularyFromString)]
    pub fn load_vocabulary_from_string(&mut self, vocab_content: &str) -> Result<(), JsValue> {
        // Clear and reinitialize
        self.atom_to_id.clear();
        self.id_to_atom.clear();

        // Add special tokens
        for (id, token) in [PAD_TOKEN, UNK_TOKEN, BOS_TOKEN, EOS_TOKEN].iter().enumerate() {
            let token_str = CompactString::from(*token);
            self.atom_to_id.insert(token_str.clone(), id as u32);
            self.id_to_atom.push(token_str);
        }

        // Collect all unique atoms and merge pairs
        let mut all_atoms: HashSet<CompactString> = HashSet::new();
        let mut merge_pairs: Vec<(CompactString, CompactString)> = Vec::new();

        for line in vocab_content.lines() {
            let trimmed = line.trim();
            if trimmed.is_empty() {
                continue;
            }

            let parts: Vec<&str> = trimmed.splitn(2, ' ').collect();
            if parts.len() != 2 {
                return Err(JsValue::from_str(&format!("Invalid line: '{}'", trimmed)));
            }

            let left = CompactString::from(parts[0]);
            let right = CompactString::from(parts[1]);
            all_atoms.insert(left.clone());
            all_atoms.insert(right.clone());
            merge_pairs.push((left, right));
        }

        // Build base vocabulary from atoms (sorted for determinism)
        let mut atoms_sorted: Vec<_> = all_atoms.into_iter().collect();
        atoms_sorted.sort();

        for atom in atoms_sorted {
            let id = self.id_to_atom.len() as u32;
            self.atom_to_id.insert(atom.clone(), id);
            self.id_to_atom.push(atom);
        }

        // Process merges - add merged tokens to vocabulary
        for (left, right) in merge_pairs.iter() {
            let merged_str = CompactString::from(format!("{}{}", left, right));

            if self.atom_to_id.get(&merged_str).is_none() {
                let id = self.id_to_atom.len() as u32;
                self.atom_to_id.insert(merged_str.clone(), id);
                self.id_to_atom.push(merged_str);
            }
        }

        Ok(())
    }

    /// Check if vocabulary is loaded
    #[wasm_bindgen(js_name = isLoaded)]
    pub fn is_loaded(&self) -> bool {
        self.id_to_atom.len() > 4 // More than just special tokens
    }

    /// Get vocabulary size
    #[wasm_bindgen(js_name = vocabSize)]
    pub fn vocab_size(&self) -> u32 {
        self.id_to_atom.len() as u32
    }

    /// Encode SMILES to token IDs
    pub fn encode(&self, smiles: &str) -> Vec<u32> {
        let atoms = atomwise_tokenize(smiles, &self.compiled_pattern);
        encode_greedy(&atoms, &self.atom_to_id, 1) // UNK = 1
            .into_iter()
            .map(|(id, _, _)| id)
            .collect()
    }

    /// Decode token IDs back to SMILES string
    pub fn decode(&self, ids: Vec<u32>) -> Result<String, JsValue> {
        let mut result = String::new();
        for id in ids {
            if (id as usize) < self.id_to_atom.len() {
                result.push_str(&self.id_to_atom[id as usize]);
            } else {
                return Err(JsValue::from_str(&format!("Unknown token id: {}", id)));
            }
        }
        Ok(result)
    }

    /// Get token string for an ID
    #[wasm_bindgen(js_name = idToToken)]
    pub fn id_to_token(&self, id: u32) -> Result<String, JsValue> {
        if (id as usize) < self.id_to_atom.len() {
            Ok(self.id_to_atom[id as usize].to_string())
        } else {
            Err(JsValue::from_str(&format!("Unknown token id: {}", id)))
        }
    }

    /// Encode SMILES and return detailed token information for visualization
    /// Returns a JS object with tokens array, counts, and compression ratio
    #[wasm_bindgen(js_name = encodeWithTokens)]
    pub fn encode_with_tokens(&self, smiles: &str) -> Result<JsValue, JsValue> {
        let atoms = atomwise_tokenize(smiles, &self.compiled_pattern);
        let encoded = encode_greedy(&atoms, &self.atom_to_id, 1);

        let tokens: Vec<TokenInfo> = encoded
            .iter()
            .map(|(id, start, end)| TokenInfo {
                id: *id,
                text: self.id_to_atom[*id as usize].to_string(),
                start: *start,
                end: *end,
            })
            .collect();

        let token_count = tokens.len();
        let char_count = smiles.len();
        let compression_ratio = if token_count > 0 {
            char_count as f64 / token_count as f64
        } else {
            0.0
        };

        let result = TokenizationResult {
            tokens,
            token_count,
            char_count,
            compression_ratio,
        };

        serde_wasm_bindgen::to_value(&result)
            .map_err(|e| JsValue::from_str(&format!("Serialization error: {}", e)))
    }

    /// Tokenize SMILES into atom-level tokens (pre-BPE)
    #[wasm_bindgen(js_name = atomwiseTokenize)]
    pub fn atomwise_tokenize_js(&self, smiles: &str) -> Vec<String> {
        atomwise_tokenize(smiles, &self.compiled_pattern)
            .into_iter()
            .map(|(s, _, _)| s.to_string())
            .collect()
    }
}

impl Default for SmilesTokenizer {
    fn default() -> Self {
        Self::new()
    }
}

// ============================================================================
// Tests
// ============================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_atomwise_tokenize() {
        let pattern = Regex::new(SMILES_ATOM_PATTERN).unwrap();
        let tokens = atomwise_tokenize("CCO", &pattern);
        assert_eq!(tokens.len(), 3);
        assert_eq!(tokens[0].0.as_str(), "C");
        assert_eq!(tokens[1].0.as_str(), "C");
        assert_eq!(tokens[2].0.as_str(), "O");
    }

    #[test]
    fn test_tokenizer_new() {
        let tok = SmilesTokenizer::new();
        assert_eq!(tok.vocab_size(), 4); // Just special tokens
        assert!(!tok.is_loaded());
    }

    #[test]
    fn test_encode_without_vocab() {
        let tok = SmilesTokenizer::new();
        let ids = tok.encode("CCO");
        // Without vocab, everything should be UNK (1)
        assert_eq!(ids, vec![1, 1, 1]);
    }

    #[test]
    fn test_load_vocabulary() {
        let mut tok = SmilesTokenizer::new();
        let vocab = "C C\nc c\nC O";
        tok.load_vocabulary_from_string(vocab).unwrap();

        assert!(tok.is_loaded());
        assert!(tok.vocab_size() > 4);
    }
}
