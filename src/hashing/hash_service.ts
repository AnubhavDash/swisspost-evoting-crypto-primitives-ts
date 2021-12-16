import {MessageDigest} from "./message_digest";
import {Hashable} from "./hashable";
import {checkArgument, checkNotNull} from "../validation/preconditions";
import {ImmutableArray} from "../immutable_array";
import {ImmutableUint8Array} from "../immutable_uint8Array";
import {ImmutableBigInteger} from "../immutable_big_integer";
import {concat, cutToBitLength} from "../arrays";
import {byteArrayToInteger, integerToByteArray, stringToByteArray} from "../conversions";
import {IllegalArgumentError} from "../error/illegal_argument_error";
import {ZqElement} from "../math/zq_element";
import {ZqGroup} from "../math/zq_group";
import {ShakeDigest} from "./shake_digest";
import {BYTE_SIZE} from "../constants";

export class HashService {

	private static readonly HASH_LENGTH_BYTES = 32;
	private readonly messageDigest: MessageDigest;
	private readonly shakeDigest: ShakeDigest;

	private static readonly BYTE_ARRAY_PREFIX: ImmutableUint8Array = ImmutableUint8Array.from([0x00]);
	private static readonly BIG_INTEGER_PREFIX: ImmutableUint8Array = ImmutableUint8Array.from([0x01]);
	private static readonly STRING_PREFIX: ImmutableUint8Array = ImmutableUint8Array.from([0x02]);

	/**
	 * Instantiates a recursive hash service with a SHA3-256 message digest and a SHAKE-256 digest.
	 */
	public constructor() {
		this.messageDigest = new MessageDigest();
		this.shakeDigest = new ShakeDigest();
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
		checkArgument(values.length !== 0, "Cannot hash no values.");

		if (values.length > 1) {
			const v: ImmutableArray<Hashable> = ImmutableArray.from(values);
			return this.recursiveHash(v);
		} else {
			const w: Hashable = values[0];

			if (w instanceof ImmutableUint8Array) {
				return this.messageDigest.digest(concat(HashService.BYTE_ARRAY_PREFIX, w));
			} else if (w instanceof ImmutableBigInteger) {
				checkArgument(w.compareTo(ImmutableBigInteger.ZERO) >= 0);
				return this.messageDigest.digest(concat(HashService.BIG_INTEGER_PREFIX, integerToByteArray(w)));
			} else if (typeof w === "string") {
				return this.messageDigest.digest(concat(HashService.STRING_PREFIX, stringToByteArray(w)));
			} else if (w instanceof ImmutableArray) {
				checkArgument(w.length !== 0, "Cannot hash an empty array.");

				if (w.length === 1) {
					return this.recursiveHash(w.get(0));
				}

				const subHashes: ImmutableUint8Array[] = [];
				subHashes.length = w.length;
				for (let j = 0; j < w.length; j++) {
					subHashes[j] = this.recursiveHash(w.get(j));
				}

				const concatenatedSubHashes: ImmutableUint8Array = concat(...subHashes);

				return this.messageDigest.digest(concatenatedSubHashes);
			} else {
				throw new IllegalArgumentError("Object of the given type cannot be hashed.");
			}
		}
	}

	/**
	 * Computes the hash of multiple (potentially) recursive inputs and returns it as a ZqElement.
	 *
	 * @param upperBound the q defining the ZqGroup of the hash output. Must be strictly greater than 0 with a bit length of at least 512.
	 * @param values the objects to be hashed. Non-empty. Must not contain null.
	 * @return the hash of the inputs as a ZqElement
	 * @throws NullPointerError if any of the arguments is null
	 * @throws IllegalArgumentError if
	 * <ul>
	 *     <li>the values contain null elements</li>
	 *     <li>the values are empty</li>
	 *     <li>the upper bound is not positive</li>
	 *     <li>the upper bound's bit length is smaller than 512</li>
	 * </ul>
	 */
	public recursiveHashToZq(upperBound: ImmutableBigInteger, ...values: Hashable[]): ZqElement {
		checkNotNull(upperBound);
		checkNotNull(values);
		checkArgument(values.every(v => v !== null), "Values contain a null value which cannot be hashed.");

		const k = values.length;
		const q: ImmutableBigInteger = upperBound;

		checkArgument(k > 0, "There must be at least one value to be hashed.");
		checkArgument(q.compareTo(ImmutableBigInteger.ZERO) > 0, "The upper bound must be strictly positive")
		checkArgument(q.bitLength() >= 512, "The requested bit length must be at least 512.");

		let h: ImmutableBigInteger = byteArrayToInteger(this.recursiveHashOfLength(q.bitLength(), ...values));
		while (h.compareTo(q) >= 0) {
			let v_prepend_h: Hashable[] = [...values];
			v_prepend_h.unshift(h);
			h = byteArrayToInteger(this.recursiveHashOfLength(q.bitLength(), ...v_prepend_h));
		}
		return ZqElement.create(h, new ZqGroup(q));
	}

	/**
	 * Computes the hash with a requested bit length of multiple (potentially) recursive inputs.
	 *
	 * @param requestedBitlength the requested bit length of the output hash. Must be strictly greater than 0 with a bit length of at least 512.
	 * @param values the objects to be hashed. Non-empty. Must not contain null.
	 * @return the hash of the input with the requested bit length
	 * @throws NullPointerError if any of the arguments is null
	 * @throws IllegalArgumentError if
	 * <ul>
	 *     <li>the values contain null elements</li>
	 *     <li>the requested bit length is smaller than 512</li>
	 * </ul>
	 */
	public recursiveHashOfLength(requestedBitlength: number, ...values: Hashable[]): ImmutableUint8Array {
		checkNotNull(requestedBitlength);
		checkNotNull(values);
		checkArgument(values.every(v => v !== null), "Values contain a null value which cannot be hashed.");

		const l = requestedBitlength;
		const k = values.length;

		checkArgument(l >= 512, "The requested bit length must be at least 512.");

		const L = Math.ceil(l / BYTE_SIZE);
		if (k > 1) {
			const v: ImmutableArray<Hashable> = ImmutableArray.of(...values);
			return this.recursiveHashOfLength(l, v);
		} else {
			const w = values[0];
			if (w instanceof ImmutableUint8Array) {
				return cutToBitLength(this.shakeDigest.digest(concat(HashService.BYTE_ARRAY_PREFIX, w), L), l);
			} else if (w instanceof ImmutableBigInteger) {
				checkArgument(w.compareTo(ImmutableBigInteger.ZERO) >= 0);
				return cutToBitLength(this.shakeDigest.digest(concat(HashService.BIG_INTEGER_PREFIX, integerToByteArray(w)), L), l);
			} else if (typeof w === "string") {
				return cutToBitLength(this.shakeDigest.digest(concat(HashService.STRING_PREFIX, stringToByteArray(w)), L), l);
			} else if (w instanceof ImmutableArray) {
				checkArgument(w.length !== 0, "Cannot hash an empty array.");

				const j = w.length;
				if (j === 1) {
					return this.recursiveHashOfLength(l, w.get(0));
				}
				const subHashes: ImmutableUint8Array[] = [];
				subHashes.length = j;
				for (let i = 0; i < j; i++) {
					subHashes[i] = this.recursiveHashOfLength(l, w.get(i));
				}

				return cutToBitLength(this.shakeDigest.digest(concat(...subHashes), L), l);
			} else {
				throw new IllegalArgumentError();
			}
		}
	}

	/**
	 * @return this message digest length in bytes.
	 */
	public getHashLength(): number {
		return HashService.HASH_LENGTH_BYTES;
	}
}