/*
 * Copyright 2026 Swiss Post Ltd
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */


import {ImmutableArray} from "../immutable_array";

/**
 * The Base 64 Alphabet of "Table 1: The Base 64 Alphabet" from RFC 4648.
 * @type {ImmutableArray<string>} BASE64_ALPHABET
 */
export const BASE64_ALPHABET: ImmutableArray<string> = ImmutableArray.from([
	String.fromCodePoint(0x0041), // A (U+0041)
	String.fromCodePoint(0x0042), // B (U+0042)
	String.fromCodePoint(0x0043), // C (U+0043)
	String.fromCodePoint(0x0044), // D (U+0044)
	String.fromCodePoint(0x0045), // E (U+0045)
	String.fromCodePoint(0x0046), // F (U+0046)
	String.fromCodePoint(0x0047), // G (U+0047)
	String.fromCodePoint(0x0048), // H (U+0048)
	String.fromCodePoint(0x0049), // I (U+0049)
	String.fromCodePoint(0x004A), // J (U+004A)

	String.fromCodePoint(0x004B), // K (U+004B)
	String.fromCodePoint(0x004C), // L (U+004C)
	String.fromCodePoint(0x004D), // M (U+004D)
	String.fromCodePoint(0x004E), // N (U+004E)
	String.fromCodePoint(0x004F), // O (U+004F)
	String.fromCodePoint(0x0050), // P (U+0050)
	String.fromCodePoint(0x0051), // Q (U+0051)
	String.fromCodePoint(0x0052), // R (U+0052)
	String.fromCodePoint(0x0053), // S (U+0053)
	String.fromCodePoint(0x0054), // T (U+0054)

	String.fromCodePoint(0x0055), // U (U+0055)
	String.fromCodePoint(0x0056), // V (U+0056)
	String.fromCodePoint(0x0057), // W (U+0057)
	String.fromCodePoint(0x0058), // X (U+0058)
	String.fromCodePoint(0x0059), // Y (U+0059)
	String.fromCodePoint(0x005A), // Z (U+005A)
	String.fromCodePoint(0x0061), // a (U+0061)
	String.fromCodePoint(0x0062), // b (U+0062)
	String.fromCodePoint(0x0063), // c (U+0063)
	String.fromCodePoint(0x0064), // d (U+0064)

	String.fromCodePoint(0x0065), // e (U+0065)
	String.fromCodePoint(0x0066), // f (U+0066)
	String.fromCodePoint(0x0067), // g (U+0067)
	String.fromCodePoint(0x0068), // h (U+0068)
	String.fromCodePoint(0x0069), // i (U+0069)
	String.fromCodePoint(0x006A), // j (U+006A)
	String.fromCodePoint(0x006B), // k (U+006B)
	String.fromCodePoint(0x006C), // l (U+006C)
	String.fromCodePoint(0x006D), // m (U+006D)
	String.fromCodePoint(0x006E), // n (U+006E)

	String.fromCodePoint(0x006F), // o (U+006F)
	String.fromCodePoint(0x0070), // p (U+0070)
	String.fromCodePoint(0x0071), // q (U+0071)
	String.fromCodePoint(0x0072), // r (U+0072)
	String.fromCodePoint(0x0073), // s (U+0073)
	String.fromCodePoint(0x0074), // t (U+0074)
	String.fromCodePoint(0x0075), // u (U+0075)
	String.fromCodePoint(0x0076), // v (U+0076)
	String.fromCodePoint(0x0077), // w (U+0077)
	String.fromCodePoint(0x0078), // x (U+0078)

	String.fromCodePoint(0x0079), // y (U+0079)
	String.fromCodePoint(0x007A), // z (U+007A)
	String.fromCodePoint(0x0030), // 0 (U+0030)
	String.fromCodePoint(0x0031), // 1 (U+0031)
	String.fromCodePoint(0x0032), // 2 (U+0032)
	String.fromCodePoint(0x0033), // 3 (U+0033)
	String.fromCodePoint(0x0034), // 4 (U+0034)
	String.fromCodePoint(0x0035), // 5 (U+0035)
	String.fromCodePoint(0x0036), // 6 (U+0036)
	String.fromCodePoint(0x0037), // 7 (U+0037)

	String.fromCodePoint(0x0038), // 8 (U+0038)
	String.fromCodePoint(0x0039), // 9 (U+0039)
	String.fromCodePoint(0x002B), // + (U+002B)
	String.fromCodePoint(0x002F), // / (U+002F)
]);

