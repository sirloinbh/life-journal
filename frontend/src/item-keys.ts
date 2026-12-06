import { apiKey } from './lib/query';

// The paths and query keys of the lists under an item. They sit under the item list key, so a change that refreshes
// the items also refreshes them, and the item panel reads the counts through the same keys as the tab bodies (#335).
export const quotesPath = (itemId: number) => `/api/items/${itemId}/quotes`;
export const quotesKey = (itemId: number) => apiKey('/api/items', itemId, 'quotes');
export const logsPath = (itemId: number) => `/api/items/${itemId}/logs`;
export const logsKey = (itemId: number) => apiKey('/api/items', itemId, 'logs');
export const photosKey = (itemId: number) => apiKey('/api/items', itemId, 'photos');
