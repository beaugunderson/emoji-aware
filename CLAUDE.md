# emoji-aware

- One CommonJS module, `emoji-aware.js`, with hand-written types in `emoji-aware.d.ts`; no runtime dependencies.
- `split` is `Intl.Segmenter` graphemes; `isEmoji` is a start-character test plus a keycap regex, and a test checks it accepts every `\p{RGI_Emoji}` single code point on the running Node.
- `test/emoji-characters.js` builds a corpus from `emojilib` 2.x (the 2.x data format; 3.x and later changed it).
- `pnpm coverage` holds 100% coverage; `pnpm lint` runs eslint, prettier, and `tsc` over the JSDoc types.
- Grapheme and emoji data depend on the Node's ICU, so CI tests Node 22, 24, and 26.
- Public repo: no attribution lines in commits, PRs, or issues.
