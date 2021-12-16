import jsSHA from "jssha";
import {ImmutableUint8Array} from "../immutable_uint8Array";
import {checkArgument, checkNotNull} from "../validation/preconditions";
import {BYTE_SIZE} from "../constants";

/**
 * Provides functionality of a message digest algorithm. The SHAKE256 algorithm is used as the hashing algorithm.
 */
export class ShakeDigest {

	private readonly formatInternal = "UINT8ARRAY";
	private readonly algorithmInternal = "SHAKE256";

	constructor() {
		if (!jsSHA) {
			throw new Error(`"jsSHA" is not available`);
		}
	}

	/**
	 * Performs an update on the digest with the data, and then completes the hash computations.
	 *
	 * @param data the data to use for update before the digest is completed.
	 * @param outputLength the desired output length in bytes.
	 * @return the computed hash as an array of bytes.
	 */
	public digest(data: ImmutableUint8Array, outputLength: number): ImmutableUint8Array {
		checkNotNull(data);
		checkNotNull(outputLength);
		checkArgument(outputLength > 0, "The output length must be strictly positive");
		let hash = new jsSHA(this.algorithmInternal, this.formatInternal);

		hash.update(data.value());

		return ImmutableUint8Array.from(hash.getHash(this.formatInternal, {outputLen: outputLength * BYTE_SIZE}));
	}

}