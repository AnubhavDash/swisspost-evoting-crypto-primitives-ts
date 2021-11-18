import {concat} from "../src/arrays";
import {ImmutableUint8Array} from "../src/immutable_uint8Array";
import {IllegalArgumentError} from "../src/error/illegal_argument_error";

describe("concatenation of", () => {
	test("0 array gives empty array", () => {
		const expected = ImmutableUint8Array.from([]);

		expect(concat()).toEqual(expected);
	});

	test("one array gives same array", () => {
		const first = ImmutableUint8Array.from([1, 2]);
		const expected = ImmutableUint8Array.from([1, 2]);

		expect(concat(first)).toEqual(expected);
	});

	test("two arrays correctly gives expected concatenation", () => {
		const first = ImmutableUint8Array.from([1, 2]);
		const second = ImmutableUint8Array.from([3, 4]);
		const expected = ImmutableUint8Array.from([1, 2, 3, 4]);

		expect(concat(first, second)).toEqual(expected);
	});

	test("three arrays correctly gives expected concatenation", () => {
		const first = ImmutableUint8Array.from([1, 2]);
		const second = ImmutableUint8Array.from([3, 4]);
		const third = ImmutableUint8Array.from([5, 6]);
		const expected = ImmutableUint8Array.from([1, 2, 3, 4, 5, 6]);

		expect(concat(first, second, third)).toEqual(expected);
	});

	test("null array throws IllegalArgumentError", () => {
		expect(() => concat(null)).toThrow(new IllegalArgumentError("Arrays must not contain nulls"));
	});

	test("empty array gives empty array", () => {
		const empty = ImmutableUint8Array.from([]);
		const expected = ImmutableUint8Array.from([]);
		expect(concat(empty)).toEqual(expected);
	});
});