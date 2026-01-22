'use client';

interface VocabSelectorProps {
  value: 'chembl36' | 'pubchem_10M';
  onChange: (value: 'chembl36' | 'pubchem_10M') => void;
  disabled?: boolean;
  vocabSize?: number;
}

const VOCAB_INFO = {
  chembl36: {
    name: 'ChEMBL 36',
    description: 'Trained on 2.8M drug-like molecules',
  },
  pubchem_10M: {
    name: 'PubChem 10M',
    description: 'Trained on 10M diverse molecules',
  },
};

export default function VocabSelector({
  value,
  onChange,
  disabled,
  vocabSize,
}: VocabSelectorProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        Vocabulary
      </label>
      <div className="flex gap-3">
        {(Object.keys(VOCAB_INFO) as Array<keyof typeof VOCAB_INFO>).map((key) => (
          <button
            key={key}
            onClick={() => onChange(key)}
            disabled={disabled}
            className={`
              flex-1 px-4 py-2 rounded-lg border-2 transition-all
              ${value === key
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <div className="font-medium">{VOCAB_INFO[key].name}</div>
            <div className="text-xs text-gray-500">{VOCAB_INFO[key].description}</div>
          </button>
        ))}
      </div>
      {vocabSize !== undefined && vocabSize > 0 && (
        <div className="text-sm text-gray-500">
          Vocabulary size: {vocabSize.toLocaleString()} tokens
        </div>
      )}
    </div>
  );
}
