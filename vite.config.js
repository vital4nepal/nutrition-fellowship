import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react({ include: /\.(js|jsx)$/ })],
    // REACT_APP_ keeps the maintenance switch in Cloudflare Pages working under its old name.
    envPrefix: ['VITE_', 'REACT_APP_'],
    // The components are .js files with JSX in them.
    esbuild: { loader: 'jsx', include: /src\/.*\.js$/, exclude: [] },
    optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
    // Cloudflare Pages serves build/, and the site still supports Safari 15.
    build: { outDir: 'build', target: ['es2020', 'safari15'], sourcemap: false },
    server: { port: 3000 },
});
