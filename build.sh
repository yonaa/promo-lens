#!/bin/sh
# src/* -> demo/index.html (single file)
cd "$(dirname "$0")" && { cat src/head.html src/base.css src/app.css src/ribbon.css src/density.css src/fonts.css; printf '</style>\n</head>\n<body>\n<header id="top"></header>\n<main id="view"></main>\n<script>\n'; cat src/data.js src/map.js src/engine.js src/ribbon.js src/kit.js src/app.js src/pages.js; printf '\n</script>\n</body>\n</html>\n'; } > demo/index.html && wc -c demo/index.html
