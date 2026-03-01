const shouldLog = import.meta.env.DEV || import.meta.env.VITE_DEBUG_LOGS === "true";

const formatPrefix = (scope) => (scope ? `[${scope}]` : "");

const createLogger = (scope) => {
  const prefix = formatPrefix(scope);

  return {
    info: (...args) => {
      if (shouldLog) {
        console.info(prefix, ...args);
      }
    },
    warn: (...args) => {
      if (shouldLog) {
        console.warn(prefix, ...args);
      }
    },
    error: (...args) => {
      console.error(prefix, ...args);
    },
  };
};

export default createLogger;
