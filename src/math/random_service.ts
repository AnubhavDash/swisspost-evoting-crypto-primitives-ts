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
import {ZqElement} from "./zq_element";
import {GroupVector} from "../group_vector";
import {byteLength, cutToBitLength} from "../arrays";
import {ImmutableArray} from "../immutable_array";
import {byteArrayToInteger} from "../conversions";
import {ImmutableBigInteger} from "../immutable_big_integer";
import {ImmutableUint8Array} from "../immutable_uint8Array";
import {SecureRandomGenerator} from "../generator/secure_random_generator";
import {checkArgument, checkIsInteger, checkNotNull} from "../validation/preconditions";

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

		// Operation.
		if (m.compareTo(ImmutableBigInteger.ONE) === 0) {
			return ImmutableBigInteger.ZERO;
		}
		const m_minus_one: ImmutableBigInteger = upperBound.subtract(ImmutableBigInteger.ONE);
		const length: number = byteLength(m_minus_one);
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
	 * @throws NullPointerError     if upperBound or length is null.
	 * @throws IllegalArgumentError if
	 * <ul>
	 *     <li>upperBound is not strictly positive</li>
	 *     <li>length is not an integer</li>
	 *     <li>length is negative</li>
	 * </ul>
	 */
	public genRandomVector(upperBound: ImmutableBigInteger, length: number): GroupVector<ZqElement, ZqGroup> {
		checkNotNull(upperBound);
		checkNotNull(length);
		checkArgument(upperBound.signum() > 0, "The upper bound must be greater than zero");
		checkIsInteger(length, "length");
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
	 * @throws NullPointerError     if upperBound is null.
	 * @throws IllegalArgumentError if
	 * <ul>
	 *     <li>upperBound is not an integer</li>
	 *     <li>upperBound is not strictly positive</li>
	 * </ul>
	 */
	public nextInt(upperBound: number): number {
		checkIsInteger(upperBound, "upper bound");
		checkArgument(upperBound > 0, "The upper bound must be greater than zero");

		const randomInteger = this.genRandomInteger(ImmutableBigInteger.fromNumber(upperBound));
		return randomInteger.intValue()
	}

	/**
	 * Generates a random string of the given alphabet of the specified length.
	 *
	 * @param length the desired length of string. Must be non-negative.
	 * @param alphabet the alphabet from which to choose the string. Must be non-null and its size at least 2.
	 *
	 * @return a random string.
	 * @throws NullPointerError     if length or alphabet is null.
	 * @throws IllegalArgumentError if
	 * <ul>
	 *     <li>length is not an integer</li>
	 *     <li>length is negative</li>
	 *     <li>the size of the alphabet is less than 2</li>
	 * </ul>
	 */
	public genRandomString(length: number, alphabet: ImmutableArray<string>): string {
		checkNotNull(alphabet);
		checkIsInteger(length, "length");
		checkArgument(length >= 0, `The desired length of string must be greater than or equal to 0. [length: ${length}]`);
		checkArgument(alphabet.length >= 2, `The alphabet must contain at least two characters. [size: ${alphabet.length}]`);

		// Input
		const l: number = length;
		const A: ImmutableArray<string> = alphabet;
		const k: ImmutableBigInteger = ImmutableBigInteger.fromNumber(A.length);

		// Operation
		return Array.from({length: l}, () => {
			const m: ImmutableBigInteger = this.genRandomInteger(k);
			return A.get(m.intValue());
		}).join('');
	}

	/**
	 * Generates an array of random bytes.
	 *
	 * @param length The number of bytes to generate.
	 * @return An array of random bytes.
	 * @throws NullPointerError     if length is null.
	 * @throws IllegalArgumentError if
	 * <ul>
	 *     <li>length is not an integer</li>
	 *     <li>length is negative</li>
	 * </ul>
	 */
	randomBytes(length: number): ImmutableUint8Array {
		checkIsInteger(length, "byte length");
		checkArgument(length >= 0, `The desired length of the byte array must be non-negative. [byteLength: ${length}]`);

		return SecureRandomGenerator.genRandomBytes(length);
	}

}
