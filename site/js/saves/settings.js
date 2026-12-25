/* Small preferences in localStorage, under the "wow-" prefix. Storage can be blocked, so nothing here may throw. */
export const settings = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem('wow-' + key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem('wow-' + key, JSON.stringify(value));
    } catch {
      /* not kept */
    }
  },
};
