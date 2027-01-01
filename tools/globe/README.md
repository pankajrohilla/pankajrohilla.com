The globe on the home page. To rebuild after editing globe.src.js:

    npm i d3-geo esbuild
    npx esbuild globe.src.js --bundle --minify --format=iife --target=es2019 --outfile=../../globe.js

The scroll (its texts are at the top of scroll.src.js):

    npx esbuild scroll.src.js --bundle --minify --format=iife --target=es2019 --outfile=../../scroll.js

Coastlines: Natural Earth (public domain), simplified from world-atlas. d3-geo license: d3-geo-LICENSE.txt.

The workshop lamp that switches light and dark:

    npx esbuild light.src.js --bundle --minify --format=iife --target=es2019 --outfile=../../light.js
