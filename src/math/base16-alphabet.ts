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

