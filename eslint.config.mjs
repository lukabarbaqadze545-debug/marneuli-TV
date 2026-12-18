import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores(['.next/**', 'next-env.d.ts']),
  {
    rules: {
      // Browser-local records are read after hydration to keep server and client HTML consistent.
      'react-hooks/set-state-in-effect': 'off',
      // Editorial photography is already optimized and bundled as local WebP files.
      '@next/next/no-img-element': 'off',
    },
  },
]);
