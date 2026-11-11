# candidates/vibe-v50-partial — Vibe Code DTBv50 partial checkpoint

**Status: INCOMPLETE and UNMERGED. Preservation only — do not treat as a build candidate.**

- **Root:** branch `setup/dtb-v50-vibe`, rooted on pin `5af76f6eafda08cebfe2bf73ead7dbe4dbd8da8e` (`setup/dtb-v49-source`). That pin was independently verified read-only: all 115/115 sha256 entries in `candidates/dtb-v49-SOURCE-CHECKPOINT.json` match the files at the commit.
- **Origin:** a Vibe Code sandbox session that received only a 7-file DTBv49 chat attachment (index.html, studio.html, app.js, studio.js, sw.js, LICENSES.md, START HERE.txt). The attachment's `app.js` sha256 `50ff6a4fb83faad2bb34c19063e6305f5ef316ed0dc4bb9332fd9c3dd6351d94` is byte-identical to `candidates/dtb-v49/dist/drop-the-beat/app.js` at the pin (likewise studio.js `07d654e7…` and sw.js `ee261182…`). The sandbox workspace had been wiped; `css/`, `assets/icon.svg`, `manifest.webmanifest`, the `js/` sources, the v49 tests and the v49 README were **not** in the attachment and were **not** reconstructed here.
- **`package/`** — the exact 8 partial files, copied byte-for-byte. Deltas vs the v49 dist at the pin:
  - `app.js`: DTBv50 edits — four new grooves (`onedrop`, `techno`, `disco`, `afrobeat`), a "🎲 Surprise me" option in "Load a groove…", and the swing repair in the groove loader (`n = setSwing(n, g.spec.swing || 50)` instead of only setting swing when the groove specifies one, so Shuffle's 66% no longer leaks into the next groove).
  - `sw.js`: offline cache name `drop-the-beat-files-v2` → `v3`.
  - `README.md`: Vibe-written v50 documentation (the accepted v49 README is `candidates/dtb-v49/README.md`).
  - All other files are unchanged v49 dist files.
- **`dev-tests/`** — dev-only Playwright suite (not shipped, no node_modules): `playwright.config.js`, `tests/grooves.spec.js`, `package.json`, `package-lock.json`. Evidence: 7/7 green in headless Chromium against a loopback-only server (127.0.0.1), plus a negative control showing the swing-leak test fails on the unmodified v49 bundle. Nothing ran on iPhone/iPad/Safari, by ear, or with a screen reader.
- **Excluded by design:** secrets, player saves, `node_modules`, test-results, ZIPs, and any reconstructed/missing files.
- **`SHA256SUMS.json`** — sha256 of every file in this directory except the sums file itself.
- **Companion chats:** GPT owner chat https://chatgpt.com/c/6af4722b-d040-83e8-a66e-bce7bb1fbb81 · Claude Code session https://claude.ai/code/session_012VZmtdf263gwnugHwZYq6d · this Vibe Code session (received the DTBv49 attachment, upload message `a9e7dd93-25e5-4343-8f27-5bfe28491ea9`).
- **Next action (GPT, before any human test):** reconcile `candidates/dtb-v49/` (full source at the pin) against this partial — port the swing repair and the groove additions onto `js/ui/views/machine.js` in the real source, rebuild `dist/`, rerun the credited unit (57/57) and browser (67/67) suites plus `dev-tests/` here. Do not merge this branch as-is: it patches only the dist bundle. Human testing waits for that reconciliation.
- **Holds unchanged:** recording/mic hold stands; The Studio remains a standalone module; no deployment, no spend, no public release, no merge with v49.

DTB SETUPv2
This goes to GPT.
