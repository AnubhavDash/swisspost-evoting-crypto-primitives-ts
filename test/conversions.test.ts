import {byteArrayToInteger, integerToByteArray} from "../src/conversions";
import {NullPointerError} from "../src/error/null_pointer_error";
import {ImmutableUint8Array} from "../src/immutable_uint8Array";
import {IllegalArgumentError} from "../src/error/illegal_argument_error";
import {SecureRandomGenerator} from "../src/generator/secure_random_generator";
import {RandomService} from "../src/math/random_service";
import {ImmutableBigInteger} from "../src/immutable_big_integer";

const secureRandomGenerator = new SecureRandomGenerator();

describe("integerToByteArray of", () => {
	test("null biginteger to byte array throws", () => {
		expect(() => integerToByteArray(null)).toThrow(NullPointerError)
	});

	test("zero biginteger is one zero byte", () => {
		const zero: ImmutableBigInteger = ImmutableBigInteger.ZERO;
		const expected: ImmutableUint8Array = ImmutableUint8Array.from([0]);
		const converted: ImmutableUint8Array = integerToByteArray(zero);

		expect(expected).toEqual<ImmutableUint8Array>(converted);
	});

	test("256 biginteger is two bytes", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.fromNumber(256);
		const expected: ImmutableUint8Array = ImmutableUint8Array.from([1, 0])
		const converted: ImmutableUint8Array = integerToByteArray(value);

		expect(expected).toEqual<ImmutableUint8Array>(converted);
	});

	test("integer max value plus one is correct", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.fromNumber(Number.MAX_SAFE_INTEGER).add(ImmutableBigInteger.ONE);
		const expected: ImmutableUint8Array = ImmutableUint8Array.from([0b100000, 0, 0, 0, 0, 0, 0]);
		const converted: ImmutableUint8Array = integerToByteArray(value);

		expect(expected).toEqual<ImmutableUint8Array>(converted);
	});

	test("negative biginteger throws", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.fromNumber(-1);

		expect(() => integerToByteArray(value)).toThrow(IllegalArgumentError);
	});

});


describe("byteArrayToInteger of", () => {
	test("null byte array to biginteger throws", () => {
		expect(() => byteArrayToInteger(null)).toThrow(NullPointerError)
	});

	test("empty byte array to biginteger throws", () => {
		expect(() => byteArrayToInteger(ImmutableUint8Array.from([]))).toThrow(IllegalArgumentError);
	});

	test("byte array with leading 1 to biginteger is positive", () => {
		const bytes: ImmutableUint8Array = ImmutableUint8Array.from([0x80]);
		const converted: ImmutableBigInteger = byteArrayToInteger(bytes);
		expect(converted.compareTo(ImmutableBigInteger.ZERO) > 0).toBe(true);
	});

	test("256 byte array representation is 256", () => {
		const bytes: ImmutableUint8Array = ImmutableUint8Array.from([1, 0]);
		const converted: ImmutableBigInteger = byteArrayToInteger(bytes);
		expect(converted.compareTo(ImmutableBigInteger.fromNumber(256)) == 0).toBe(true);
	});

	test("random biginteger to byte and back is original value", () => {
		const randomService = new RandomService();
		for (let i = 0; i < 100; i++) {
			const size = randomService.nextInt(32);
			const value: ImmutableBigInteger = ImmutableBigInteger.random(size, secureRandomGenerator);
			const cycledValue: ImmutableBigInteger = byteArrayToInteger(integerToByteArray(value));

			expect(cycledValue.equals(value)).toBe(true);
		}
	});
});
