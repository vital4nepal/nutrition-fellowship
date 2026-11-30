import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Preloads the two Latin text fonts, so they arrive with the CSS instead of after it.
const preloadFonts = {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml(html, { bundle }) {
        const fonts = Object.keys(bundle ?? {}).filter((file) =>
            /(public-sans|source-serif-4)-latin-wght-normal-.*\.woff2$/.test(file)
        );
        return fonts.map((file) => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${file}`, crossorigin: '' },
            injectTo: 'head',
        }));
    },
};

export default defineConfig({
    plugins: [react({ include: /\.(js|jsx)$/ }), preloadFonts],
    // REACT_APP_ keeps the maintenance switch in Cloudflare Pages working under its old name.
    envPrefix: ['VITE_', 'REACT_APP_'],
    // The components are .js files with JSX in them.
    esbuild: { loader: 'jsx', include: /src\/.*\.js$/, exclude: [] },
    optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
    // Cloudflare Pages serves build/, and the site still supports Safari 15.
    build: { outDir: 'build', target: ['es2020', 'safari15'], sourcemap: false },
    server: { port: 3000 },
});
