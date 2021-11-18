import * as nodeJsCrypto from "crypto";
import {ImmutableUint8Array} from "../immutable_uint8Array";
import {checkNotNull} from "../validation/preconditions";

/**
 * Provides functionality of a message digest algorithm. The SHA-256 algorithm is used as the hashing algorithm.
 */
export class MessageDigest {

	private readonly algorithmInternal = 'sha256';

	/**
	 * Performs an update on the digest with the data, and then completes the hash computations.
	 *
	 * @param data the data to for update before the digest is completed.
	 * @return the computed hash as an array of bytes.
	 */
	public digest(data: ImmutableUint8Array): ImmutableUint8Array {
		checkNotNull(data);

		// TODO Use window.crypto.subtle.digest or another npm dependency because NodeJS crypto is not available in pure JS context

		// NodeJS Crypto module fallback
		if (nodeJsCrypto && nodeJsCrypto.randomBytes) {
			const hash = nodeJsCrypto.createHash(this.algorithmInternal);
			hash.update(data.value());

			return ImmutableUint8Array.from(hash.digest());
		}

		throw new Error(`"NodeJS Crypto" is not available`);
	}

}
