import * as nodeJsCrypto from "crypto";
import {ImmutableUint8Array} from "../immutable_uint8Array";
import {checkNotNull} from "../validation/preconditions";

/**
 * Provides functionality of a message digest algorithm. The SHA3 algorithm is used as the hashing algorithm.
 */
export class MessageDigest {

	private readonly algorithmInternal = 'sha3-256';

	/**
	 * Performs an update on the digest with the data, and then completes the hash computations.
	 *
	 * @param data the data to for update before the digest is completed.
	 * @param outputLength the desired length
	 * @return the computed hash as an array of bytes.
	 */
	public digest(data: ImmutableUint8Array, outputLength?: number): ImmutableUint8Array {
		checkNotNull(data);

		// NodeJS Crypto module fallback
		if (nodeJsCrypto && nodeJsCrypto.randomBytes) {
			let hash: nodeJsCrypto.Hash;
			if (outputLength) {
				hash = nodeJsCrypto.createHash('shake256', { outputLength:outputLength }); // NOSONAR
			} else {
				hash = nodeJsCrypto.createHash(this.algorithmInternal); // NOSONAR
			}
			hash.update(data.value());

			return ImmutableUint8Array.from(hash.digest());
		}

		throw new Error(`"NodeJS Crypto" is not available`);
	}

}
