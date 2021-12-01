import * as nodeJsCrypto from "crypto";
import {RandomGenerator} from "jsbn";
import {checkArgument, checkNotNull} from "../validation/preconditions";
import {ImmutableUint8Array} from "../immutable_uint8Array";

export class SecureRandomGenerator implements RandomGenerator {

	/**
	 * Provides cryptographically strong random values.
	 *
	 * This pseudo-random number generation relies on the availability of basic cryptography features available in the current context.
	 * It looks for the available crypto module and random method in this order:
	 *  - WebAPI Crypto.getRandomValues()
	 *  - NodeJS Crypto.randomBytes()
	 *  - No available module, it throws an Error
	 *
	 * @param size The number of random values to generate. Must be non null and strictly positive.
	 * @return A TypedArray filled with random values
	 */
	public static genRandomBytes(size: number): ImmutableUint8Array {
		checkNotNull(size, "The size can not be null");
		checkArgument(size > 0, "The size must a be a positive number greater than 0.");

		// User agent WebAPI Crypto
		if (typeof window !== "undefined" && window.crypto && window.crypto.getRandomValues) {
			return ImmutableUint8Array.from(window.crypto.getRandomValues(new Uint8Array(size)));
		}

		// NodeJS Crypto module fallback
		if (nodeJsCrypto && nodeJsCrypto.randomBytes) {
			return ImmutableUint8Array.from(nodeJsCrypto.randomBytes(size));
		}

		throw new Error(`Neither "Web API Crypto" nor "NodeJS Crypto" is available`);
	}

	/**
	 * Implements the jsbn {@link RandomGenerator} contract to generate random values.
	 * jsbn library relies on the implementation of this method when <code>new BigInteger(number, RNG)</code> is called.
	 *
	 * @param bytes The array of bytes to be filled with random values. Must be non null.
	 */
	public nextBytes(bytes: number[]): void {
		checkNotNull(bytes, "The bytes array can not be null");

		const generatedBytes = SecureRandomGenerator.genRandomBytes(bytes.length);
		for (let i = 0; i < bytes.length; i++) {
			bytes[i] = generatedBytes.get(i);
		}
	}
}