import {MessageDigest} from "./message_digest";
import {Hashable} from "./hashable";
import {checkArgument, checkNotNull} from "../validation/preconditions";
import {ImmutableArray} from "../immutable_array";
import {ImmutableUint8Array} from "../immutable_uint8Array";
import {concat} from "../arrays";
import {integerToByteArray, stringToByteArray} from "../conversions";
import {ImmutableBigInteger} from "../immutable_big_integer";

export class HashService {

	private readonly messageDigest: MessageDigest;

	/**
	 * Instantiates a recursive hash service. If no message digest is provided, a default SHA-256 message digest is used.
	 */
	public constructor(messageDigest?: MessageDigest) {
		this.messageDigest = messageDigest || new MessageDigest();
	}

	/**
	 * Computes the hash of multiple (potentially) recursive inputs.
	 *
	 * @param values the objects to be hashed.
	 * @return the hash of the input.
	 *
	 * <p> NOTE:
	 * <ul>
	 * 	<li>If the input object(s) are modified during the calculation of the hash, the output is undefined.</li>
	 * 	<li>It is the caller's responsibility to make sure that the input is not infinite (for example if it contains self-references).</li>
	 * 	<li>Inputs of different type that have the same byte representation can hash to the same value (for example the empty string and the empty
	 * byte array, or the integer 1 and the byte array 0x1). It is the caller's responsibility to make sure to avoid these collisions by making sure
	 * the domain of each input element is well defined. </li>
	 * </ul>
	 */
	public recursiveHash(...values: Hashable[]): ImmutableUint8Array {
		checkNotNull(values);
		checkArgument(values.every(v => v !== null), "Values contain a null value which cannot be hashed.");
		checkArgument(values.length != 0, "Cannot hash no values.");

		if (values.length > 1) {
			const v: ImmutableArray<Hashable> = new ImmutableArray(...values);
			return this.recursiveHash(v);
		}

		const w: Hashable = values[0];

		if (w instanceof ImmutableUint8Array) {
			return this.messageDigest.digest(w);
		} else if (typeof w === "string") {
			return this.messageDigest.digest(stringToByteArray(w));
		} else if (w instanceof ImmutableBigInteger) {
			checkArgument(w.compareTo(ImmutableBigInteger.ZERO) >= 0);
			return this.messageDigest.digest(integerToByteArray(w));
		} else {
			checkArgument(w.length !== 0, "Cannot hash an empty array.");

			if (w.length == 1) {
				return this.recursiveHash(w.get(0))
			}

			const subHashes: ImmutableUint8Array[] = [];
			subHashes.length = w.length;
			for (let j = 0; j < w.length; j++) {
				subHashes[j] = this.recursiveHash(w.get(j));
			}

			const concatenatedSubHashes: ImmutableUint8Array = concat(...subHashes);

			return this.messageDigest.digest(concatenatedSubHashes);
		}

	}

}