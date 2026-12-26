/// <reference types="vitest" />
import { defineConfig } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { globSync } from 'node:fs';
import { UserConfig as VitestUserConfig } from 'vitest/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const sourceFiles = (pattern: string) => globSync(pattern).map(file => './' + file.replaceAll('\\', '/').replace(/^\.\//, '')).sort();

interface UserConfig extends VitestUserConfig {
  test: {
    globals: boolean;
    environment: string;
    setupFiles: string[];
    include: string[];
    exclude: string[];
    alias: Record<string, string>;
  };
}

export default defineConfig({
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      '@client': path.resolve(__dirname, './src/scripts/client'),
      '@assets': path.resolve(__dirname, './src/assets'),
    },
  },
  build: {
    outDir: 'dist',
    target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
    chunkSizeWarningLimit: 1000, // in kBs
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['excalibur'],
          'game-core': sourceFiles('./src/scripts/client/core/**/*.ts'),
          'mini-arcade': sourceFiles('./src/scripts/client/projects/miniArcade/**/*.ts'),
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/scripts/tests/setup.ts'],
    include: ['src/scripts/tests/**/*Test.ts', 'src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    exclude: ['node_modules', 'dist', '.idea', '.git', '.cache'],
    alias: {
      '@client': path.resolve(__dirname, './src/scripts/client'),
    },
    coverage: {
      reporter: ['text', 'json', 'html'],
      include: ['src/scripts/client/**/*.ts'],
      exclude: [
        '**/*.d.ts', // Exclude all files ending with "d.ts"
        'node_modules/**',
        'dist/**',
        'coverage/**',
        'src/assets/**',
      ],
    },
  },
} as UserConfig);
