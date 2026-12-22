// Used by build.mjs. Tailwind reads the built pages and keeps only the classes they use.
module.exports = {
    content: ['./index.html', './*/index.html', './privacy.html'],
    theme: {
        extend: {
            colors: {
                waqf: {50: '#f2fcf9', 100: '#d0f2ea', 500: '#10b981', 900: '#064e3b'},
            },
            fontFamily: {
                arabic: ['system-ui', 'Segoe UI', 'Tahoma', 'sans-serif'],
            },
        },
    },
};
