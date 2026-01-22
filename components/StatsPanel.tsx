'use client';

interface StatsPanelProps {
  tokenCount: number;
  charCount: number;
  compressionRatio: number;
}

export default function StatsPanel({
  tokenCount,
  charCount,
  compressionRatio,
}: StatsPanelProps) {
  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
        <div className="text-3xl font-bold text-blue-600">{tokenCount}</div>
        <div className="text-sm text-gray-500">Tokens</div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
        <div className="text-3xl font-bold text-green-600">{charCount}</div>
        <div className="text-sm text-gray-500">Characters</div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
        <div className="text-3xl font-bold text-purple-600">
          {compressionRatio > 0 ? compressionRatio.toFixed(2) : '-'}
        </div>
        <div className="text-sm text-gray-500">Chars/Token</div>
      </div>
    </div>
  );
}
