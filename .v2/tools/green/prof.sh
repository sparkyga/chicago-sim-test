#!/bin/bash
# Milliseconds to build the blocks at some places, step by step: .v2/tools/green/prof.sh -1296,-2287 700,100      Run it from the top of the repository.
. .v2/setup >/dev/null; node -e "
import('vite').then(async ({ build }) => { await build({ root: process.cwd(), configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: process.env.OUT + '/prof', emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { prof: process.cwd() + '/.v2/tools/green/prof.entry.mjs' }, output: { entryFileNames: '[name].mjs' } } } }); });" && node $OUT/prof/prof.mjs "$@"
