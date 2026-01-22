// Token color utilities

// Vibrant color palette for token visualization
const TOKEN_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#45B7D1', // Sky blue
  '#96CEB4', // Sage
  '#FFEAA7', // Yellow
  '#DDA0DD', // Plum
  '#98D8C8', // Mint
  '#F7DC6F', // Gold
  '#BB8FCE', // Purple
  '#85C1E9', // Light blue
  '#F8B500', // Orange
  '#00CED1', // Cyan
  '#FF7F50', // Coral
  '#9370DB', // Medium purple
  '#20B2AA', // Light sea green
  '#FF69B4', // Hot pink
];

// Get a color for a token ID using consistent hashing
export function getTokenColor(tokenId: number): string {
  return TOKEN_COLORS[tokenId % TOKEN_COLORS.length];
}

// Get contrasting text color (black or white) based on background
export function getContrastColor(bgColor: string): string {
  // Convert hex to RGB
  const hex = bgColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance > 0.5 ? '#000000' : '#FFFFFF';
}

// Get both background and text colors for a token
export function getTokenColors(tokenId: number): { bg: string; text: string } {
  const bg = getTokenColor(tokenId);
  const text = getContrastColor(bg);
  return { bg, text };
}
