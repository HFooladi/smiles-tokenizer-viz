'use client';

import { useMemo } from 'react';
import { TokenInfo } from '@/lib/tokenizer';
import { getTokenColors } from '@/lib/colors';

interface TokenDisplayProps {
  smiles: string;
  tokens: TokenInfo[] | null;
  loading?: boolean;
}

export default function TokenDisplay({ smiles, tokens, loading }: TokenDisplayProps) {
  // Build colored SMILES visualization
  const coloredSmiles = useMemo(() => {
    if (!tokens || tokens.length === 0 || !smiles) {
      return null;
    }

    const segments: Array<{ text: string; tokenIndex: number; tokenId: number }> = [];
    let lastEnd = 0;

    tokens.forEach((token, index) => {
      // Add any gap (should not happen normally)
      if (token.start > lastEnd) {
        segments.push({
          text: smiles.slice(lastEnd, token.start),
          tokenIndex: -1,
          tokenId: -1,
        });
      }
      segments.push({
        text: smiles.slice(token.start, token.end),
        tokenIndex: index,
        tokenId: token.id,
      });
      lastEnd = token.end;
    });

    return segments;
  }, [smiles, tokens]);

  if (loading) {
    return (
      <div className="p-6 bg-white rounded-lg border border-gray-200">
        <div className="animate-pulse flex items-center justify-center h-20">
          <div className="text-gray-400">Loading tokenizer...</div>
        </div>
      </div>
    );
  }

  if (!smiles) {
    return (
      <div className="p-6 bg-white rounded-lg border border-gray-200">
        <div className="text-gray-400 text-center">
          Enter a SMILES string above to see tokenization
        </div>
      </div>
    );
  }

  if (!tokens || tokens.length === 0) {
    return (
      <div className="p-6 bg-white rounded-lg border border-gray-200">
        <div className="text-gray-400 text-center">
          No tokens generated
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Colored SMILES string */}
      <div className="p-6 bg-white rounded-lg border border-gray-200">
        <h3 className="text-sm font-medium text-gray-700 mb-3">SMILES with Token Colors</h3>
        <div className="font-mono text-xl leading-relaxed break-all">
          {coloredSmiles?.map((segment, index) => {
            if (segment.tokenIndex === -1) {
              return <span key={index}>{segment.text}</span>;
            }
            const colors = getTokenColors(segment.tokenIndex);
            return (
              <span
                key={index}
                style={{
                  backgroundColor: colors.bg,
                  color: colors.text,
                  padding: '2px 4px',
                  borderRadius: '3px',
                  margin: '0 1px',
                }}
                title={`Token ${segment.tokenIndex + 1}: "${segment.text}" (ID: ${segment.tokenId})`}
              >
                {segment.text}
              </span>
            );
          })}
        </div>
      </div>

      {/* Token list */}
      <div className="p-6 bg-white rounded-lg border border-gray-200">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Token Sequence</h3>
        <div className="flex flex-wrap gap-2">
          {tokens.map((token, index) => {
            const colors = getTokenColors(index);
            return (
              <div
                key={index}
                className="flex items-center gap-1 px-3 py-1 rounded-md font-mono text-sm"
                style={{
                  backgroundColor: colors.bg,
                  color: colors.text,
                }}
              >
                <span className="opacity-60 text-xs">#{index + 1}</span>
                <span>{token.text}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
