import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  target: 'node22',
  clean: true,
  // The contract package ships TypeScript source; bundle it so Node runs plain JS.
  noExternal: ['@humanizer/contract'],
});
