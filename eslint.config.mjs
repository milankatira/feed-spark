import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const config = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'next-env.d.ts',
      // The widget has its own config.
      'widget/**',
      'public/widget.umd.js',
    ],
  },
  ...nextVitals,
  ...nextTypescript,
  {
    // New in Next 16. Existing code still has to be moved over to these.
    rules: {
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/purity': 'warn',
    },
  },
];

export default config;
