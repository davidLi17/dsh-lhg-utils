import { build } from 'esbuild'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
await mkdir(new URL('../lib', import.meta.url), { recursive: true })
await rm(new URL('../lib/types', import.meta.url), { recursive: true, force: true })
await cp('src/sidechat/typert', 'lib', { recursive: true })
await build({ entryPoints: ['src/index.ts'], outfile: 'lib/index.js', bundle: true, platform: 'node', format: 'esm', packages: 'external', target: 'node22' })
const client = await build({
  write: false,
  entryPoints: ['src/client/index.tsx'], outfile: 'lib/client.js', bundle: true,
  platform: 'browser', format: 'cjs', target: 'es2022',
  loader: { '.module.css': 'local-css', '.css': 'text' }, jsx: 'automatic',
  // Same runtime dependencies as the official 0.4.1-alpha.2 browser factory.
  external: ['react-dom', 'react', 'zod', '@deepseek-ai/cordis', '@deepseek-ai/dsh-client-store', '@deepseek-ai/dsh-client-ui-primitives/client'],
  define: { 'process.env.NODE_ENV': '"production"' },
  banner: { js: `window.__ModuleLoader__.load({id:${JSON.stringify(pkg.name)},factory:(require)=>{const module={exports:{}};const exports=module.exports;` },
})
const css = client.outputFiles.find(file => file.path.endsWith('.css')).text
const js = client.outputFiles.find(file => file.path.endsWith('.js')).text
await writeFile('lib/client.js', js + `\nconst SIDECHAT_CSS = ${JSON.stringify(css)};\nreturn module.exports;}});\n`)
// The Host and browser declare different Cordis services under the same key (sessions).
for (const project of ['tsconfig.build.json', 'tsconfig.client.json']) {
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--emitDeclarationOnly', '--rootDir', 'src', '--project', project], { stdio: 'inherit' })
}
