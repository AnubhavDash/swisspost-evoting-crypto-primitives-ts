import jsSHA from "jssha";
import {ImmutableUint8Array} from "../immutable_uint8Array";
import {checkNotNull} from "../validation/preconditions";

/**
 * Provides functionality of a message digest algorithm. The SHA3 algorithm is used as the hashing algorithm.
 */
export class MessageDigest {

	private readonly formatInternal = "UINT8ARRAY";
	private readonly algorithmInternal = "SHA3-256";

	constructor() {
		if (!jsSHA) {
			throw new Error(`"jsSHA" is not available`);
		}
	}

	/**
	 * Performs an update on the digest with the data, and then completes the hash computations.
	 *
	 * @param data the data to use for update before the digest is completed.
	 * @return the computed hash as an array of bytes.
	 */
	public digest(data: ImmutableUint8Array): ImmutableUint8Array {
		checkNotNull(data);
		let hash = new jsSHA(this.algorithmInternal, this.formatInternal);

		hash.update(data.value());

		return ImmutableUint8Array.from(hash.getHash(this.formatInternal));
	}

}
