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

import {checkNotNull} from "../validation/preconditions";
import {ImmutableUint8Array} from "../immutable_uint8Array";

/**
 * Parts of a symmetric ciphertext payload: ciphertext, nonce, and Argon2 salt.
 *
 * <p>Instances of this class are immutable.</p>
 */
export class SymmetricCiphertextParts {
	readonly ciphertext: ImmutableUint8Array;
	readonly nonce: ImmutableUint8Array;
	readonly salt: ImmutableUint8Array;

	constructor(ciphertext: ImmutableUint8Array, nonce: ImmutableUint8Array, salt: ImmutableUint8Array) {
		this.ciphertext = checkNotNull(ciphertext);
		this.nonce = checkNotNull(nonce);
		this.salt = checkNotNull(salt);
	}
}
