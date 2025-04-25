/*
 * Copyright 2025 Swiss Post Ltd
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
	String.fromCharCode(parseInt('0x0041', 16)), // A (U+0041)
	String.fromCharCode(parseInt('0x0042', 16)), // B (U+0042)
	String.fromCharCode(parseInt('0x0043', 16)), // C (U+0043)
	String.fromCharCode(parseInt('0x0044', 16)), // D (U+0044)
	String.fromCharCode(parseInt('0x0045', 16)), // E (U+0045)
	String.fromCharCode(parseInt('0x0046', 16)), // F (U+0046)
	String.fromCharCode(parseInt('0x0047', 16)), // G (U+0047)
	String.fromCharCode(parseInt('0x0048', 16)), // H (U+0048)
	String.fromCharCode(parseInt('0x0049', 16)), // I (U+0049)
	String.fromCharCode(parseInt('0x004A', 16)), // J (U+004A)

	String.fromCharCode(parseInt('0x004B', 16)), // K (U+004B)
	String.fromCharCode(parseInt('0x004C', 16)), // L (U+004C)
	String.fromCharCode(parseInt('0x004D', 16)), // M (U+004D)
	String.fromCharCode(parseInt('0x004E', 16)), // N (U+004E)
	String.fromCharCode(parseInt('0x004F', 16)), // O (U+004F)
	String.fromCharCode(parseInt('0x0050', 16)), // P (U+0050)
	String.fromCharCode(parseInt('0x0051', 16)), // Q (U+0051)
	String.fromCharCode(parseInt('0x0052', 16)), // R (U+0052)
	String.fromCharCode(parseInt('0x0053', 16)), // S (U+0053)
	String.fromCharCode(parseInt('0x0054', 16)), // T (U+0054)

	String.fromCharCode(parseInt('0x0055', 16)), // U (U+0055)
	String.fromCharCode(parseInt('0x0056', 16)), // V (U+0056)
	String.fromCharCode(parseInt('0x0057', 16)), // W (U+0057)
	String.fromCharCode(parseInt('0x0058', 16)), // X (U+0058)
	String.fromCharCode(parseInt('0x0059', 16)), // Y (U+0059)
	String.fromCharCode(parseInt('0x005A', 16)), // Z (U+005A)
	String.fromCharCode(parseInt('0x0061', 16)), // a (U+0061)
	String.fromCharCode(parseInt('0x0062', 16)), // b (U+0062)
	String.fromCharCode(parseInt('0x0063', 16)), // c (U+0063)
	String.fromCharCode(parseInt('0x0064', 16)), // d (U+0064)

	String.fromCharCode(parseInt('0x0065', 16)), // e (U+0065)
	String.fromCharCode(parseInt('0x0066', 16)), // f (U+0066)
	String.fromCharCode(parseInt('0x0067', 16)), // g (U+0067)
	String.fromCharCode(parseInt('0x0068', 16)), // h (U+0068)
	String.fromCharCode(parseInt('0x0069', 16)), // i (U+0069)
	String.fromCharCode(parseInt('0x006A', 16)), // j (U+006A)
	String.fromCharCode(parseInt('0x006B', 16)), // k (U+006B)
	String.fromCharCode(parseInt('0x006C', 16)), // l (U+006C)
	String.fromCharCode(parseInt('0x006D', 16)), // m (U+006D)
	String.fromCharCode(parseInt('0x006E', 16)), // n (U+006E)

	String.fromCharCode(parseInt('0x006F', 16)), // o (U+006F)
	String.fromCharCode(parseInt('0x0070', 16)), // p (U+0070)
	String.fromCharCode(parseInt('0x0071', 16)), // q (U+0071)
	String.fromCharCode(parseInt('0x0072', 16)), // r (U+0072)
	String.fromCharCode(parseInt('0x0073', 16)), // s (U+0073)
	String.fromCharCode(parseInt('0x0074', 16)), // t (U+0074)
	String.fromCharCode(parseInt('0x0075', 16)), // u (U+0075)
	String.fromCharCode(parseInt('0x0076', 16)), // v (U+0076)
	String.fromCharCode(parseInt('0x0077', 16)), // w (U+0077)
	String.fromCharCode(parseInt('0x0078', 16)), // x (U+0078)

	String.fromCharCode(parseInt('0x0079', 16)), // y (U+0079)
	String.fromCharCode(parseInt('0x007A', 16)), // z (U+007A)
	String.fromCharCode(parseInt('0x0030', 16)), // 0 (U+0030)
	String.fromCharCode(parseInt('0x0031', 16)), // 1 (U+0031)
	String.fromCharCode(parseInt('0x0032', 16)), // 2 (U+0032)
	String.fromCharCode(parseInt('0x0033', 16)), // 3 (U+0033)
	String.fromCharCode(parseInt('0x0034', 16)), // 4 (U+0034)
	String.fromCharCode(parseInt('0x0035', 16)), // 5 (U+0035)
	String.fromCharCode(parseInt('0x0036', 16)), // 6 (U+0036)
	String.fromCharCode(parseInt('0x0037', 16)), // 7 (U+0037)

	String.fromCharCode(parseInt('0x0038', 16)), // 8 (U+0038)
	String.fromCharCode(parseInt('0x0039', 16)), // 9 (U+0039)
	String.fromCharCode(parseInt('0x002B', 16)), // + (U+002B)
	String.fromCharCode(parseInt('0x002F', 16)), // / (U+002F)
]);

