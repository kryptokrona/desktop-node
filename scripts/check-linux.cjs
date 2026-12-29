const fs = require('fs')
const path = require('path')
const {Arch} = require('electron-builder')

module.exports = ({electronPlatformName, arch, appOutDir}) => {
    if (electronPlatformName !== 'linux') return
    if (arch !== Arch.x64) throw new Error('Only Linux x64 is supported')

    // Check the staged file: electron-builder can skip a missing extraResource.
    const daemon = path.join(appOutDir, 'resources/bin/kryptokronad')
    const hint = 'Install an executable Linux x64 kryptokronad at bin/linux-x64/kryptokronad'
    if (!fs.existsSync(daemon) || !fs.lstatSync(daemon).isFile()) throw new Error(hint)
    const header = Buffer.alloc(64)
    const fd = fs.openSync(daemon, 'r')
    try {
        // ELF64, little endian, executable or PIE, EM_X86_64.
        if (!(fs.fstatSync(fd).mode & 0o100) ||
            fs.readSync(fd, header) !== header.length ||
            header.toString('hex', 0, 7) !== '7f454c46020101' ||
            ![2, 3].includes(header.readUInt16LE(16)) ||
            header.readUInt16LE(18) !== 62) throw new Error(hint)
    } finally {
        fs.closeSync(fd)
    }
}
