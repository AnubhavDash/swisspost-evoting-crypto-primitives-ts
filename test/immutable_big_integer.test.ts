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
import {ImmutableBigInteger} from "../src/immutable_big_integer";
import {VerificatumBigInteger as BigInteger} from "../src/verificatum_big_integer";
import {TestRandomService} from "./tools/math/test_random_service";
import {IllegalArgumentError} from "../src/error/illegal_argument_error";
import {NullPointerError} from "../src/error/null_pointer_error";
import {ImmutableUint8Array} from "../src/immutable_uint8Array";

test("calling factories does not throw error", () => {
	const iString = ImmutableBigInteger.fromString("12", 10);
	const iNumber = ImmutableBigInteger.fromNumber(12);
	const iImmutableBigInteger = ImmutableBigInteger.copy(iNumber);

	expect(iString.equals(iNumber)).toBe(true);
	expect(iNumber.equals(iImmutableBigInteger)).toBe(true);

	const iRng = new TestRandomService().genRandomIntegerOfLength(iString.bitLength());
	expect(iRng != null).toBe(true);
});

test("calling with default and specific radix", () => {
	const immutable = ImmutableBigInteger.fromNumber(16);
	const immutable2 = ImmutableBigInteger.fromString("10", 16);

	expect(immutable.equals(immutable2)).toBe(true);
});

test("to string(16) yields normalized hexadecimal representation", () => {
	const hexBigInt = ImmutableBigInteger.fromString("000D", 16);

	expect(hexBigInt.toString(16)).toEqual("0D")
});

test("delegate add method return same result", () => {
	let mutable: BigInteger = new BigInteger("12", 10);
	const immutable = ImmutableBigInteger.fromNumber(12);

	const expected: BigInteger = mutable.add(new BigInteger("2", 10));
	const actual: ImmutableBigInteger = immutable.add(ImmutableBigInteger.fromNumber(2));

	expect(expected.equals(actual.toBigInteger())).toBe(true);
});

test("delegate bitLength method return same result", () => {
	let mutable: BigInteger = new BigInteger("47", 10);
	const immutable = ImmutableBigInteger.fromNumber(47);

	expect(mutable.bitLength() === immutable.bitLength()).toBe(true);
});

test("delegate compareTo method return same result", () => {
	let mutable: BigInteger = new BigInteger("12", 10);
	const immutable = ImmutableBigInteger.fromNumber(12);

	const expected: number = mutable.compareTo(new BigInteger("2", 10));
	const actual: number = immutable.compareTo(ImmutableBigInteger.fromNumber(2));

	expect(expected === actual).toBe(true);
});

test("delegate gcd method return same result", () => {
	let mutable: BigInteger = new BigInteger("12", 10);
	const immutable = ImmutableBigInteger.fromNumber(12);

	const expected: BigInteger = mutable.gcd(new BigInteger("2", 10));
	const actual: ImmutableBigInteger = immutable.gcd(ImmutableBigInteger.fromNumber(2));

	expect(expected.equals(actual.toBigInteger())).toBe(true);
});

test("delegate intValue method return same result", () => {
	let mutable: BigInteger = new BigInteger("12", 10);
	const immutable = ImmutableBigInteger.fromNumber(12);

	const expected: number = mutable.intValue();
	const actual: number = immutable.intValue();

	expect(expected === actual).toBe(true);
});

test("delegate mod method return same result", () => {
	let mutable: BigInteger = new BigInteger("12", 10);
	const immutable = ImmutableBigInteger.fromNumber(12);

	const expected: BigInteger = mutable.mod(new BigInteger("5", 10));
	const actual: ImmutableBigInteger = immutable.mod(ImmutableBigInteger.fromNumber(5));

	expect(expected.equals(actual.toBigInteger())).toBe(true);
});

test("delegate modInverse method return same result", () => {
	let mutable: BigInteger = new BigInteger("12", 10);
	const immutable = ImmutableBigInteger.fromNumber(12);

	const expected: BigInteger = mutable.modInverse(new BigInteger("5"));
	const actual: ImmutableBigInteger = immutable.modInverse(ImmutableBigInteger.fromNumber(5));

	expect(expected.equals(actual.toBigInteger())).toBe(true);
});

test("delegate modPow method return same result", () => {
	let mutable: BigInteger = new BigInteger("12", 10);
	const immutable = ImmutableBigInteger.fromNumber(12);

	const expected: BigInteger = mutable.modPow(new BigInteger("5"), new BigInteger("7"));
	const actual: ImmutableBigInteger = immutable.modPow(ImmutableBigInteger.fromNumber(5), ImmutableBigInteger.fromNumber(7));

	expect(expected.equals(actual.toBigInteger())).toBe(true);
});

