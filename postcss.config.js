const autoprefixer = require('autoprefixer');
const postcss = require('postcss');
const tailwindcss = require('tailwindcss');

// The EmDash admin ships finished Tailwind 4 styles, and Tailwind 3 fails on them. So only the site's own styles go
// through Tailwind here.
module.exports = {
    plugins: [
        {
            postcssPlugin: 'site-styles',
            async Once(root, { result }) {
                const { from } = result.opts;
                if (from?.includes('/node_modules/')) {
                    return;
                }
                // A new Tailwind for each file: it keeps the @config of dashboard.css for the files after it.
                const { messages } = await postcss([tailwindcss(), autoprefixer()]).process(root, { from });
                // The messages tell Vite which files to watch.
                result.messages.push(...messages);
            },
        },
    ],
};
