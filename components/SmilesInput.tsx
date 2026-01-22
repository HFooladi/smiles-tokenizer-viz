'use client';

import { useState, useCallback } from 'react';

interface SmilesInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

// Example molecules
const EXAMPLES = [
  { name: 'Aspirin', smiles: 'CC(=O)Oc1ccccc1C(=O)O' },
  { name: 'Caffeine', smiles: 'Cn1cnc2c1c(=O)n(c(=O)n2C)C' },
  { name: 'Paracetamol', smiles: 'CC(=O)Nc1ccc(O)cc1' },
  { name: 'Benzene', smiles: 'c1ccccc1' },
  { name: 'Glucose', smiles: 'OC[C@H]1OC(O)[C@H](O)[C@@H](O)[C@@H]1O' },
  { name: 'Ibuprofen', smiles: 'CC(C)Cc1ccc(cc1)C(C)C(=O)O' },
];

export default function SmilesInput({ value, onChange, disabled }: SmilesInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleExampleClick = useCallback((smiles: string) => {
    onChange(smiles);
  }, [onChange]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <label
          htmlFor="smiles-input"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Enter SMILES
        </label>
        <textarea
          id="smiles-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          placeholder="Enter a SMILES string, e.g., CC(=O)Oc1ccccc1C(=O)O"
          className={`
            w-full px-4 py-3 rounded-lg border-2 transition-colors
            font-mono text-lg resize-none
            ${isFocused ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300'}
            ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}
            focus:outline-none
          `}
          rows={2}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="text-sm text-gray-500 self-center">Examples:</span>
        {EXAMPLES.map((example) => (
          <button
            key={example.name}
            onClick={() => handleExampleClick(example.smiles)}
            disabled={disabled}
            className={`
              px-3 py-1 text-sm rounded-full border
              transition-colors
              ${disabled
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-white hover:bg-blue-50 hover:border-blue-300 text-gray-700'
              }
            `}
          >
            {example.name}
          </button>
        ))}
      </div>
    </div>
  );
}
