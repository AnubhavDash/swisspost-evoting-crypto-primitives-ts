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
import jsSHA from "ev-jssha";
import {BYTE_SIZE} from "../constants";
import {ImmutableUint8Array} from "../immutable_uint8Array";
import {checkArgument, checkIsInteger, checkNotNull} from "../validation/preconditions";

/**
 * Provides functionality of a message digest algorithm. The SHAKE256 algorithm is used as the hashing algorithm.
 */
export class ShakeDigest {

	private readonly algorithm = "SHAKE256";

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
	 * @throws NullPointerError     if data or outputLength is null.
	 * @throws IllegalArgumentError if
	 * <ul>
	 *     <li>outputLength is not an integer</li>
	 *     <li>outputLength is not strictly positive</li>
	 * </ul>
	 */
	public digest(data: ImmutableUint8Array, outputLength: number): ImmutableUint8Array {
		checkNotNull(data);
		checkIsInteger(outputLength, "output length");
		checkArgument(outputLength > 0, "The output length must be strictly positive");
		let hash = new jsSHA(this.algorithm);

		hash.update(data.value());

		return ImmutableUint8Array.from(hash.getHash({outputLen: outputLength * BYTE_SIZE}));
	}

}
