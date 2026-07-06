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

import {ImmutableArray} from "./immutable_array";
import {checkArgument, checkNotNull} from "./validation/preconditions";

/**
 * Implements the GetMergedString algorithm.
 * <p>
 * Merges a list of strings of equal length into a single string by combining them character-wise. For each position, the algorithm sums the ranks
 * of the characters from all input strings and uses the result modulo the alphabet size to determine the output character.
 * </p>
 *
 * @param strings the list of strings to be merged. All strings must be in the given alphabet and have the same size. Must be non-null.
 * @param alphabet the alphabet in which to merge the strings. Must be non-null and contain at least two characters.
 * @return the merged string
 * @throws NullPointerError if {@code strings} or {@code alphabet} is null.
 * @throws IllegalArgumentError if:
 * <ul>
 *     <li>the alphabet contains fewer than two characters;</li>
 *     <li>the list of strings is empty;</li>
 *     <li>the strings in the list have different sizes;</li>
 *     <li>any of the strings contains characters not in the alphabet.</li>
 * </ul>
 */
export function getMergedString(strings: string[], alphabet: ImmutableArray<string>): string {
	// Input.
	const s: string[] = checkNotNull(strings);
	const A: ImmutableArray<string> = checkNotNull(alphabet);

	checkArgument(A.length >= 2, "The alphabet must contain at least two characters.");
	checkArgument(s.length > 0, "The array of strings must not be empty.");
	checkArgument(s.every(S_i => S_i.length > 0), "The strings must have at least one character.");
	checkArgument(s.every(S_i => S_i.length === s[0].length), "All strings must have the same length.");
	checkArgument(s.every(S_i => S_i.split("").every(c_i_j => A.includes(c_i_j))),
		"All strings must be defined in the given alphabet.");

	const k = s.length;
	const n = s[0].length;
	const N = A.length;

	const range = (start: number, end: number): number[] => Array.from(new Array(end - start).keys()).map(x => x + start);

	// Operation.
	return range(0, n)
		.map(j => range(0, k)
			.map(i => A.indexOf(s[i].charAt(j))) // = rank_A(c_i_j)
			.reduce((x, rank_A_c_i_j) => x + rank_A_c_i_j, 0))
		.map(x => x % N)
		.map(x => A.get(x)) // = rank_A^-1(x)
		.join("");
}