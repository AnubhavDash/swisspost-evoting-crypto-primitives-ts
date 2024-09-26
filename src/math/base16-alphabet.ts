/*
 * (c) Copyright 2024 Swiss Post Ltd.
 */


import {ImmutableArray} from "../immutable_array";

/**
 * The Base 16 Alphabet of "Table 5: The Base 16 Alphabet" from RFC 4648.
 * @type {ImmutableArray<string>} BASE16_ALPHABET
 */
export const BASE16_ALPHABET: ImmutableArray<string> = ImmutableArray.from([
	String.fromCharCode(parseInt('0030', 16)), // 0 (U+0030)
	String.fromCharCode(parseInt('0031', 16)), // 1 (U+0031)
	String.fromCharCode(parseInt('0032', 16)), // 2 (U+0032)
	String.fromCharCode(parseInt('0033', 16)), // 3 (U+0033)

	String.fromCharCode(parseInt('0034', 16)), // 4 (U+0034)
	String.fromCharCode(parseInt('0035', 16)), // 5 (U+0035)
	String.fromCharCode(parseInt('0036', 16)), // 6 (U+0036)
	String.fromCharCode(parseInt('0037', 16)), // 7 (U+0037)

	String.fromCharCode(parseInt('0038', 16)), // 8 (U+0038)
	String.fromCharCode(parseInt('0039', 16)), // 9 (U+0039)
	String.fromCharCode(parseInt('0041', 16)), // A (U+0041)
	String.fromCharCode(parseInt('0042', 16)), // B (U+0042)

	String.fromCharCode(parseInt('0043', 16)), // C (U+0043)
	String.fromCharCode(parseInt('0044', 16)), // D (U+0044)
	String.fromCharCode(parseInt('0045', 16)), // E (U+0045)
	String.fromCharCode(parseInt('0046', 16))  // F (U+0046)
]);

