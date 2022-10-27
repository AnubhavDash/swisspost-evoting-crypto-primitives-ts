/*
 * Copyright 2022 Post CH Ltd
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
import {checkArgument, checkNotNull} from "../validation/preconditions";
import {ZqGroup} from "./zq_group";
import {ZqElement} from "./zq_element";
import {GroupVector} from "../group_vector";
import {ImmutableBigInteger} from "../immutable_big_integer";
import {SecureRandomGenerator} from "../generator/secure_random_generator";

export class RandomService {
	private readonly randomInternal: SecureRandomGenerator;

	constructor(random?: SecureRandomGenerator) {
		this.randomInternal = random || new SecureRandomGenerator();
	}

	/**
	 * Generates a random ImmutableBigInteger between 0 (incl.) and <code>upperBound</code> (excl.).
	 *
	 * @param upperBound m, the upper bound. Must be non null and strictly positive.
	 * @return A random BigInteger <code>r s.t. 0 &le; r &lt; m</code>.
	 */
	public genRandomInteger(upperBound: ImmutableBigInteger): ImmutableBigInteger {
		checkNotNull(upperBound);
		checkArgument(upperBound.compareTo(ImmutableBigInteger.ZERO) > 0, "The upper bound must be a positive integer greater than 0.");

		const m: ImmutableBigInteger = upperBound;
		const bitLength: number = m.bitLength();

		let r: ImmutableBigInteger;
		do {
			// This constructor internally masks the excess generated bits.
			r = ImmutableBigInteger.random(bitLength, this.randomInternal);
		} while (r.compareTo(m) >= 0);

		return r;
	}

	/**
	 * Generates a vector (collection) of random {@link ZqElement}s between 0 (incl.) and <code>upperBound</code> (excl.).
	 *
	 * @param upperBound q, the exclusive upper bound. Must be non null and strictly positive.
	 * @param length     n, the desired length. Must be strictly positive.
	 * @return <code>List<ZqElement></code>
	 */
	public genRandomVector(upperBound: ImmutableBigInteger, length: number): GroupVector<ZqElement, ZqGroup> {
		checkNotNull(upperBound);
		checkArgument(upperBound.compareTo(ImmutableBigInteger.ZERO) > 0, "The upper bound must be greater than zero");
		checkArgument(length > 0, "The length must be greater than zero");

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
	 * @param upperBound, the upper bound. Must be non null.
	 * @return A random number.
	 */
	public nextInt(upperBound: number): number {
		checkNotNull(upperBound);
		checkArgument(upperBound > 0, "The upper bound must be greater than zero");

		const randomInteger = this.genRandomInteger(ImmutableBigInteger.fromNumber(upperBound));
		return randomInteger.intValue()
	}

}