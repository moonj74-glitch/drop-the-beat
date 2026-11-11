# Validation and render limits

These limits are set from **supported editor capabilities**, not chosen circularly.

| Capability (product choice, v0.1) | Value |
|---|---|
| Pattern length | 1–4 bars of 4/4 (1,536 ticks); validator allows any meter num 1–16, den 2/4/8/16 with whole-tick bars |
| Patterns per creation | 8 |
| Sections / repeats | 64 / 16, arrangement ≤ 128 bars of 4/4 (49,152 ticks) |
| Tempo | Validator 40–240 BPM, UI 60–180 |
| Densest editor bar | 6 drum lanes × 16 + bass 16 + melody 8 + one held triad = 123 events |
| Extension data allowance | depth 8, 2,000 nodes, 16 KiB |

| Limit | Derivation |
|---|---|
| Events per pattern | 123 × 4 bars × 2 headroom = 984 → **1,000** |
| Events per creation | 1,000 × 8 = **8,000** |
| Creation bytes | Fixture `tests/fixtures/max-supported-creation.json` (8 densest 4-bar patterns, max-depth ext) = 194,384 bytes × 2, rounded to 16 KiB = **393,216** |
| Workspace / import bytes | **4 MiB**: below typical ~5 MiB localStorage quotas. This bounds parsing only. |
| Parse depth | Structural nesting to a pattern inside a save code (8) + ext allowance (8) + 2 = **18** |
| Parse nodes | `bytes/2 + 2`. This can never reject a document within its byte limit. |
| Render | Longest supported render 768 s + tails. Memory budget 320 MB (160 MB when `deviceMemory < 4`). Over budget → FAILED with the estimate; nothing is shortened. |

- **There is no creation-count limit.** The library is bounded only by real storage.
- When storage is full, the save is NOT_WRITTEN with an explanation and an export option.
- Over-limit data is **rejected, never truncated**. Tests cover one pattern over the count limit and one section over the length limit.
