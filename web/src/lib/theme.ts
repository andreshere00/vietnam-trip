/** The theme on screen: the one chosen with the toggle or, without a choice, the system's. */
export const prefersDark = () => {
  const chosen = document.documentElement.dataset.theme;
  return chosen ? chosen === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};
