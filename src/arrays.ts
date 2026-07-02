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
import {checkArgument, checkNotNull} from "./validation/preconditions";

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
 * @param requestedBitLength n, the requested bit length. Strictly greater than 0 and smaller than or equal to the byte array's bit length.
 * @return a new byte array containing the last n bits of B
 * @throws NullPointerError if any of the arguments is null
 * @throws IllegalArgumentError if the requested bit length is not within the allowed bounds
 */
export function cutToBitLength(byteArray: ImmutableUint8Array, requestedBitLength: number): ImmutableUint8Array {
	checkNotNull(byteArray);
	checkNotNull(requestedBitLength);

	const B = byteArray;
	const N = B.length;
	const n = requestedBitLength;

	const eight: number = BYTE_SIZE;

	checkArgument(0 < n, "The requested length must be strictly positive");
	checkArgument(n <= N * eight, "The requested length must not be greater than the bit length of the byte array");

	const length = Math.ceil(n / eight);
	const offset = N - length;
	const B_prime = [];
	if (n % eight != 0) { // NOSONAR S7735
		B_prime[0] = B.get(offset) & (2 ** (n % eight) - 1);
	} else {
		B_prime[0] = B.get(offset);
	}

	for (let i = 1; i < length; i++) {
		B_prime[i] = B.get(offset + i);
	}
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
	checkArgument(x.signum() >= 0, `The input must be non-negative. [x: ${x.toString()}]`);

	// The Verificatum library returns bitLength() = 1 for ZERO, unlike Java which returns 0.
	if (x.equals(ImmutableBigInteger.ZERO)) {
		return 0;
	}

	return Math.ceil(x.bitLength() / BYTE_SIZE);
}
