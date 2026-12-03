[![ci]](https://github.com/beaugunderson/emoji-aware/actions/workflows/ci.yml)
[![downloads]](https://www.npmjs.com/package/emoji-aware)
[![version]](https://www.npmjs.com/package/emoji-aware)

[ci]: https://github.com/beaugunderson/emoji-aware/actions/workflows/ci.yml/badge.svg
[downloads]: https://img.shields.io/npm/dm/emoji-aware.svg
[version]: https://img.shields.io/npm/v/emoji-aware.svg

## emoji-aware

Emoji-aware unicode string utilities for JavaScript.

Splitting a string by code unit or code point breaks emoji apart: a family emoji is seven code points, a flag is two, and a skin tone is a separate code point after the emoji it modifies. `split` returns user-perceived characters (grapheme clusters) using `Intl.Segmenter`, so each emoji stays whole, and `isEmoji` tells you which of them are emoji.

No runtime dependencies. Requires Node 22 or later. Grapheme boundaries and emoji properties come from the Unicode data in the running Node, so new emoji work as soon as Node ships them.

## API

Every function takes a string and throws a `TypeError` for anything else.

### `split`

Split a string into characters, keeping emoji intact.

```js
const { split } = require('emoji-aware');

split('cats 😸 are the best')[5];
// '😸'

split('👨‍👩‍👧‍👦🇺🇸');
// ['👨‍👩‍👧‍👦', '🇺🇸']
```

### `isEmoji`

Whether a string is exactly one emoji.

```js
const { isEmoji } = require('emoji-aware');

isEmoji('🤷🏽‍♂️'); // true
isEmoji('❤'); // true
isEmoji('©'); // false
isEmoji('©️'); // true
isEmoji('😸😸'); // false
```

A character is an emoji when it starts with a pictographic code point (`\p{Extended_Pictographic}`), a skin tone, or a regional indicator (flag letter), or when it is a keycap such as `1️⃣`. Every emoji in Unicode's recommended list (`\p{RGI_Emoji}`) qualifies. `©`, `®`, `〰`, and `〽` count only with the emoji variation selector (U+FE0F), and anything carrying the text variation selector (U+FE0E) does not count.

### `onlyEmoji`

Returns only the emoji contained in the string.

```js
const { onlyEmoji } = require('emoji-aware');

onlyEmoji('testing😸');
// ['😸']
```

### `withoutEmoji`

Returns only the non-emoji contained in the string.

```js
const { withoutEmoji } = require('emoji-aware');

withoutEmoji('testing😸');
// ['t', 'e', 's', 't', 'i', 'n', 'g']
```

### `consoleFormat`

Adds a space after each emoji, for terminals that draw an emoji one column wide.

```js
const { consoleFormat } = require('emoji-aware');

consoleFormat('😸:');
// '😸 :'
```

## Development

```sh
pnpm install
pnpm test
pnpm coverage # fails below 100%
pnpm lint # eslint, prettier, tsc
```

## Changelog

### 4.0.0

- `split` returns grapheme clusters from `Intl.Segmenter`, so skin-tone ZWJ sequences such as 🤷🏽‍♂️ stay whole and combining marks stay with their base letter.
- `split`, `onlyEmoji`, and `withoutEmoji` always return an array; lone surrogates and Hangul Jamo Extended-B no longer make them return `false`.
- `consoleFormat` no longer throws on lone surrogates.
- Arrows, math operators, box drawing, circled numbers, and other symbols that are not emoji are no longer reported as emoji.
- Non-string input throws a `TypeError`.
- About 100 times faster: `withoutEmoji` on 1 MB of text takes under 100 ms.
- The Parsimmon parsers (`parsers/`, `lib/`) are removed, along with the `parsimmon` and `lodash.flattendeep` dependencies.
- The npm package ships only the library and its type definitions.
- Requires Node 22 or later.
