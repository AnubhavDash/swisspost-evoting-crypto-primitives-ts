import {checkArgument, checkNotNull} from "./validation/preconditions";
import {ImmutableUint8Array} from "./immutable_uint8Array";
import {ImmutableBigInteger} from "./immutable_big_integer";

/**
 * Converts a string to a byte array representation as {@link Uint8Array}.
 *
 * @param s S, the string to convert.
 * @return the byte array representation of the string.
 */
export function stringToByteArray(s: string): ImmutableUint8Array {
	checkNotNull(s);

	return ImmutableUint8Array.from(s.split('').map(str => str.charCodeAt(0)));
}

/**
 * Converts an ImmutableBigInteger to a byte array representation.
 *
 * @param x the positive BigInteger to convert.
 * @return the byte array representation of this BigInteger as {@link Uint8Array}.
 */
export function integerToByteArray(x: ImmutableBigInteger): ImmutableUint8Array {
	checkNotNull(x);
	checkArgument(x.compareTo(ImmutableBigInteger.ZERO) >= 0);

	const twosComplement = x.toByteArray();
	let result: ImmutableUint8Array;

	if (twosComplement[0] === 0 && twosComplement.length > 1) {
		result = ImmutableUint8Array.from(twosComplement.slice(1));
	} else {
		result = ImmutableUint8Array.from(twosComplement);
	}

	return result;
}

/**
 * Converts a byte array to its BigInteger equivalent.
 * <p>
 * Uses the ImmutableBigInteger implementation of the byte array to integer transformation, which is equivalent to the specification of
 * ByteArrayToInteger.
 *
 * @param bytes B, the byte array to convert. Must be non-null and non-empty.
 * @return a ImmutableBigInteger corresponding to the provided byte array representation.
 */
export function byteArrayToInteger(bytes: ImmutableUint8Array): ImmutableBigInteger {
	checkNotNull(bytes);
	checkArgument(bytes.length > 0, "The byte array to convert must be non-empty.");

	let x: number = 0;
	const n = bytes.length;
	for (let i = 0; i < n; i++) {
		x = 256 * x + bytes.get(i);
	}

	return ImmutableBigInteger.fromNumber(x);
}
