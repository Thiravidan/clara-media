const ts = (): string => new Date().toISOString();

export const logger = {
  info:  (...a: unknown[]): void => { console.log(`[INFO ${ts()}]`, ...a); },
  warn:  (...a: unknown[]): void => { console.warn(`[WARN ${ts()}]`, ...a); },
  error: (...a: unknown[]): void => { console.error(`[ERR  ${ts()}]`, ...a); },
};
