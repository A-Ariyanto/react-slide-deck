/**
 * A utility module that provides functions for navigating between different views in the application
 * and managing URL query parameters related to slide indices. It includes functions to navigate to a
 * specific path, extract the current slide index from the URL, and update the URL with a new slide index.
 */
export const navigateTo = (path: string) => {
  if (window.location.pathname === path) {
    return;
  }

  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
};

/**
 * A helper function to extract the current slide index from the URL query parameters. 
 * It returns the slide index as a zero-based number,
 */
export const getSlideIndexFromCurrentUrl = (): number | null => {
  const params = new URLSearchParams(window.location.search);
  const value = params.get("slide");
  if (!value) {
    return null;
  }

  const slideNumber = Number(value);
  if (!Number.isInteger(slideNumber) || slideNumber < 1) {
    return null;
  }

  return slideNumber - 1;
};

/**
 * A helper function to update the current URL with the given slide index as a query parameter. It uses 
 * the History API to replace the current state without causing a page reload.
 */
export const setSlideIndexInCurrentUrl = (slideIndex: number) => {
  const params = new URLSearchParams(window.location.search);
  params.set("slide", String(slideIndex + 1));
  const query = params.toString();
  const nextUrl = query
    ? `${window.location.pathname}?${query}`
    : window.location.pathname;

  window.history.replaceState({}, "", nextUrl);
};
