// Desenha as figuras das notificações a partir do elenco: node tools/avisos.mjs > figuras.json  (humor -> SVG de 256)
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
const r = await build({ entryPoints: [fileURLToPath(new URL('../src/elenco.js', import.meta.url))], bundle: true, format: 'esm', write: false, logLevel: 'error' }), { boneco } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'))
const F = { dia: ['ok', '#CDEBDD'], risco: ['triste', '#FFD98A'], sono: ['dorme', '#D9DFFF'] }
console.log(JSON.stringify(Object.fromEntries(Object.entries(F).map(([k, [h, c]]) => [k, `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><clipPath id="c"><circle cx="128" cy="128" r="128"/></clipPath><g clip-path="url(#c)"><rect width="256" height="256" fill="${c}"/>${boneco('capi', { h, n: 0 }).replace(/<g class="b-z">.*?<\/g>/, '').replace('<svg ', '<svg x="0" y="0" width="256" height="256" ').replace(/viewBox="[^"]+"/, 'viewBox="24 16 192 192"')}</g></svg>`]))))
