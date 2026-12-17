import { vi } from 'vitest';

// Tests run against the real Leaflet (2.0, or 1.9 in the "leaflet 1.9"
// project, see vitest.config.js) and jsdom's real DOM.

// Leaflet 2's map watches its container with a ResizeObserver, which jsdom
// does not implement. Nothing here depends on resizing, so a no-op will do.
global.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock fetch for API calls
global.fetch = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
});
