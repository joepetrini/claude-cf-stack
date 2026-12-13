// Copies htmx from node_modules into public/js, so the app serves it itself at the version
// package.json pins: no outside script host. Run after changing the version: `pnpm vendor`.
// The copy is committed.
import { copyFileSync, readFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync('node_modules/htmx.org/package.json', 'utf8'))
copyFileSync('node_modules/htmx.org/dist/htmx.min.js', 'public/js/htmx.min.js')
console.log(`public/js/htmx.min.js is htmx ${version}.`)
