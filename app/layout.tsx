import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SMILES Tokenizer Visualizer',
  description: 'Visualize how BPE tokenization works on molecular SMILES strings',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
