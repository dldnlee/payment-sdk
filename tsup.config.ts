import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'toss/index': 'src/toss/index.ts',
    'paypal/index': 'src/paypal/index.ts',
  },
  format: ['cjs', 'esm'],
  dts: true,
  clean: true,
  sourcemap: true,
  splitting: false,
  treeshake: true,
  minify: false,
  external: [
    'react',
    '@tosspayments/tosspayments-sdk',
    '@paypal/react-paypal-js',
  ],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
});
