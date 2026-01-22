'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import SmilesInput from '@/components/SmilesInput';
import VocabSelector from '@/components/VocabSelector';
import TokenDisplay from '@/components/TokenDisplay';
import StatsPanel from '@/components/StatsPanel';
import {
  initTokenizer,
  loadVocabulary,
  encodeWithTokens,
  getVocabSize,
  TokenizationResult,
} from '@/lib/tokenizer';

export default function Home() {
  const [smiles, setSmiles] = useState('');
  const [vocab, setVocab] = useState<'chembl36' | 'pubchem_10M'>('chembl36');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TokenizationResult | null>(null);
  const [vocabSize, setVocabSize] = useState(0);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Initialize tokenizer and load default vocabulary
  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        setError(null);
        await initTokenizer();
        await loadVocabulary(vocab);
        setVocabSize(getVocabSize());
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to initialize tokenizer');
        setLoading(false);
      }
    };
    init();
  }, [vocab]);

  // Tokenize with debounce
  const tokenize = useCallback((smilesStr: string) => {
    if (!smilesStr.trim()) {
      setResult(null);
      return;
    }

    try {
      const tokenResult = encodeWithTokens(smilesStr);
      setResult(tokenResult);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tokenization failed');
      setResult(null);
    }
  }, []);

  // Handle SMILES input change with debounce
  const handleSmilesChange = useCallback((value: string) => {
    setSmiles(value);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      tokenize(value);
    }, 150);
  }, [tokenize]);

  // Handle vocabulary change
  const handleVocabChange = useCallback(async (newVocab: 'chembl36' | 'pubchem_10M') => {
    setVocab(newVocab);
  }, []);

  // Re-tokenize when vocabulary changes
  useEffect(() => {
    if (!loading && smiles) {
      tokenize(smiles);
    }
  }, [loading, smiles, tokenize, vocab]);

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            SMILES Tokenizer Visualizer
          </h1>
          <p className="text-gray-600">
            Visualize how BPE tokenization works on molecular SMILES strings
          </p>
          <p className="text-sm text-gray-400 mt-2">
            Powered by{' '}
            <a
              href="https://github.com/hfooladi/rustmolbpe"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline"
            >
              rustmolbpe
            </a>
          </p>
        </div>

        {/* Error display */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Vocabulary selector */}
        <VocabSelector
          value={vocab}
          onChange={handleVocabChange}
          disabled={loading}
          vocabSize={vocabSize}
        />

        {/* SMILES input */}
        <SmilesInput
          value={smiles}
          onChange={handleSmilesChange}
          disabled={loading}
        />

        {/* Stats panel */}
        {result && (
          <StatsPanel
            tokenCount={result.token_count}
            charCount={result.char_count}
            compressionRatio={result.compression_ratio}
          />
        )}

        {/* Token display */}
        <TokenDisplay
          smiles={smiles}
          tokens={result?.tokens ?? null}
          loading={loading}
        />

        {/* Footer */}
        <footer className="text-center text-sm text-gray-400 pt-8 border-t border-gray-200">
          <p>
            Built with Next.js and Rust/WebAssembly
          </p>
        </footer>
      </div>
    </main>
  );
}
