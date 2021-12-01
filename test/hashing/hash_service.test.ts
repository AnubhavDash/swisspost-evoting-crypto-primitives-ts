import {HashService} from "../../src/hashing/hash_service";
import {Base64} from 'js-base64';
import recursiveHashJson from './recursive_hash_sha256.json';
import {Hashable} from "../../src/hashing/hashable";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {SecureRandomGenerator} from "../../src/generator/secure_random_generator";
import {MessageDigest} from "../../src/hashing/message_digest";
import {ImmutableArray} from "../../src/immutable_array";
import {ImmutableUint8Array} from "../../src/immutable_uint8Array";
import {concat} from "../../src/arrays";
import {integerToByteArray, stringToByteArray} from "../../src/conversions";
import {RandomService} from "../../src/math/random_service";
import {ImmutableBigInteger} from "../../src/immutable_big_integer";

const TEST_INPUT_LENGTH = 5;

let secureRandom: SecureRandomGenerator;
let randomService: RandomService;
let hashService: HashService;
let messageDigest: MessageDigest;

beforeAll(() => {
	secureRandom = new SecureRandomGenerator();
	randomService = new RandomService();
	hashService = new HashService();
	messageDigest = new MessageDigest();
});


describe("recursiveHash", () => {
	test("of specific input returns expected output", () => {
		const parameters = JSON.parse(JSON.stringify(recursiveHashJson));

		parameters.forEach((x: any) => {
			const values: ImmutableArray<Hashable> = readInput(x.input);

			const expectedHash: ImmutableUint8Array = ImmutableUint8Array.from(Base64.toUint8Array(x.output.value));

			const actualHash: ImmutableUint8Array = hashService.recursiveHash(values);

			expect(expectedHash).toEqual<ImmutableUint8Array>(actualHash);
		});
	});

	test("of byte array returns hash of byte array", () => {
		const bytes = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);

		const recursiveHash = hashService.recursiveHash(bytes);
		const regularHash = messageDigest.digest(bytes);

		expect(regularHash).toEqual<ImmutableUint8Array>(recursiveHash);
	});

	test("of string returns hash of string", () => {
		const string = genRandomHashableString();
		const expected: ImmutableUint8Array = messageDigest.digest(stringToByteArray(string));
		const recursiveHash: ImmutableUint8Array = hashService.recursiveHash(string);

		expect(expected).toEqual<ImmutableUint8Array>(recursiveHash);
	});

	test("of a random BigInteger returns same hash of its integer value", () => {
		const bigInteger: ImmutableBigInteger = ImmutableBigInteger.random(2048, secureRandom);
		const recursiveHash: ImmutableUint8Array = hashService.recursiveHash(bigInteger);
		const regularHash: ImmutableUint8Array = messageDigest.digest(integerToByteArray(bigInteger));

		expect(regularHash).toEqual<ImmutableUint8Array>(recursiveHash);
	});

	test("of null throws", () => {
		expect(() => hashService.recursiveHash(null)).toThrow(new IllegalArgumentError("Values contain a null value which cannot be hashed."));
	});

	test("of array of one element returns hash of element", () => {
		const bytes: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);
		const array: ImmutableArray<ImmutableUint8Array> = new ImmutableArray(bytes);

		const expected: ImmutableUint8Array = hashService.recursiveHash(bytes);
		const hash: ImmutableUint8Array = hashService.recursiveHash(array);

		expect(expected).toEqual<ImmutableUint8Array>(hash);
	});

	test("of two byte arrays returns hash of concatenated individual hashes", () => {
		const bytes1: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);
		const bytes2: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);
		const array: ImmutableArray<ImmutableUint8Array> = new ImmutableArray(bytes1, bytes2);

		const hash: ImmutableUint8Array = hashService.recursiveHash(array);

		const concatenation = concat(messageDigest.digest(bytes1), messageDigest.digest(bytes2));

		const expected: ImmutableUint8Array = messageDigest.digest(concatenation);

		expect(expected).toEqual<ImmutableUint8Array>(hash);
	});

	test("a byte array and an array of two byte arrays returns expected hash", () => {
		const bytes1: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);
		const bytes2: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);
		const bytes3: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);
		const array: ImmutableArray<ImmutableUint8Array> = new ImmutableArray(bytes2, bytes3);
		const input: ImmutableArray<Hashable> = new ImmutableArray<Hashable>(bytes1, array);

		const hash: ImmutableUint8Array = hashService.recursiveHash(input);

		const subConcatenation: ImmutableUint8Array = concat(...array.map(a => messageDigest.digest(a as ImmutableUint8Array)));
		const subHash: ImmutableUint8Array = messageDigest.digest(subConcatenation);
		const concatenation: ImmutableUint8Array = concat(messageDigest.digest(bytes1), subHash);
		const expected: ImmutableUint8Array = messageDigest.digest(concatenation);

		expect(expected).toEqual<ImmutableUint8Array>(hash);
	});

	test("of empty array throws", () => {
		const array: ImmutableArray<Hashable> = new ImmutableArray();
		expect(() => hashService.recursiveHash(array)).toThrow(new IllegalArgumentError("Cannot hash an empty array."));
	});

	test("of nested empty array throws", () => {
		const emptyArray: ImmutableArray<Hashable> = new ImmutableArray();
		const array: ImmutableArray<Hashable> = new ImmutableArray<Hashable>(ImmutableBigInteger.ONE, emptyArray);

		expect(() => hashService.recursiveHash(array)).toThrow(new IllegalArgumentError("Cannot hash an empty array."))
	});

	test("of varargs gives same result as with array", () => {
		const first: ImmutableBigInteger = genRandomHashableBigInteger();
		const second: string = genRandomHashableString();
		const third = genRandomHashableByteArray();
		const array: ImmutableArray<ImmutableUint8Array> = new ImmutableArray(third);
		const input: ImmutableArray<Hashable> = new ImmutableArray<Hashable>(array, first, second);

		const varargsHash: ImmutableUint8Array = hashService.recursiveHash(array, first, second);
		const inputHash: ImmutableUint8Array = hashService.recursiveHash(input);

		expect(inputHash).toEqual<ImmutableUint8Array>(varargsHash);
	});

	test("with collisions", () => {
		const num: ImmutableBigInteger = ImmutableBigInteger.fromNumber(33);
		const string = "!";

		expect(hashService.recursiveHash(num)).toEqual<ImmutableUint8Array>(hashService.recursiveHash(string));
	});

	test("of two inputs identical when concatenated but different when split do not collide", () => {
		for (let i = 0; i < 10; i++) {
			const size = randomService.nextInt(50) + 2;
			const concatenated: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(size);

			const first: Split = split(concatenated);
			let second: Split;
			do {
				second = split(concatenated);
			} while (arrayEquals(second.start, first.start));

			const firstHash: ImmutableUint8Array = hashService.recursiveHash(first.start, first.end);
			const secondHash: ImmutableUint8Array = hashService.recursiveHash(second.start, second.end);

			expect(firstHash).not.toEqual<ImmutableUint8Array>(secondHash);
		}
	});

	test("of similar characters hash to different values", () => {
		const first = "e";
		const firstHash: ImmutableUint8Array = hashService.recursiveHash(first);
		const second = "é";
		const secondHash: ImmutableUint8Array = hashService.recursiveHash(second);

		expect(firstHash).not.toEqual<ImmutableUint8Array>(secondHash);
	});

});

