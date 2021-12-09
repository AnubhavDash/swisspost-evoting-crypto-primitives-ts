import {ImmutableUint8Array} from "./immutable_uint8Array";
import {checkArgument, checkNotNull} from "./validation/preconditions";

export function concat(...arrays: ImmutableUint8Array[]): ImmutableUint8Array {
	checkArgument(arrays.every(e => e != null), "Arrays must not contain nulls")
	return ImmutableUint8Array.from([].concat(...arrays.map(a => a.toArray())));
}

/**
 * Cuts a byte array to the requested bit length.
 * <p>
 *     Leading zeros are set if the requested length is not a multiple of 8.
 * <\p>
 *
 * @param byteArray B, the byte array to be cut
 * @param requestedLength n, the requested bit length
 * @return a new byte array containing the last n bits of B
 */
export function cutToBitLength(byteArray: ImmutableUint8Array, requestedLength: number): ImmutableUint8Array {
	checkNotNull(byteArray);
	checkNotNull(requestedLength);

	const B = byteArray;
	const n = requestedLength;

	const eight: number = ImmutableUint8Array.BYTE_SIZE;

	checkArgument(0 < n, "The requested length must be strictly positive");
	checkArgument(n <= B.bitLength, "The requested length must not be greater than the bit length of the byte array");

	const length = Math.ceil(n/eight);
	const offset = B.length - length;
	const B_prime = [];
	if (n % eight != 0) {
		B_prime[0] = B.get(offset) & (2**(n % eight) - 1);
	} else {
		B_prime[0] = B.get(offset);
	}

	for (let i = 1; i < length; i++) {
		B_prime[i] = B.get(offset + i);
	}
	return ImmutableUint8Array.from(B_prime);
}