test("delegate multiply method return same result", () => {
	let mutable: BigInteger = new BigInteger("12", 10);
	const immutable = ImmutableBigInteger.fromNumber(12);

	const expected: BigInteger = mutable.multiply(new BigInteger("5"));
	const actual: ImmutableBigInteger = immutable.multiply(ImmutableBigInteger.fromNumber(5));

	expect(expected.equals(actual.toBigInteger())).toBe(true);
});

test("delegate negate method return same result", () => {
	let mutable: BigInteger = new BigInteger("12", 10);
	const immutable = ImmutableBigInteger.fromNumber(12);

	expect(mutable.negate().equals(immutable.negate().toBigInteger())).toBe(true);
});

test("delegate signum method return same result", () => {
	let mutable: BigInteger = new BigInteger("12", 10);
	const immutable = ImmutableBigInteger.fromNumber(12);

	expect(mutable.signum() === immutable.signum()).toBe(true);
});

test("delegate testBit method return same result", () => {
	let mutable: BigInteger = new BigInteger("12", 10);
	let mutable2: BigInteger = new BigInteger("7", 10);
	const immutable = ImmutableBigInteger.fromNumber(12);
	const immutable2 = ImmutableBigInteger.fromNumber(7);

	expect(mutable.testBit(0)).toBe(false);
	expect(immutable.testBit(0)).toBe(false);
	expect(mutable2.testBit(0)).toBe(true);
	expect(immutable2.testBit(0)).toBe(true);
});

test("delegate toByteArray method return same result", () => {
	let mutable: BigInteger = new BigInteger("65658133689961323216879791121", 10);
	const immutable = ImmutableBigInteger.fromString("65658133689961323216879791121");

	const expected: number[] = mutable.toByteArray();
	const actual: number[] = immutable.toByteArray();

	expect(expected.every((e, i) => e === actual[i])).toBe(true);
});

test("shiftLeft returns expected result", () => {
	const two = ImmutableBigInteger.fromNumber(2);
	const three = ImmutableBigInteger.fromNumber(3);
	const twentyfour = ImmutableBigInteger.fromNumber(24);

	const twoPow256: ImmutableBigInteger = ImmutableBigInteger.fromString("115792089237316195423570985008687907853269984665640564039457584007913129639936");


	expect(ImmutableBigInteger.ONE.shiftLeft(1).equals(two)).toBe(true);
	expect(two.shiftLeft(0).equals(two)).toBe(true);
	expect(three.shiftLeft(3).equals(twentyfour)).toBe(true);
	expect(ImmutableBigInteger.ONE.shiftLeft(256).equals(twoPow256)).toBe(true);
});

test("delegate toString method return same result", () => {
	let mutable: BigInteger = new BigInteger("12", 10);
	const immutable = ImmutableBigInteger.fromNumber(12);

	expect(mutable.toString() === immutable.toString()).toBe(true);
});

test("fromNumber with a non-integer throws IllegalArgumentError", () => {
	expect(() => ImmutableBigInteger.fromNumber(3.5))
		.toThrow(new IllegalArgumentError("The value must be an integer. [value: 3.5]"));
});

test("fromNumber with a null value throws NullPointerError", () => {
	expect(() => ImmutableBigInteger.fromNumber(null)).toThrow(NullPointerError);
});

