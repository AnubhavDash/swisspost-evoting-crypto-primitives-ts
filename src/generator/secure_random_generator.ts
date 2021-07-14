import * as nodeJsCrypto from "crypto";
import {RandomGenerator} from "jsbn";
import {checkArgument, checkNotNull} from "../validation/preconditions";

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
	public static getRandomBytes(size: number): Uint8Array {
		checkNotNull(size, "The size can not be null");
		checkArgument(size > 0, "The size must a be a positive number greater than 0.");

		// User agent WebAPI Crypto
		if (typeof window !== "undefined" && window.crypto && window.crypto.getRandomValues) {
			return window.crypto.getRandomValues(new Uint8Array(size));
		}

		// NodeJS Crypto module fallback
		if (nodeJsCrypto && nodeJsCrypto.randomBytes) {
			return nodeJsCrypto.randomBytes(size);
		}

		throw new Error(`Neither "Web API Crypto" nor "NodeJS Crypto" is available`);
	}

	/**
	 * Implements the jsbn {@link RandomGenerator} contract to generate random values.
	 * jsbn library relies on the implementation of this method when <code>new BigInteger(number,RNG)</code> is called.
	 *
	 * @param bytes The array of bytes to be filled with random values. Must be non null.
	 */
	public nextBytes(bytes: number[]): void {
		checkNotNull(bytes, "The bytes array can not be null");

		const generatedBytes = SecureRandomGenerator.getRandomBytes(bytes.length);
		for (let i = 0; i < bytes.length; i++) {
			bytes[i] = generatedBytes[i];
		}
	}
}