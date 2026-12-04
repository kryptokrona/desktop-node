const { createHash } = require('node:crypto');
const { writeFile } = require('node:fs/promises');
const path = require('node:path');
const AdmZip = require('adm-zip');

const release = 'https://github.com/kryptokrona/kryptokrona/releases/download/v1.2.2/kryptokrona-windows-x64.zip';
const sha256 = '73288c256f928313c5724b77b2c6f55250618503d692b0eb27b48647d5355ca8';

module.exports = async function packageWindowsDaemon({ electronPlatformName, appOutDir }) {
    if (electronPlatformName !== 'win32') return;

    const response = await fetch(release);
    if (!response.ok) throw new Error('Windows daemon download failed: HTTP ' + response.status);
    const archive = Buffer.from(await response.arrayBuffer());
    if (createHash('sha256').update(archive).digest('hex') !== sha256) {
        throw new Error('Windows daemon archive did not match the pinned release checksum');
    }

    const daemon = new AdmZip(archive).readFile('kryptokronad.exe');
    if (!daemon) throw new Error('Windows daemon missing from release archive');
    await writeFile(path.join(appOutDir, 'resources', 'bin', 'kryptokronad.exe'), daemon);
};
