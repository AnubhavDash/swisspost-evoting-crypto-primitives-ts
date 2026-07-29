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
import {argon2id} from "ev-argon2-wasm";
import {Argon2Hash} from "./argon2_hash";
import {checkArgument, checkNotNull} from "../validation/preconditions";
import {Argon2Profile} from "./argon2_profile";
import {ImmutableUint8Array} from "../immutable_uint8Array";
import {RandomService} from "../math/random_service";

export class Argon2Service {
	public static readonly SALT_LENGTH_BYTES = 16;
	public static readonly TAG_LENGTH_BYTES = 32;

	/**
	 * Creates an instance of Argon2Service with the required configuration values in the profile
	 * @param random the random service to use
	 * @param profile the profile to use
	 * @throws {@link NullPointerError} if the profile is null
	 */
	public constructor(private readonly random: RandomService, private readonly profile: Argon2Profile) {
		checkNotNull(random)
		checkNotNull(profile);
	}

	private static async argon2id(c: Argon2Config, k: ImmutableUint8Array): Promise<ImmutableUint8Array> {
		const options = {
			hashLength: c.tagLength,
			salt: c.salt,
			memorySize: c.memory,
			parallelism: c.parallelism,
			iterations: c.iterations,
			password: k.value(),
			outputType: "binary"
		};

		// @ts-ignore
		const t = await argon2id(options);
		// @ts-ignore
		return ImmutableUint8Array.from(t);
	}

	/**
	 * Computes the Argon2id tag and salt from the input keying material.
	 *
	 * @param inputKeyingMaterial k ∈ &#8492;<sup>*</sup>.
	 * @return The tag and the salt represented as a {@link Argon2Hash} (t,s) ∈ &#8492;<sup>32</sup> × &#8492;<sup>16</sup>.
	 * @throws {@link NullPointerError} if the input keying material is null.
	 */
	public async genArgon2id(inputKeyingMaterial: ImmutableUint8Array): Promise<Argon2Hash> {

		// Input.
		const k = checkNotNull(inputKeyingMaterial);

		// Operation.
		const s = this.random.randomBytes(Argon2Service.SALT_LENGTH_BYTES);
		const t = await this.getArgon2id(k, s);

		// Output.
		return new Argon2Hash(t, s);
	}

	/**
	 * Computes the Argon2id tag from the input keying material and the given salt.
	 *
	 * @param inputKeyingMaterial k ∈ &#8492;<sup>*</sup>.
	 * @param salt                s k ∈ &#8492;<sup>16</sup>.
	 * @return The tag t ∈ &#8492;<sup>32</sup>.
	 * @throws {@link NullPointerError} if any input is null.
	 */
	public getArgon2id(inputKeyingMaterial: ImmutableUint8Array, salt: ImmutableUint8Array): Promise<ImmutableUint8Array> {

		// Context.
		const m: number = this.profile.m;
		const p: number = this.profile.p;
		const i: number = this.profile.i;

		// Input.
		const k = checkNotNull(inputKeyingMaterial);
		const s = checkNotNull(salt);
		checkArgument(s.length === Argon2Service.SALT_LENGTH_BYTES,
			() => `The salt must be the expected length. [expected: ${Argon2Service.SALT_LENGTH_BYTES} bytes, actual: ${s.length} bytes]`);

		// Operation.
		const c: Argon2Config = {
			tagLength: Argon2Service.TAG_LENGTH_BYTES,
			salt: s.value(),
			memory: 2 ** m,
			parallelism: p,
			iterations: i
		}
		return Argon2Service.argon2id(c, k);
	}

}
