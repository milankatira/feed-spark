import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
    define: {
        // Leaves React's development code out of the build.
        'process.env.NODE_ENV': JSON.stringify('production'),
    },
    // Pages that do not declare UTF-8 would garble anything but ASCII.
    esbuild: { charset: 'ascii' },
    plugins: [react()],
    // The app serves the script from its own domain.
    publicDir: false,
    build: {
        outDir: '../public',
        emptyOutDir: false,
        lib: {
            entry: './src/index.jsx',
            name: 'feed-spark-widget',
            formats: ['umd'],
            fileName: () => 'widget.umd.js',
        },
    },
});
