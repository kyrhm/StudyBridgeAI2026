# Windows installation

Use a writable folder, Python 3.12 or compatible 3.13 with pip, and a current Edge or Chrome browser. For a Git clone, install Node.js 22 or 24 with npm before launching. The first run downloads dependencies and builds dist. Keep API keys in backend/.env only. Open the folder in VS Code and run .\Start-Windows.bat from the PowerShell terminal.

The launcher checks frontend/dist and, when Node is installed, compares a digest of index.html and src against dist/version.txt. Modified sources require Node.js 22 or 24 and npm. If needed it installs the locked dependencies and runs npm run build. Without Node it serves the packaged assets. A clean installation uses backend/.venv-studio if backend/.venv is missing or has a broken interpreter. Pinned Python versions are checked before pip runs. Port 8000 must be free. If startup fails, read the error above the final prompt and verify Python with py -0p. Check network access to package registries during initial installation.

## Development
Keep the backend running. In a second PowerShell terminal run .\Dev-Windows.bat and open http://localhost:5173. Vite proxies /api. The development origin has separate browser storage. From frontend use npm.cmd ci followed by npm.cmd run build for a normal TypeScript and Vite release. Restart the Python server if dist did not previously exist.

The distributed assets were built offline. build.mjs normally delegates to build:vite. Its emergency path requires the prepared runtime chunks in dist and SB_BABEL pointing to a compatible Playwright Babel bundle. It transpiles this project's current TSX modules with existing libraries, local font assets and Tailwind base CSS. New utility classes, changed dependencies, new icons or changes to the button component require a normal build. Offline builds use the same-origin API.

For optional live generation configure backend/.env privately using the names in backend/.env.example. Leave the credential blank for demonstrations. The launcher does not change configuration files. Keep using the same server address and browser profile for guest access.

