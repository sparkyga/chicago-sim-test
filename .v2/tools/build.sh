#!/bin/bash
# build.sh OUT suite…  builds suites from the current dir without running them
OUTD=$1; shift
node --input-type=module -e "
import { build } from '$PWD/node_modules/vite/dist/node/index.js';
const root=process.cwd(), dir=root+'/tests/sim/', todo=process.argv.slice(1);
await build({ root, configFile:false, logLevel:'error', publicDir:false, ssr:{noExternal:true}, build:{ ssr:true, outDir:'$OUTD', emptyOutDir:true, minify:false, target:'es2023', rollupOptions:{ input:Object.fromEntries(todo.map((n)=>[n, dir+n+'.sim.mjs'])), output:{entryFileNames:'[name].mjs'} } } });
" "$@"
