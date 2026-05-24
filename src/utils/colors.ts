export const PALETTE_NAMES: Record<string, string> = {
  '#E8593C': 'Ember',
  '#F2A623': 'Honey',
  '#5DCAA5': 'Sage',
  '#378ADD': 'Ocean',
  '#D4537E': 'Rose',
  '#7F77DD': 'Lavender',
  '#2C2C2A': 'Charcoal',
  '#B4B2A9': 'Stone',
};

export function getColorName(hex: string): string {
  return PALETTE_NAMES[hex] ?? 'Color';
}

export function generateInviteCode(length = 6): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function formatRelativeDate(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
