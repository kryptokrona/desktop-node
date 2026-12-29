# Kryptokrona desktop node

<p>
<a href="https://chat.kryptokrona.se">
    <img src="https://img.shields.io/discord/562673808582901793?label=Discord&logo=Discord&logoColor=white&style=flat">
</a> 
<a href="https://github.com/swepool/hugin-faucet/issues">
    <img src="https://img.shields.io/github/issues/kryptokrona/desktop-node">
</a>
<a href="https://github.com/kryptokrona/hugin-cache/pulls">
    <img src="https://img.shields.io/github/issues-pr/kryptokrona/desktop-node">
</a>
<a href="https://github.com/kryptokrona/hugin-cache/commits/main">
    <img src="https://img.shields.io/github/commit-activity/m/kryptokrona/desktop-node">
</a>
<a href="https://github.com/kryptokrona/hugin-cache/graphs/contributors">
    <img src="https://img.shields.io/github/contributors/kryptokrona/desktop-node">
</a>
<a href="https://twitter.com/kryptokrona">
    <img src="https://img.shields.io/twitter/follow/kryptokrona">
</a>
</p>

## A simple UI for running a node

<img width="612" alt="image" src="https://user-images.githubusercontent.com/36674091/185747988-7dd0c6e7-77f6-479e-a9fa-ee73a294ae33.png">

# Technologies

- Sveltekit
- Electron
- Kryptokrona

## Linux x64 build

Build on Linux x86-64 with Node.js, npm, tar and gzip. Supply a trusted
Linux x64 `kryptokronad` separately. For Ubuntu 22.04 the upstream
[v1.2.2 release](https://github.com/kryptokrona/kryptokrona/releases/tag/v1.2.2)
provides `kryptokrona-ubuntu-22.zip`. Verify the source and extract only
`kryptokronad`. The build checks the executable bit and selected ELF fields.
Check provenance and runtime dependencies separately. Leave the existing
`bin/kryptokrona` alone.

```sh
npm ci
node scripts/check-linux.test.cjs
install -Dm755 /path/to/kryptokronad bin/linux-x64/kryptokronad
npm run build -- --linux --x64 --publish never
```

Extract `dist/xkrnode-<version>.tar.gz` and run `./xkrnode` from the extracted
directory as a regular user. Keep `resources/` next to the executable. On Linux,
the red window button minimizes the app. Tray **Hide** still requires tray
**Show** to reopen the window. **Start node** starts
the bundled daemon, which uses disk space and network bandwidth. Its RPC
listener binds to `127.0.0.1:11898`. The v1.2.2 mainnet daemon uses
`~/.kryptokrona` for data and listens on `0.0.0.0:11897` for peer connections.
The dashboard checks local RPC every five seconds. When the request completes,
it also queries `https://blocksum.org/api/json_rpc` for supply. That site can
see your IP address. If unavailable, the dashboard may show `null XKR`.

CORS allows the packaged renderer
(`app://-`) or, in development, the local Vite origin (`http://localhost:3000`
by default). CORS does not authenticate local clients. The log is
`kryptokronad.log` in Electron's user data directory. **Restart** waits for
the previous daemon to exit. Tray **Quit** sends SIGINT and exits without
waiting. A stuck daemon can block a restart or outlive the app.

## Donate

### Bitcoin (BTC)
bc1ql97dlhhexma7agkk7gmg76t7ljycuqc9xgr4vl


### Monero (XMR)
49AWzFTrZZvDKNzCUHPSXm5ZUyBrFan7xXXrKmfS6ircfcTAeiXBH1Yg99V4jiiEdT8RYhXvEiAgbMjEzq8AJJCbAd5ckJG


### Kryptokrona (XKR)
SEKReXXU9aJPiwjX2XkpbK8ACMWbUNXcYPxUVSiUYpNdhj8Z2snEy8CjjorZUNyswQNfzAmVWuGksU72Sf3Kq79Zd3fJWHq4Nyx


# Help and Support

For questions and support please use the channel #support in Kryptokrona Discord server. The issue tracker is for bug reports and feature discussions only.

# Contributors

The following contributors have either helped to start this project, have contributed
code, are actively maintaining it (including documentation), or in other ways
being awesome contributors to this project. **We'd like to take a moment to recognize them.**

[<img src="https://github.com/Swepool.png?size=72" alt="mjovanc" width="72">](https://github.com/Swepool)

# License

The license is GPL-3.0 License.
