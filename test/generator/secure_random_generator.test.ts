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
import {SecureRandomGenerator} from "../../src/generator/secure_random_generator";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";

describe("SecureRandomGenerator genRandomBytes", () => {
	test("with a non-integer size throws an IllegalArgumentError", () => {
		expect(() => SecureRandomGenerator.genRandomBytes(3.5)).toThrow(new IllegalArgumentError("The size must be an integer. [size: 3.5]"));
	});

	test("with a negative size throws an IllegalArgumentError", () => {
		expect(() => SecureRandomGenerator.genRandomBytes(-1)).toThrow(new IllegalArgumentError("The size must be a positive number greater than or equal to 0."));
	});

	test("with a valid size returns a byte array of that size", () => {
		expect(SecureRandomGenerator.genRandomBytes(16).length).toBe(16);
	});
});