function readInput(input: any): ImmutableArray<Hashable> {
	const values: Hashable[] = [];

	if (Array.isArray(input)) {
		input.forEach(value => {
			if (Array.isArray(value)) {
				values.push(readInput(value));
			} else {
				values.push(readValue(value))
			}
		});
	} else {
		values.push(readValue(input));
	}

	return new ImmutableArray(...values);
}

function readValue(input: any): Hashable {
	switch (input.type) {
		case "bytes":
			return ImmutableUint8Array.from(Base64.toUint8Array(input.value));
		case "string":
			return stringToByteArray(input.value);
		case "integer":
			return ImmutableBigInteger.fromString(input.value.substring(2), 16);
		default:
			throw new IllegalArgumentError(`Unknown type: ${input.type}`);
	}
}

function genRandomHashableByteArray(): ImmutableUint8Array {
	const size = randomService.nextInt(500) + 1;
	return SecureRandomGenerator.genRandomBytes(size);
}

function genRandomHashableString(): string {
	return String.fromCharCode(...genRandomHashableByteArray().toArray());
}

function genRandomHashableBigInteger(): ImmutableBigInteger {
	return ImmutableBigInteger.random(50, secureRandom);
}

function arrayEquals(first: ImmutableUint8Array, second: ImmutableUint8Array): boolean {
	const expected = first.value();
	const actual = second.value();
	return expected.length === actual.length && expected.every((value, index) => value === actual[index]);
}

function split(input: ImmutableUint8Array): Split {
	const split = randomService.nextInt(input.length);
	const first: ImmutableUint8Array = ImmutableUint8Array.from(input.value().slice(0, split));
	const second: ImmutableUint8Array = ImmutableUint8Array.from(input.value().slice(split, input.length - split));

	return new Split(first, second);
}

class Split {
	readonly start;
	readonly end;

	constructor(start: ImmutableUint8Array, end: ImmutableUint8Array) {
		this.start = start;
		this.end = end;
	}
}

