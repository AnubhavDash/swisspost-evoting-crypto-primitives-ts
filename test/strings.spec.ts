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

import {ImmutableArray} from "../src/immutable_array";
import {getMergedString} from "../src/strings";
import {BASE16_ALPHABET} from "../src/math/base16-alphabet";
import {BASE64_ALPHABET} from "../src/math/base64-alphabet";
import {NullPointerError} from "../src/error/null_pointer_error";
import {IllegalArgumentError} from "../src/error/illegal_argument_error";
import {RandomService} from "../src/math/random_service";

/**
 * Tests for the {@link getMergedString()} method.
 * <p>
 * Covers:
 * <ul>
 *   <li>Null strings list or null alphabet throws NullPointerError.</li>
 *   <li>Alphabet of size 0 throws an IllegalArgumentError</li>
 *   <li>Empty strings list throws IllegalArgumentError.</li>
 *   <li>List of empty strings throws IllegalArgumentError.</li>
 *   <li>Single empty string throws IllegalArgumentError.</li>
 *   <li>Strings of different lengths throw IllegalArgumentError.</li>
 *   <li>Non-compliant character at beginning, middle, or end throws IllegalArgumentError (parameterized).</li>
 *   <li>Single input string returns that string unchanged.</li>
 *   <li>Output length equals input string length.</li>
 *   <li>Permuted input strings give the same output.</li>
 *   <li>Output string is in the same alphabet as the input strings.</li>
 *   <li>Valid inputs across multiple alphabets produce the expected merged string (parameterized).</li>
 * </ul>
 */
describe("calling getMergedString", () => {

	const randomService = new RandomService();
	const alphabets: ImmutableArray<string>[] = [BASE16_ALPHABET, BASE64_ALPHABET];

	let alphabet: ImmutableArray<string>;
	let strings: string[];

	beforeEach(() => {
		alphabet = alphabets[randomService.nextInt(2)];
		let n = randomService.nextInt(100) + 1;
		let k = randomService.nextInt(10) + 1;
		strings = Array.from({length: k}, () => randomService.genRandomString(n, alphabet));
	});

	test("with null input throws a NullPointerError", () => {
		expect(() => getMergedString(null, BASE16_ALPHABET)).toThrow(new NullPointerError());
		expect(() => getMergedString(["1"], null)).toThrow(new NullPointerError());
	});

	test("with alphabet of size 0 throws an IllegalArgumentError", () => {
		const emptyAlphabet: ImmutableArray<string> = ImmutableArray.of();
		expect(() => getMergedString(["1"], emptyAlphabet)).toThrow(new IllegalArgumentError("The alphabet must contain at least two characters."));
	});

	test("with alphabet of size 1 throws an IllegalArgumentError", () => {
		const singleCharAlphabet: ImmutableArray<string> = ImmutableArray.of("a");
		expect(() => getMergedString(["a"], singleCharAlphabet)).toThrow(new IllegalArgumentError("The alphabet must contain at least two characters."));
	});

	test("with empty input throws an IllegalArgumentError", () => {
		expect(() => getMergedString([], BASE16_ALPHABET)).toThrow(new IllegalArgumentError("The array of strings must not be empty."));
	});

	test("with empty strings throws an IllegalArgumentError", () => {
		expect(() => getMergedString(["", ""], BASE16_ALPHABET)).toThrow(new IllegalArgumentError("The strings must have at least one character."));
	});

	test("with single empty string throws an IllegalArgumentError", () => {
		expect(() => getMergedString(["a", "", "b"], BASE16_ALPHABET)).toThrow(new IllegalArgumentError("The strings must have at least one character."));
	});

	test("with strings of different length throws an IllegalArgumentError", () => {
		expect(() => getMergedString(["a", "bc"], BASE16_ALPHABET)).toThrow(new IllegalArgumentError("All strings must have the same length."));
	});

	interface GetMergedStringTestParameters {
		strings: string[];
		alphabet: ImmutableArray<string>
	}

	function provideNonCompliantCharacterPosition(): GetMergedStringTestParameters[] {
		return [
			{strings: ['0123', 'GDEF'], alphabet: BASE16_ALPHABET},
			{strings: ['0123', 'DEGF'], alphabet: BASE16_ALPHABET},
			{strings: ['0123', 'DEFG'], alphabet: BASE16_ALPHABET},
		]
	}

	test.each(provideNonCompliantCharacterPosition())("with string not in alphabet throws an IllegalArgumentError", ({strings, alphabet}) => {
		expect(() => getMergedString(strings, alphabet)).toThrow(new IllegalArgumentError("All strings must be defined in the given alphabet."));
	});

	test("with a single input string returns that string", () => {
		const inputString: string = randomService.genRandomString(randomService.nextInt(10) + 1, alphabet)
		expect(getMergedString([inputString], alphabet)).toBe(inputString)
	});

	test.each(Array.from({length: 100}))("output length equals input string length", () => {
		expect(getMergedString(strings, alphabet).length).toBe(strings[0].length);
	});

	test.each(Array.from({length: 100}))("permuted input strings give the same output", () => {
		const n = randomService.nextInt(10) + 1;
		const a = randomService.genRandomString(n, alphabet);
		const b = randomService.genRandomString(n, alphabet);
		const c = randomService.genRandomString(n, alphabet);
		const result = getMergedString([a, b, c], alphabet);
		expect(getMergedString([a, c, b], alphabet)).toBe(result);
		expect(getMergedString([c, a, b], alphabet)).toBe(result);
	});

	test.each(Array.from({length: 100}))("output string is in the given alphabet", () => {
		const result = getMergedString(strings, alphabet);
		expect(result.split("").every(c => alphabet.includes(c))).toBe(true);
	});

	interface GetMergedStringTestParametersAndOutput {
		strings: string[];
		alphabet: ImmutableArray<string>;
		expectedMergedString: string;
	}

	function provideGetMergedStringArguments(): GetMergedStringTestParametersAndOutput[] {
		return [
			{strings: ['0'], alphabet: BASE16_ALPHABET, expectedMergedString: '0'},
			{strings: ['0'], alphabet: BASE64_ALPHABET, expectedMergedString: '0'},
			{strings: ['0123', '6789'], alphabet: BASE16_ALPHABET, expectedMergedString: '68AC'},
			{strings: ['0123', '6789'], alphabet: BASE64_ALPHABET, expectedMergedString: 'uwy0'},
			{strings: ['5FD', 'AA4', '17F'], alphabet: BASE16_ALPHABET, expectedMergedString: '000'},
			{strings: ['Duh', 'ast', 'jmy'], alphabet: BASE64_ALPHABET, expectedMergedString: 'AAA'}
		]
	}

	test.each(provideGetMergedStringArguments())('calling getMergedString with specific input returns expected output', ({
																															 strings,
																															 alphabet,
																															 expectedMergedString
																														 }) => {
		expect(getMergedString(strings, alphabet)).toBe(expectedMergedString);
	});
});
