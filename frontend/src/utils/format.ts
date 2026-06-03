export const clsx = (...xs: (string | false | null | undefined)[]): string => xs.filter(Boolean).join(' ');

export const timeAgo = (d: string | Date): string => {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return `${Math.floor(s)}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
};

export const initials = (name = ''): string =>
  name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
