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
import {ZqGroup} from "./zq_group";
import {BYTE_SIZE} from "../constants";
import {ZqElement} from "./zq_element";
import {GroupVector} from "../group_vector";
import {cutToBitLength} from "../arrays";
import {ImmutableArray} from "../immutable_array";
import {byteArrayToInteger} from "../conversions";
import {ImmutableBigInteger} from "../immutable_big_integer";
import {ImmutableUint8Array} from "../immutable_uint8Array";
import {SecureRandomGenerator} from "../generator/secure_random_generator";
import {checkArgument, checkNotNull} from "../validation/preconditions";

export class RandomService {

	/**
	 * Generates a random ImmutableBigInteger between 0 (incl.) and <code>upperBound</code> (excl.).
	 *
	 * @param upperBound m, the upper bound. Must be non-null and strictly positive.
	 * @return A random BigInteger <code>r s.t. 0 &le; r &lt; m</code>.
	 */
	public genRandomInteger(upperBound: ImmutableBigInteger): ImmutableBigInteger {
		const m: ImmutableBigInteger = checkNotNull(upperBound);
		checkArgument(upperBound.signum() > 0, "The upper bound must be a positive integer greater than 0.");

		const m_minus_one: ImmutableBigInteger = upperBound.subtract(ImmutableBigInteger.ONE);
		const length: number = this.byteLength(m_minus_one);
		const bitLength: number = m_minus_one.bitLength();
		let r: ImmutableBigInteger;
		do {
			let rBytes: ImmutableUint8Array = cutToBitLength(this.randomBytes(length), bitLength);
			r = byteArrayToInteger(rBytes);
		} while (r.compareTo(m) >= 0);
		return r;
	}

	/**
	 * Generates a vector (collection) of random {@link ZqElement}s between 0 (incl.) and <code>upperBound</code> (excl.).
	 *
	 * @param upperBound q, the exclusive upper bound. Must be non-null and strictly positive.
	 * @param length     n, the desired length. Must be non-negative.
	 * @return <code>List<ZqElement></code>
	 */
	public genRandomVector(upperBound: ImmutableBigInteger, length: number): GroupVector<ZqElement, ZqGroup> {
		checkNotNull(upperBound);
		checkArgument(upperBound.signum() > 0, "The upper bound must be greater than zero");
		checkArgument(length >= 0, "The length must be greater than or equal to zero");

		const q: ImmutableBigInteger = upperBound;
		const n: number = length;

		const zqGroup: ZqGroup = new ZqGroup(q);

		const arr: ZqElement[] = [];
		arr.length = n;
		for (let i = 0; i < n; i++) {
			arr[i] = ZqElement.create(this.genRandomInteger(q), zqGroup);
		}
		return GroupVector.from(arr);
	}

	/**
	 * Generates a random number between 0 (incl.) and <code>upperBound</code> (excl.).
	 *
	 * @param upperBound the upper bound. Must be non-null.
	 * @return A random number.
	 */
	public nextInt(upperBound: number): number {
		checkNotNull(upperBound);
		checkArgument(upperBound > 0, "The upper bound must be greater than zero");

		const randomInteger = this.genRandomInteger(ImmutableBigInteger.fromNumber(upperBound));
		return randomInteger.intValue()
	}

	/**
	 * Generates a random string of the given alphabet of the specified length.
	 *
	 * @param length the desired length of string. Must be positive.
	 * @param alphabet the alphabet from which to choose the string. Must be non-null and its size strictly greater than 0.
	 *
	 * @return a random string.
	 * @throws IllegalArgumentException if length is not positive or the size of the alphabet equals 0.
	 * @throws NullPointerException     if alphabet is null.
	 */
	public genRandomString(length: number, alphabet: ImmutableArray<string>): string {
		checkArgument(length >= 0, `The desired length of string must be greater than or equal to 0. [length: ${length}]`);
		checkNotNull(alphabet);
		checkArgument(alphabet.length > 0, `The size of the alphabet must be strictly positive. [size: ${alphabet.length}]`);

		// Input
		const l: number = length;
		const A: ImmutableArray<string>	= alphabet;
		const k: ImmutableBigInteger = ImmutableBigInteger.fromNumber(A.length);

		// Operation
		return Array.from({ length: l }, () => {
			const m: ImmutableBigInteger = this.genRandomInteger(k);
			return A.get(m.intValue());
		}).join('');
	}

	/**
	 * Generates an array of <code>byteLength</code> random bytes.
	 *
	 * @param byteLength The number of bytes to generate.
	 * @return An array of <code>byteLength</code> random bytes.
	 */
	randomBytes(byteLength: number): ImmutableUint8Array {
		checkArgument(byteLength >= 0, `The desired length of the byte array must be non-negative. [byteLength: ${byteLength}]`);

		return SecureRandomGenerator.genRandomBytes(byteLength);
	}

    /**
	 * Computes the length of the byte representation of an integer.
	 *
	 * @param x the integer of which to compute the byte length. Must be non-null.
	 * @return the length of the byte representation of the given integer.
	 * @throws NullPointerError if the given x is null.
	 */
	byteLength(x: ImmutableBigInteger): number {
		checkNotNull(x);

		const n: number = Math.ceil(x.bitLength() / BYTE_SIZE);

		return Math.max(n, 1);
	}

}
