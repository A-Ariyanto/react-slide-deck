export const navigateTo = (path: string) => {
  if (window.location.pathname === path) {
    return;
  }

  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
};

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

export const setSlideIndexInCurrentUrl = (slideIndex: number) => {
  const params = new URLSearchParams(window.location.search);
  params.set("slide", String(slideIndex + 1));
  const query = params.toString();
  const nextUrl = query
    ? `${window.location.pathname}?${query}`
    : window.location.pathname;

  window.history.replaceState({}, "", nextUrl);
};
