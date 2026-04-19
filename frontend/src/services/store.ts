import { API_BASE_URL } from "../lib/api";

type ErrorResponse = { error?: string }

export type Presentation = {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  createdAt: number;
  defaultBackground?: SlideBackground;
  slides?: Slide[];
  revisionHistory?: PresentationHistoryEntry[];
}

export type PresentationSnapshot = {
  name: string;
  description: string;
  thumbnail: string;
  defaultBackground?: SlideBackground;
  slides?: Slide[];
}

export type PresentationHistoryEntry = {
  savedAt: number;
  snapshot: PresentationSnapshot;
}

export type AppStore = {
  presentations?: Presentation[];
}

export type SlideElementBase = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  layer: number;
}

export type SlideTextElement = SlideElementBase & {
  type: 'text';
  text: string;
  fontSizeEm: number;
  color: string;
  fontFamily: string;
}

export type SlideImageElement = SlideElementBase & {
  type: 'image';
  src: string;
  alt: string;
}

export type SlideVideoElement = SlideElementBase & {
  type: 'video';
  src: string;
  autoPlay: boolean;
}

export type SlideCodeElement = SlideElementBase & {
  type: 'code';
  code: string;
  fontSizeEm: number;
}

export type SlideElement =
  | SlideTextElement
  | SlideImageElement
  | SlideVideoElement
  | SlideCodeElement;

export type SlideBackground =
  | { type: 'solid'; color: string }
  | { type: 'gradient'; from: string; to: string }
  | { type: 'image'; src: string };

export type Slide = {
  id: string;
  background?: SlideBackground;
  elements?: SlideElement[];
}

/**
 * A service module that provides functions for interacting with the application's store API, including
 * fetching the current store data and updating it. The `getStore` function retrieves the current state of the store,
 * while the `putStore` function updates the store with new data. Both functions require an authentication token and
 * handle errors appropriately by throwing exceptions with relevant messages.
 */
const authHeaders = (token: string): Record<string, string> => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
});

export const getStore = async (token: string): Promise<AppStore> => {
  const response = await fetch(`${API_BASE_URL}/store`, {
    method: 'GET',
    headers: authHeaders(token),
  });

  const data = (await response.json()) as { store?: AppStore } & ErrorResponse;

  if (!response.ok) {
    throw new Error(data.error ?? 'Failed to load dashboard data.');
  }

  return data.store ?? {};
};

export const putStore = async (token: string, store: AppStore): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/store`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ store }),
  });

  if (response.ok) return;

  const data = (await response.json()) as ErrorResponse;
  throw new Error(data.error ?? 'Failed to save presentation.');
};