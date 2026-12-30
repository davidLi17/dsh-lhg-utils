// This fork requires the Session and browser APIs from DSH 0.4.1-alpha.1.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { validateTypertManifest } from '@deepseek-ai/dsh-typert-loader'

const require = createRequire(import.meta.url)
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
const version = '0.4.1-alpha.1'
for (const target of process.argv.slice(2)) assert.equal(target, version, 'Unsupported DSH version')
const hostPackages = new Set([...pkg.dsh.client.inject, ...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)]
  .filter(name => name.startsWith('@deepseek-ai/dsh-')))
for (const name of hostPackages) assert.equal(require(name + '/package.json').version, version, name)
for (const name of pkg.dsh.client.inject) require.resolve(name + '/client')
const host = await import('../lib/index.js')
assert.equal(host.name, 'michengai-btw')
const { TYPERT } = await import('../lib/typert.host.js')
const { default: remote } = await import(pkg.name + '/remote')
assert.equal((await import(pkg.name + '/typert')).TYPERT, TYPERT)
assert.equal(TYPERT.package, pkg.name)
assert.equal(TYPERT.face, 'host')
validateTypertManifest(pkg.name, TYPERT)
assert.equal(remote.package, pkg.name)
assert.deepEqual(TYPERT.invocations.map(d => d.id), Object.keys(remote.methods).map(key => pkg.name + '#' + key))
console.log(`DSH ${version}: ${hostPackages.size} packages, ${pkg.dsh.client.inject.length} client entries and both Typert methods passed`)
await import('./test-loader-compatibility.mjs')
