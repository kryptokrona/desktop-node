const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const {Arch} = require('electron-builder')
const check = require('./check-linux.cjs')

const appOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'xkrnode test-'))
const context = {appOutDir, electronPlatformName: 'linux', arch: Arch.x64}
const daemon = path.join(appOutDir, 'resources/bin/kryptokronad')
const invalid = () => assert.throws(() => check(context), /Install an executable/)

try {
    check({...context, electronPlatformName: 'darwin'})
    assert.throws(() => check({...context, arch: Arch.arm64}), /Only Linux x64/)
    invalid()
    fs.mkdirSync(path.dirname(daemon), {recursive: true})
    fs.writeFileSync(daemon, Buffer.alloc(64), {mode: 0o755})
    invalid()
    // Use a system executable as a fixture. Never launch it.
    fs.copyFileSync('/usr/bin/true', daemon)
    fs.chmodSync(daemon, 0o644)
    invalid()
    fs.chmodSync(daemon, 0o755)
    check(context)
    const bytes = fs.readFileSync(daemon)
    bytes.writeUInt16LE(183, 18) // EM_AARCH64
    fs.writeFileSync(daemon, bytes)
    invalid()
} finally {
    fs.rmSync(appOutDir, {recursive: true, force: true})
}
