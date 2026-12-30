export const textSizes = [
  { id: 'standard', name: 'Standard', scale: 1 },
  { id: 'large', name: 'Large', scale: 1.2 },
  { id: 'larger', name: 'Larger', scale: 1.4 },
] as const;

export type TextSize = (typeof textSizes)[number]['id'];
