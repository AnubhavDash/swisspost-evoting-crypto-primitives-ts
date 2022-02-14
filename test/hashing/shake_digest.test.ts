import {ShakeDigest} from "../../src/hashing/shake_digest";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {ImmutableUint8Array} from "../../src/immutable_uint8Array";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";

const data: ImmutableUint8Array = ImmutableUint8Array.from([1, 2, 3]);
let shakeDigest: ShakeDigest;

beforeAll(() => {
	shakeDigest = new ShakeDigest();
})

describe("digest", () => {
	test("with null data throws", () => {
		expect(() => shakeDigest.digest(null, 1)).toThrow(NullPointerError);
	});

	test("with null output length to throw", () => {
		expect(() => shakeDigest.digest(data, null)).toThrow(NullPointerError);
	});

	test("with output length smaller than 1 to throw", () => {
		expect(() => shakeDigest.digest(data, 0)).toThrow(new IllegalArgumentError("The output length must be strictly positive"));
	});

	test("with valid input not to throw", () => {
		expect(() => shakeDigest.digest(data, 8)).not.toThrow();
	})
})