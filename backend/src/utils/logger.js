const ts = () => new Date().toISOString();

export const logger = {
  info:  (...a) => console.log(`[INFO ${ts()}]`, ...a),
  warn:  (...a) => console.warn(`[WARN ${ts()}]`, ...a),
  error: (...a) => console.error(`[ERR  ${ts()}]`, ...a),
};
