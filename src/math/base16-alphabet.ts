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
 * The Base 16 Alphabet of "Table 5: The Base 16 Alphabet" from RFC 4648.
 * @type {ImmutableArray<string>} BASE16_ALPHABET
 */
export const BASE16_ALPHABET: ImmutableArray<string> = ImmutableArray.from([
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
	String.fromCodePoint(0x0041), // A (U+0041)
	String.fromCodePoint(0x0042), // B (U+0042)
	String.fromCodePoint(0x0043), // C (U+0043)
	String.fromCodePoint(0x0044), // D (U+0044)
	String.fromCodePoint(0x0045), // E (U+0045)
	String.fromCodePoint(0x0046)  // F (U+0046)
]);