describe("fromUnsignedByteArray with", () => {
	const randomService: TestRandomService = new TestRandomService();

	test("null parameter throws NullPointerError", () => {
		expect(() => ImmutableBigInteger.fromUnsignedByteArray(null)).toThrow(NullPointerError);
	});

	// Hand-computed unsigned big-endian values.
	test.each([
		["empty array returns 0", [], 0],
		["[0x00] returns 0", [0x00], 0],
		["[0x01] returns 1", [0x01], 1],
		["[0x7f] returns 127", [0x7f], 0x7f],
		["[0x80] with the high bit set returns 128", [0x80], 0x80],
		["[0xff] with all bits set returns 255", [0xff], 0xff],
		["[0x01, 0x00] returns 256", [0x01, 0x00], 0x0100],
		["[0x00, 0x01, 0x00] with a leading zero byte returns 256", [0x00, 0x01, 0x00], 0x0100],
		["[0x80, 0x00] with the high bit set returns 32768", [0x80, 0x00], 0x8000],
		["[0xff, 0xff] returns 65535", [0xff, 0xff], 0xffff],
		["[0x01, 0x02, 0x03, 0x04] in big-endian order returns 0x01020304", [0x01, 0x02, 0x03, 0x04], 0x01020304],
		["[0xff, 0xff, 0xff, 0xff] returns 2^32 - 1", [0xff, 0xff, 0xff, 0xff], 0xffffffff],
	])("%s", (_description, bytes, expected) => {
		expect(ImmutableBigInteger.fromUnsignedByteArray(ImmutableUint8Array.from(bytes)).equals(ImmutableBigInteger.fromNumber(expected))).toBe(true);
	});

	test.each([
		["[0x00] equals []", [0x00], []],
		["[0x00, 0x00] equals []", [0x00, 0x00], []],
		["[0x00, 0x01] equals [0x01]", [0x00, 0x01], [0x01]],
		["[0x00, 0x80] equals [0x80]", [0x00, 0x80], [0x80]],
		["[0x00, 0x00, 0xff] equals [0xff]", [0x00, 0x00, 0xff], [0xff]],
	])("leading zero bytes %s", (_description, withLeadingZeros, withoutLeadingZeros) => {
		expect(ImmutableBigInteger.fromUnsignedByteArray(ImmutableUint8Array.from(withLeadingZeros))
			.equals(ImmutableBigInteger.fromUnsignedByteArray(ImmutableUint8Array.from(withoutLeadingZeros)))).toBe(true);
	});

	test.each([
		["0", ImmutableBigInteger.ZERO],
		["1", ImmutableBigInteger.ONE],
		["127", ImmutableBigInteger.fromNumber(127)],
		["128", ImmutableBigInteger.fromNumber(128)],
		["255", ImmutableBigInteger.fromNumber(255)],
		["256", ImmutableBigInteger.fromNumber(256)],
		["32768", ImmutableBigInteger.fromNumber(32768)],
		["2^3072 - 1", ImmutableBigInteger.ONE.shiftLeft(3072).subtract(ImmutableBigInteger.ONE)],
	])("byte representation of %s round-trips", (_description, value) => {
		expect(ImmutableBigInteger.fromUnsignedByteArray(ImmutableUint8Array.from(value.toByteArray())).equals(value)).toBe(true);
	});

	test("random byte representations return the represented integer", () => {
		for (let i = 0; i < 100; i++) {
			const value: ImmutableBigInteger = randomService.genRandomIntegerOfLength(randomService.genRandomIntegerInRange(1, 3073));
			expect(ImmutableBigInteger.fromUnsignedByteArray(ImmutableUint8Array.from(value.toByteArray())).equals(value)).toBe(true);
		}
	});

	test("large byte array 0x01 0x00 ... 0x00 returns 256^199999", () => {
		const bytes = new Uint8Array(200000);
		bytes[0] = 0x01;

		expect(ImmutableBigInteger.fromUnsignedByteArray(ImmutableUint8Array.from(bytes)).equals(ImmutableBigInteger.ONE.shiftLeft(8 * 199999))).toBe(true);
	});

	test("optimized implementation is equivalent to specification", () => {
		const specialBytes: number[] = [0x00, 0x7f, 0x80, 0xff];
		const singleByteArrays: number[][] = Array.from({length: 256}, (_, b) => [b]);
		const specialByteCombinations: number[][] = specialBytes.flatMap(b1 => specialBytes.flatMap(b2 => [[b1, b2], ...specialBytes.map(b3 => [b1, b2, b3])]));
		const leadingZeroArrays: number[][] = [[0x00, 0x00], [0x00, 0x01], [0x00, 0x00, 0xff], [0x00, 0x80, 0x00]];
		const boundaryByteArrays: ImmutableUint8Array[] = [[], ...singleByteArrays, ...specialByteCombinations, ...leadingZeroArrays]
			.map(bytes => ImmutableUint8Array.from(bytes));
		const randomByteArrays: ImmutableUint8Array[] = Array.from({length: 200}, () => randomService.randomBytes(randomService.nextInt(401)));
		const randomByteArraysWithLeadingZeros: ImmutableUint8Array[] = Array.from({length: 10}, (_, leadingZeros) =>
			ImmutableUint8Array.from([...new Array<number>(leadingZeros).fill(0x00), ...randomService.randomBytes(48).toArray()]));

		[...boundaryByteArrays, ...randomByteArrays, ...randomByteArraysWithLeadingZeros]
			.forEach(bytes => expect(ImmutableBigInteger.fromUnsignedByteArray(bytes).equals(fromUnsignedByteArraySpec(bytes))).toBe(true));
	});

	// Literal ByteArrayToInteger algorithm of the specification.
	function fromUnsignedByteArraySpec(B: ImmutableUint8Array): ImmutableBigInteger {
		let x: ImmutableBigInteger = ImmutableBigInteger.ZERO;
		for (let i = 0; i < B.length; i++) {
			x = ImmutableBigInteger.BYTE_BASE.multiply(x).add(ImmutableBigInteger.fromNumber(B.get(i)));
		}
		return x;
	}
});
