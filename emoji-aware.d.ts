/** Split a string into user-perceived characters (grapheme clusters), keeping each emoji whole. */
export function split(string: string): string[];

/** Whether a string is exactly one emoji. */
export function isEmoji(string: string): boolean;

/** The emoji in a string, in order. */
export function onlyEmoji(string: string): string[];

/** The characters of a string that are not emoji, in order. */
export function withoutEmoji(string: string): string[];

/** Add a space after each emoji, for terminals that draw an emoji one column wide. */
export function consoleFormat(string: string): string;
