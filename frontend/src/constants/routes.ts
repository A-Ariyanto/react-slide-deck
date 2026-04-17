export const ROUTES = {
  landing: '/',
  login: '/login',
  register: '/register',
  dashboard: '/dashboard',
  presentationBase: "/presentation",
} as const;

export const buildPresentationRoute = (presentationId: string): string =>
  `${ROUTES.presentationBase}/${encodeURIComponent(presentationId)}`;

export const buildPresentationPreviewRoute = (presentationId: string): string =>
  `${ROUTES.presentationBase}/${encodeURIComponent(presentationId)}/preview`;

export const getPresentationIdFromPath = (path: string): string | null => {
  const match = path.match(/^\/presentation\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
};

export const getPreviewPresentationIdFromPath = (path: string): string | null => {
  const match = path.match(/^\/presentation\/([^/]+)\/preview$/);
  return match ? decodeURIComponent(match[1]) : null;
};