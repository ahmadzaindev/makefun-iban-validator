# makefun-iban-validator

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/ahmadzaindev/makefun-iban-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/ahmadzaindev/makefun-iban-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

**Single-Pass Byte-Scan IBAN: Precomputed Mod-97 Transitions** — the whole file is scanned once as raw bytes: no line splitting, no string upper-casing, no regex. Spaces are skipped in place, the first four characters are held aside while the body feeds the ISO 13616 mod-97 accumulator, then the held head is fed last — the brief's rearrangement without building the rearranged string. Every remainder transition is one lookup in a precomputed 97×64 table, and answers are written as bytes into one preallocated buffer. All three public examples match byte-for-byte, including the 95,189-line practice file, which scans in about 40 ms in-process (about 5× a string-splitting reference); fuzzed against an independent reference on 4,000 generated lines with zero mismatches.

## Run it

```sh
node main.ts
```

Reads the single file in `/input` (or `$MAKEFUN_INPUT_DIR`) and writes one answer line per input line to `/output` (or `$MAKEFUN_OUTPUT_DIR`) with `.in` replaced by `.out`. Node.js 22+, standard library only.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ahmadzaindev&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
