import {HashService} from "../../src/hashing/hash_service";
import {Base64} from 'js-base64';
import recursiveHashOfLengthJson from './recursive-hash-of-length.json';
import recursiveHashSHA256Json from './recursive-hash-sha3-256.json';
import recursiveHashZqJson from './recursive-hash-to-zq.json';
import {Hashable} from "../../src/hashing/hashable";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {SecureRandomGenerator} from "../../src/generator/secure_random_generator";
import {MessageDigest} from "../../src/hashing/message_digest";
import {ImmutableArray} from "../../src/immutable_array";
import {ImmutableUint8Array} from "../../src/immutable_uint8Array";
import {concat} from "../../src/arrays";
import {RandomService} from "../../src/math/random_service";
import {ImmutableBigInteger} from "../../src/immutable_big_integer";
import {ZqElement} from "../../src/math/zq_element";
import {ZqGroup} from "../../src/math/zq_group";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {integerToByteArray, stringToByteArray} from "../../src/conversions";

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
		const parameters = JSON.parse(JSON.stringify(recursiveHashSHA256Json));

		parameters.forEach((x: any) => {
			const values: ImmutableArray<Hashable> = readInput(x.input.values);

			const expectedHash: ImmutableUint8Array = ImmutableUint8Array.from(Base64.toUint8Array(x.output.hash));

			const actualHash: ImmutableUint8Array = hashService.recursiveHash(values);

			expect(expectedHash).toEqual<ImmutableUint8Array>(actualHash);
		});
	});

	test("of byte array returns hash of byte array", () => {
		const bytes = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);

		const recursiveHash = hashService.recursiveHash(bytes);
		const regularHash = messageDigest.digest(concat(ImmutableUint8Array.from([0x00]), bytes));

		expect(regularHash).toEqual<ImmutableUint8Array>(recursiveHash);
	});

	test("of string returns hash of string", () => {
		const string = genRandomHashableString();
		const expected: ImmutableUint8Array = messageDigest.digest(concat(ImmutableUint8Array.from([0x02]), stringToByteArray(string)));
		const recursiveHash: ImmutableUint8Array = hashService.recursiveHash(string);

		expect(expected).toEqual<ImmutableUint8Array>(recursiveHash);
	});

	test("of a random BigInteger returns same hash of its integer value", () => {
		const bigInteger: ImmutableBigInteger = ImmutableBigInteger.random(2048, secureRandom);
		const recursiveHash: ImmutableUint8Array = hashService.recursiveHash(bigInteger);
		const regularHash: ImmutableUint8Array = messageDigest.digest(concat(ImmutableUint8Array.from([0x01]), integerToByteArray(bigInteger)));

		expect(regularHash).toEqual<ImmutableUint8Array>(recursiveHash);
	});

	test("of null throws", () => {
		expect(() => hashService.recursiveHash(null)).toThrow(new IllegalArgumentError("Values contain a null value which cannot be hashed."));
	});

	test("of array of one element returns hash of element", () => {
		const bytes: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);
		const array: ImmutableArray<ImmutableUint8Array> = ImmutableArray.of(bytes);

		const expected: ImmutableUint8Array = hashService.recursiveHash(bytes);
		const hash: ImmutableUint8Array = hashService.recursiveHash(array);

		expect(expected).toEqual<ImmutableUint8Array>(hash);
	});

	test("of two byte arrays returns hash of concatenated individual hashes", () => {
		const bytes1: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);
		const bytes2: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);
		const array: ImmutableArray<ImmutableUint8Array> = ImmutableArray.of(bytes1, bytes2);

		const hash: ImmutableUint8Array = hashService.recursiveHash(array);

		const concatenation = concat(messageDigest.digest(concat(ImmutableUint8Array.from([0x00]), bytes1)), messageDigest.digest(concat(ImmutableUint8Array.from([0x00]), bytes2)));

		const expected: ImmutableUint8Array = messageDigest.digest(concatenation);

		expect(expected).toEqual<ImmutableUint8Array>(hash);
	});

	test("a byte array and an array of two byte arrays returns expected hash", () => {
		const bytes1: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);
		const bytes2: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);
		const bytes3: ImmutableUint8Array = SecureRandomGenerator.genRandomBytes(TEST_INPUT_LENGTH);
		const array: ImmutableArray<ImmutableUint8Array> = ImmutableArray.of(bytes2, bytes3);
		const input: ImmutableArray<Hashable> = ImmutableArray.of<Hashable>(bytes1, array);

		const hash: ImmutableUint8Array = hashService.recursiveHash(input);

		const subConcatenation: ImmutableUint8Array = concat(...array.map(a => messageDigest.digest(concat(ImmutableUint8Array.from([0x00]), a))).elements());
		const subHash: ImmutableUint8Array = messageDigest.digest(subConcatenation);
		const concatenation: ImmutableUint8Array = concat(messageDigest.digest(concat(ImmutableUint8Array.from([0x00]), bytes1)), subHash);
		const expected: ImmutableUint8Array = messageDigest.digest(concatenation);

		expect(expected).toEqual<ImmutableUint8Array>(hash);
	});

	test("of empty array throws", () => {
		const array: ImmutableArray<Hashable> = ImmutableArray.of();
		expect(() => hashService.recursiveHash(array)).toThrow(new IllegalArgumentError("Cannot hash an empty array."));
	});

	test("of nested empty array throws", () => {
		const emptyArray: ImmutableArray<Hashable> = ImmutableArray.of();
		const array: ImmutableArray<Hashable> = ImmutableArray.of<Hashable>(ImmutableBigInteger.ONE, emptyArray);

		expect(() => hashService.recursiveHash(array)).toThrow(new IllegalArgumentError("Cannot hash an empty array."))
	});

	test("of varargs gives same result as with array", () => {
		const first: ImmutableBigInteger = genRandomHashableBigInteger();
		const second: string = genRandomHashableString();
		const third = genRandomHashableByteArray();
		const array: ImmutableArray<ImmutableUint8Array> = ImmutableArray.of(third);
		const input: ImmutableArray<Hashable> = ImmutableArray.of<Hashable>(array, first, second);

		const varargsHash: ImmutableUint8Array = hashService.recursiveHash(array, first, second);
		const inputHash: ImmutableUint8Array = hashService.recursiveHash(input);

		expect(inputHash).toEqual<ImmutableUint8Array>(varargsHash);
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


describe('recursiveHashOfLength', () => {
	test("of specific values returns expected result", () => {
		const parameters = JSON.parse(JSON.stringify(recursiveHashOfLengthJson));

		parameters.forEach((x: any) => {
			const requestedBitLength = x.input.requestedBitLength;
			const values: ImmutableArray<Hashable> = readInput(x.input.values);

			const expectedHash: ImmutableUint8Array = integerToByteArray(ImmutableBigInteger.fromString(x.output.result.substring(2), 16));

			const actualHash: ImmutableUint8Array = hashService.recursiveHashOfLength(requestedBitLength, values);

			expect(expectedHash).toEqual(actualHash);
		});
	});

	test("of test string returns expected result", () => {
		const requestedBitLength = 2047;
		const values: string = "test string";

		const expectedHash: ImmutableUint8Array = integerToByteArray(ImmutableBigInteger.fromString("2506B7962D554D99D1BC3F2681224A99CAB3154E66FD91067D3843B03E5D2B945E0210D343363A9F646C89784DA2A81BB641804824D421080DFA5DD66784BE0C5106338FCBC3240CD096366106FD786B0A60C6F9471B41F2FC577576FE7C8D58C166F9B12CA90AF2812FF0FD838496D9768B31DFAC7D337FE498396D71DD8A005AC784C72E31DADB901B1CF39A3FDBEFFEE8673C29BD6EF628342C4BEC3E81DB8537A7170E160665D384E32D55C268747599400E1E187DA739E9513453D1B396A3D298626CD2AA2754052179436A225FD451CBF0C43A9A65FA6CAEFC934D90630034ECA40823F5FFE2B2458094E68D22D2C779CC7852F610B80F295215C40DBF", 16));

		const actualHash: ImmutableUint8Array = hashService.recursiveHashOfLength(requestedBitLength, values);

		expect(actualHash).toEqual(expectedHash);
	});

	test("of requestedLength null throws", () => {
		expect(() => hashService.recursiveHashOfLength(null, ImmutableBigInteger.ONE)).toThrow(NullPointerError);
	});

	test("of values null throws", () => {
		expect(() => hashService.recursiveHashOfLength(512, null)).toThrow(new IllegalArgumentError("Values contain a null value which cannot be hashed."));
	});

	test("of too small requestedLength throws", () => {
		expect(() => hashService.recursiveHashOfLength(511, ImmutableBigInteger.ONE)).toThrow(new IllegalArgumentError("The requested bit length must be at least 512."));
	});

	test("of empty array throws", () => {
		const array: ImmutableArray<Hashable> = ImmutableArray.of();
		expect(() => hashService.recursiveHashOfLength(512, array)).toThrow(new IllegalArgumentError("Cannot hash an empty array."));
	});

	test("of nested empty array throws", () => {
		const emptyArray: ImmutableArray<Hashable> = ImmutableArray.of();
		const array: ImmutableArray<Hashable> = ImmutableArray.of<Hashable>(ImmutableBigInteger.ONE, emptyArray);

		expect(() => hashService.recursiveHashOfLength(512, array)).toThrow(new IllegalArgumentError("Cannot hash an empty array."))
	});
});


describe("recursiveHashToZq", () => {
	test("of specific input returns expected output", () => {
		const parameters = JSON.parse(JSON.stringify(recursiveHashZqJson));

		parameters.forEach((x: any) => {
			const q: ImmutableBigInteger = ImmutableBigInteger.fromString(x.input.q.substring(2), 16);
			const values: ImmutableArray<Hashable> = readInput(x.input.values);

			const expectedHash: ZqElement = ZqElement.create(ImmutableBigInteger.fromString(x.output.result.substring(2), 16), new ZqGroup(q));

			const actualHash: ZqElement = hashService.recursiveHashToZq(q, values);

			expect(actualHash).toEqual(expectedHash);
		});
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

	return ImmutableArray.of(...values);
}

function readValue(input: any): Hashable {
	switch (input.type) {
		case "bytes":
			return ImmutableUint8Array.from(Base64.toUint8Array(input.value));
		case "string":
			return input.value;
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

