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
import {Primes} from "../../src/math/primes";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {NullPointerError} from "../../src/error/null_pointer_error";

describe("Primes isSmallPrime", () => {
	test("with a null value throws a NullPointerError", () => {
		expect(() => Primes.isSmallPrime(null)).toThrow(NullPointerError);
	});

	test("with a non-integer value throws an IllegalArgumentError", () => {
		expect(() => Primes.isSmallPrime(3.5)).toThrow(new IllegalArgumentError("The number to check must be an integer. [number to check: 3.5]"));
	});

	test("with a value bigger than the maximum int throws an IllegalArgumentError", () => {
		expect(() => Primes.isSmallPrime(2147483648)).toThrow(new IllegalArgumentError("The number to check should not be bigger than 2147483647"));
	});

	test("with prime values returns true", () => {
		[2, 3, 5, 7, 11, 13, 7919].forEach(n => expect(Primes.isSmallPrime(n)).toBe(true));
	});

	test("with non-prime values returns false", () => {
		[1, 4, 6, 9, 15, 100].forEach(n => expect(Primes.isSmallPrime(n)).toBe(false));
	});
});
