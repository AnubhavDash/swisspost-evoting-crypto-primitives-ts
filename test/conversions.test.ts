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
import {NullPointerError} from "../src/error/null_pointer_error";
import {ImmutableBigInteger} from "../src/immutable_big_integer";
import {ImmutableUint8Array} from "../src/immutable_uint8Array";
import {IllegalArgumentError} from "../src/error/illegal_argument_error";
import {TestRandomService} from "./tools/math/test_random_service";
import {
	byteArrayToInteger,
	integerToByteArray,
	integerToFixedLengthByteArray,
	integerToString,
	stringToByteArray,
	stringToInteger
} from "../src/conversions";

const randomService = new TestRandomService();

describe("Conversions", () => {

	describe("integerToByteArray", () => {

		test("with null throws NullPointerError", () => {
			expect(() => integerToByteArray(null)).toThrow(NullPointerError);
		});

		test("of zero returns empty byte array", () => {
			const zero = ImmutableBigInteger.ZERO;
			const expected = ImmutableUint8Array.from([]);
			const converted = integerToByteArray(zero);
			expect(converted).toEqual(expected);
		});

		test.each([
			[ImmutableBigInteger.fromNumber(128), ImmutableUint8Array.from([0x80])],
			[ImmutableBigInteger.fromNumber(255), ImmutableUint8Array.from([0xFF])],
			[ImmutableBigInteger.fromNumber(256), ImmutableUint8Array.from([1, 0])],
			[ImmutableBigInteger.fromString("2147483648"), ImmutableUint8Array.from([0x80, 0, 0, 0])],
		])("of specific value returns expected bytes (%#)", (value, expected) => {
			expect(integerToByteArray(value)).toEqual(expected);
		});

		test("with negative input throws IllegalArgumentError", () => {
			const value = ImmutableBigInteger.fromNumber(-1);
			expect(() => integerToByteArray(value)).toThrow(IllegalArgumentError);
		});

		test("produces canonical form without leading zeros", () => {
			for (let i = 0; i < 10; i++) {
				const size = randomService.nextInt(32) + 1;
				const value = randomService.genRandomIntegerOfLength(size)
					.add(ImmutableBigInteger.ONE);
				const converted = integerToByteArray(value);

				expect(converted.length).toBeGreaterThan(0);
				expect(converted.get(0)).not.toBe(0);
			}
		});

		test("round-trip preserves value", () => {
			for (let i = 0; i < 10; i++) {
				const size = randomService.nextInt(32) + 1;
				const value = randomService.genRandomIntegerOfLength(size);
				const cycledValue = byteArrayToInteger(integerToByteArray(value));
				expect(cycledValue.equals(value)).toBe(true);
			}
		});
	});

	describe("integerToFixedLengthByteArray of", () => {
		test("null biginteger throws", () => {
			expect(() => integerToFixedLengthByteArray(null, 1)).toThrow(NullPointerError);
		});

		test("negative biginteger throws", () => {
			expect(() => integerToFixedLengthByteArray(ImmutableBigInteger.fromNumber(-1), 1)).toThrow(IllegalArgumentError);
		});

		test("m smaller than byte length of x throws", () => {
			const value: ImmutableBigInteger = ImmutableBigInteger.fromNumber(256);

			expect(() => integerToFixedLengthByteArray(value, 1)).toThrow(new IllegalArgumentError("The desired length m must be greater than or equal to the byte length of x."));
		});

		test("non-integer length throws", () => {
			expect(() => integerToFixedLengthByteArray(ImmutableBigInteger.ZERO, 3.5)).toThrow(new IllegalArgumentError("The desired length must be an integer. [desired length: 3.5]"));
		});

		test("null length throws", () => {
			expect(() => integerToFixedLengthByteArray(ImmutableBigInteger.ZERO, null)).toThrow(NullPointerError);
		});

		test("zero biginteger with length 1 is one zero byte", () => {
			const expected: ImmutableUint8Array = ImmutableUint8Array.from([0]);
			const converted: ImmutableUint8Array = integerToFixedLengthByteArray(ImmutableBigInteger.ZERO, 1);

			expect(expected).toEqual<ImmutableUint8Array>(converted);
		});

		test("zero biginteger with length 2 is two zero bytes", () => {
			const expected: ImmutableUint8Array = ImmutableUint8Array.from([0, 0]);
			const converted: ImmutableUint8Array = integerToFixedLengthByteArray(ImmutableBigInteger.ZERO, 2);

			expect(expected).toEqual<ImmutableUint8Array>(converted);
		});

		test("256 biginteger with length 2 is two bytes", () => {
			const expected: ImmutableUint8Array = ImmutableUint8Array.from([1, 0]);
			const converted: ImmutableUint8Array = integerToFixedLengthByteArray(ImmutableBigInteger.fromNumber(256), 2);

			expect(expected).toEqual<ImmutableUint8Array>(converted);
		});

		test("256 biginteger with length 4 is zero-padded", () => {
			const expected: ImmutableUint8Array = ImmutableUint8Array.from([0, 0, 1, 0]);
			const converted: ImmutableUint8Array = integerToFixedLengthByteArray(ImmutableBigInteger.fromNumber(256), 4);

			expect(expected).toEqual<ImmutableUint8Array>(converted);
		});

		test("with m equal to byte length is same as integerToByteArray", () => {
			const randomService = new TestRandomService();
			for (let i = 0; i < 100; i++) {
				const value: ImmutableBigInteger = randomService.genRandomInteger(ImmutableBigInteger.fromNumber(32)).add(ImmutableBigInteger.ONE);
				const byteLen = Math.max(Math.ceil(value.bitLength() / 8), 1);

				expect(integerToFixedLengthByteArray(value, byteLen)).toEqual(integerToByteArray(value));
			}
		});
	});

	describe("byteArrayToInteger", () => {

		test("with null throws NullPointerError", () => {
			expect(() => byteArrayToInteger(null)).toThrow(NullPointerError);
		});

		test("with empty byte array returns zero", () => {
			expect(byteArrayToInteger(ImmutableUint8Array.from([])).equals(ImmutableBigInteger.ZERO)).toBe(true);
		});

		test("large byte array 0x01 0x00 ... 0x00 returns the corresponding power of 256", () => {
			const bytes = new Uint8Array(200000);
			bytes[0] = 0x01;

			expect(byteArrayToInteger(ImmutableUint8Array.from(bytes)).equals(ImmutableBigInteger.ONE.shiftLeft(8 * (bytes.length - 1)))).toBe(true);
		});

		test.each([
			[ImmutableUint8Array.from([0x80]), ImmutableBigInteger.fromNumber(128)],
			[ImmutableUint8Array.from([0x00]), ImmutableBigInteger.ZERO],
			[ImmutableUint8Array.from([0x00, 0x00]), ImmutableBigInteger.ZERO],
			[ImmutableUint8Array.from([0x00, 0x80]), ImmutableBigInteger.fromNumber(128)],
			[ImmutableUint8Array.from([1, 0]), ImmutableBigInteger.fromNumber(256)],
		])("of specific bytes returns expected value (%#)", (bytes, expected) => {
			expect(byteArrayToInteger(bytes).equals(expected)).toBe(true);
		});

		test.each([
			[ImmutableUint8Array.from([0x00, 0x01]), ImmutableUint8Array.from([0x01])],
			[ImmutableUint8Array.from([0x00, 0x00, 0x01]), ImmutableUint8Array.from([0x01])],
		])("canonicalization: re-encoding non-canonical input removes leading zeros (%#)", (nonCanonical, expectedCanonical) => {
			expect(integerToByteArray(byteArrayToInteger(nonCanonical))).toEqual(expectedCanonical);
		});

		test("round-trip preserves value", () => {
			for (let i = 0; i < 10; i++) {
				const size = randomService.nextInt(32) + 1;
				const value = randomService.genRandomIntegerOfLength(size);
				const cycledValue = byteArrayToInteger(integerToByteArray(value));
				expect(cycledValue.equals(value)).toBe(true);
			}
		});

		test("optimized implementation is equivalent to specification", () => {
			const boundaryByteArrays: ImmutableUint8Array[] = [
				ImmutableUint8Array.from([]),
				ImmutableUint8Array.from([0x00]),
				ImmutableUint8Array.from([0xff]),
				ImmutableUint8Array.from([0x00, 0x00, 0x80]),
				ImmutableUint8Array.from([0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff])
			];
			const randomByteArrays: ImmutableUint8Array[] = Array.from({length: 200}, () => randomService.randomBytes(randomService.nextInt(400)));
			const randomByteArraysWithLeadingZeros: ImmutableUint8Array[] = Array.from({length: 10}, (_, leadingZeros) =>
				ImmutableUint8Array.from([...new Array<number>(leadingZeros).fill(0x00), ...randomService.randomBytes(48).toArray()]));

			[...boundaryByteArrays, ...randomByteArrays, ...randomByteArraysWithLeadingZeros]
				.forEach(bytes => expect(byteArrayToInteger(bytes).equals(byteArrayToIntegerSpec(bytes))).toBe(true));
		});

		function byteArrayToIntegerSpec(B: ImmutableUint8Array): ImmutableBigInteger {
			let x: ImmutableBigInteger = ImmutableBigInteger.ZERO;
			for (let i = 0; i < B.length; i++) {
				x = ImmutableBigInteger.BYTE_BASE.multiply(x).add(ImmutableBigInteger.fromNumber(B.get(i)));
			}
			return x;
		}
	});

	describe("stringToInteger", () => {

		test("with null throws NullPointerError", () => {
			expect(() => stringToInteger(null)).toThrow(NullPointerError);
		});

		test.each([
			["0", ImmutableBigInteger.ZERO],
			["1", ImmutableBigInteger.ONE],
			["1001", ImmutableBigInteger.fromNumber(1001)],
			["0021", ImmutableBigInteger.fromNumber(21)],
		])("with valid input \"%s\" returns expected value", (s, expected) => {
			expect(stringToInteger(s).equals(expected)).toBe(true);
		});

		test("with all zeros returns zero", () => {
			expect(stringToInteger("0000").equals(ImmutableBigInteger.ZERO)).toBe(true);
		});

		test("with large 100+ digit input is handled correctly", () => {
			const largeDecimalString = "1" + "0".repeat(99);
			const converted = stringToInteger(largeDecimalString);
			expect(integerToString(converted)).toBe(largeDecimalString);
		});

		test.each([
			[""],
			["A"],
			["1A"],
			["A1"],
			["+1"],
			["1+"],
			["-1"],
			["1-"],
			["1 1"],
			[" 1"],
			["1 "],
		])("with invalid input \"%s\" throws IllegalArgumentError", (s) => {
			expect(() => stringToInteger(s)).toThrow(new IllegalArgumentError(`The string to convert ${s} is not a valid non-negative decimal representation of a BigInteger.`));
		});
	});

	describe("integerToString", () => {

		test("with null throws NullPointerError", () => {
			expect(() => integerToString(null)).toThrow(NullPointerError);
		});

		test("with negative input throws IllegalArgumentError", () => {
			expect(() => integerToString(ImmutableBigInteger.fromNumber(-1))).toThrow(IllegalArgumentError);
		});

		test.each([
			[ImmutableBigInteger.ZERO, "0"],
			[ImmutableBigInteger.fromNumber(42), "42"],
		])("of specific value returns expected string (%#)", (value, expected) => {
			expect(integerToString(value)).toBe(expected);
		});
	});

	describe("integerToString round-trip", () => {

		test("zero preserves value", () => {
			const value = ImmutableBigInteger.ZERO;
			const cycledValue = stringToInteger(integerToString(value));
			expect(cycledValue.equals(value)).toBe(true);
		});

		test("random BigInteger preserves value", () => {
			for (let i = 0; i < 10; i++) {
				const size = randomService.nextInt(32) + 1;
				const value = randomService.genRandomIntegerOfLength(size);
				const cycledValue = stringToInteger(integerToString(value));
				expect(cycledValue.equals(value)).toBe(true);
			}
		});
	});

	describe("stringToByteArray", () => {

		test("with null throws NullPointerError", () => {
			expect(() => stringToByteArray(null)).toThrow(NullPointerError);
		});

		test("with empty string returns empty byte array", () => {
			expect(stringToByteArray("")).toEqual(ImmutableUint8Array.from([]));
		});

		test.each([
			["\uD800"],   // Unpaired high surrogate
			["\uDC00"],   // Unpaired low surrogate
			["text\uD800"], // High surrogate at end
			["\uDC00text"], // Low surrogate at start
		])("with unpaired surrogates \"%s\" throws IllegalArgumentError", (str) => {
			expect(() => stringToByteArray(str)).toThrow(IllegalArgumentError);
			expect(() => stringToByteArray(str)).toThrow("The string does not correspond to a valid sequence of UTF-8 encoding.");
		});

		test.each([
			["😀", ImmutableUint8Array.from([0xF0, 0x9F, 0x98, 0x80])], // U+1F600, surrogate pair
			["€", ImmutableUint8Array.from([0xE2, 0x82, 0xAC])],        // U+20AC, 3-byte
		])("of known characters \"%s\" returns expected UTF-8 bytes", (input, expected) => {
			expect(stringToByteArray(input)).toEqual(expected);
		});
	});
});
