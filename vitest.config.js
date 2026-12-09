import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

// The `leaflet` devDependency is 2.0; 1.9 is installed as `leaflet-v1`. Its
// package entry is UMD, so point straight at its ESM build.
const leaflet1 = resolve(import.meta.dirname, 'node_modules/leaflet-v1/dist');

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./test/setup.js'],
    include: ['test/**/*.test.js', 'src/**/*.test.js'],
    coverage: {
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.js'],
      exclude: ['src/**/*.test.js'],
    },
    // The same suite runs once per supported Leaflet major version.
    // `leafletVersion` lets a test check which one it really got.
    projects: [
      {
        extends: true,
        test: { name: 'leaflet 2', provide: { leafletVersion: '2.' } },
      },
      {
        extends: true,
        resolve: {
          alias: [
            {
              find: /^leaflet$/,
              replacement: `${leaflet1}/leaflet-src.esm.js`,
            },
          ],
        },
        test: { name: 'leaflet 1.9', provide: { leafletVersion: '1.9.' } },
      },
    ],
  },
  resolve: {
    alias: [{ find: '@', replacement: resolve(import.meta.dirname, './src') }],
  },
});
