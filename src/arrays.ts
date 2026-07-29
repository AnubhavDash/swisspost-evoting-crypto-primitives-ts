/*
 * Copyright 2026 Swiss Post Ltd
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {BYTE_SIZE} from "./constants";
import {ImmutableBigInteger} from "./immutable_big_integer";
import {ImmutableUint8Array} from "./immutable_uint8Array";
import {checkArgument, checkIsInteger, checkNotNull} from "./validation/preconditions";

export function concat(...arrays: ImmutableUint8Array[]): ImmutableUint8Array {
	checkArgument(arrays.every(e => e != null), "Arrays must not contain nulls")
	return ImmutableUint8Array.from(arrays.flatMap(a => a.toArray()));
}

/**
 * Cuts a byte array to the requested bit length.
 * <p>
 *     Leading zeros are set if the requested length is not a multiple of 8.
 * <\p>
 *
 * @param byteArray B, the byte array to be cut
 * @param requestedBitLength n, the requested bit length. Greater than or equal to 0 and smaller than or equal to the byte array's bit length.
 * @return a new byte array containing the last n bits of B
 * @throws NullPointerError if any of the arguments is null
 * @throws IllegalArgumentError if
 * <ul>
 *     <li>the requested bit length is not an integer</li>
 *     <li>the requested bit length is negative</li>
 *     <li>the requested bit length is greater than the bit length of the byte array</li>
 * </ul>
 */
export function cutToBitLength(byteArray: ImmutableUint8Array, requestedBitLength: number): ImmutableUint8Array {
	// Input.
	checkNotNull(byteArray);
	checkNotNull(requestedBitLength);

	const B = byteArray;
	const N = B.length;
	const n = checkIsInteger(requestedBitLength, "requested bit length");

	checkArgument(n >= 0, () => "The requested bit length must be non-negative. [n: " + n + "]");

	// Require.
	checkArgument(n <= N * BYTE_SIZE, () => "The requested bit length must not be greater than the bit length of the byte array. [n: " + n + ", bitLength: " + B.length * BYTE_SIZE + "]");

	// Operation.
	const length = Math.ceil(n / BYTE_SIZE);
	const offset = N - length;
	const B_prime = [];
	for (let i = 0; i < length; i++) {
		B_prime[i] = B.get(offset + i);
	}
	if (n % BYTE_SIZE !== 0) { // NOSONAR S7735
		B_prime[0] = B_prime[0] & (2 ** (n % BYTE_SIZE) - 1);
	}

	// Output.
	return ImmutableUint8Array.from(B_prime);
}

/**
 * Computes the byte length of a non-negative integer.
 *
 * @param x the integer of which to compute the byte length. Must be non-null and non-negative.
 * @return the byte length of x.
 * @throws NullPointerError if x is null.
 * @throws IllegalArgumentError if x is negative.
 */
export function byteLength(x: ImmutableBigInteger): number {
	checkNotNull(x);
	checkArgument(x.signum() >= 0, () => `The input must be non-negative. [x: ${x.toString()}]`);

	// The Verificatum library returns bitLength() = 1 for ZERO, unlike Java which returns 0.
	if (x.equals(ImmutableBigInteger.ZERO)) {
		return 0;
	}

    return Math.ceil(x.bitLength() / BYTE_SIZE);
}
