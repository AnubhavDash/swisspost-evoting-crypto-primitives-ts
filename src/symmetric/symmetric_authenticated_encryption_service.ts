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
import * as crypto from "crypto"; // NOSONAR The 'node:' protocol prefix is not supported by webpack and breaks the Angular build.
import {concat} from "../arrays";
import {ImmutableArray} from "../immutable_array";
import {stringToByteArray} from "../conversions";
import {ImmutableUint8Array} from "../immutable_uint8Array";
import {SymmetricCiphertext} from "./symmetric_ciphertext";
import {SymmetricCiphertextParts} from "./symmetric_ciphertext_parts";
import {checkArgument, checkNotNull} from "../validation/preconditions";
import {SymmetricEncryptionAlgorithm} from "./symmetric_encryption_algorithm";
import {RandomService} from "../math/random_service";
import {Base64Service} from "../math/base64_service";

const L_CSB64 = 60;
const ARGON2_SALT_LENGTH_BYTES = 16;
const TWO_HUNDRED_FIFTY_FIVE = 255;

export class SymmetricAuthenticatedEncryptionService {
	private readonly algorithm: SymmetricEncryptionAlgorithm;
	private readonly random: RandomService;
	private readonly base64Service: Base64Service;

	constructor(algorithm: SymmetricEncryptionAlgorithm, random: RandomService, base64Service: Base64Service) {
		this.algorithm = algorithm;
		this.random = random;
		this.base64Service = base64Service;
	}

	async genCiphertextSymmetric(encryptionKey: ImmutableUint8Array, plaintext: ImmutableUint8Array, associatedData: ImmutableArray<string>): Promise<SymmetricCiphertext> {
		checkNotNull(encryptionKey);
		checkArgument(1 <= encryptionKey.length && encryptionKey.length <= 255,
			`The encryption key must have a length between 1 and 255 bytes. [length: ${encryptionKey.length}]`);
		checkNotNull(plaintext);
		checkNotNull(associatedData);
		checkArgument(associatedData.every(data => data !== null), "The associated data must not contain null objects.");

		checkArgument(associatedData.every(data => stringToByteArray(data).length <= 255), "The length of each associated data must be smaller or equal to 255.");

		const K: ImmutableUint8Array = encryptionKey;
		const P: ImmutableUint8Array = plaintext;

		const nonce: ImmutableUint8Array = this.random.randomBytes(this.algorithm.nonceLength);
		const associated: ImmutableUint8Array = concat(...associatedData
			.map(associated_i => stringToByteArray(associated_i))
			.map(associated_i_bytes => concat(ImmutableUint8Array.from([associated_i_bytes.length]), associated_i_bytes)));
		const C: ImmutableUint8Array = await this.authenticatedEncryption(K, nonce, P, associated);

		return new SymmetricCiphertext(C, nonce);
	}

	async getPlaintextSymmetric(encryptionKey: ImmutableUint8Array, ciphertext: ImmutableUint8Array, nonce: ImmutableUint8Array,
								associatedData: ImmutableArray<string>): Promise<ImmutableUint8Array> {
		checkNotNull(encryptionKey);
		checkArgument(1 <= encryptionKey.length && encryptionKey.length <= TWO_HUNDRED_FIFTY_FIVE,
			`The encryption key must have a length between 1 and ${TWO_HUNDRED_FIFTY_FIVE} bytes. [length: ${encryptionKey.length}]`);
		checkNotNull(ciphertext);
		checkNotNull(nonce);
		checkArgument(nonce.length === this.algorithm.nonceLength,
			`The nonce must have a length of ${this.algorithm.nonceLength} bytes. [length: ${nonce.length}]`);
		checkNotNull(associatedData);
		checkArgument(associatedData.every(data => data !== null), "The associated data must not contain null objects.");

		checkArgument(associatedData.every(data => stringToByteArray(data).length <= TWO_HUNDRED_FIFTY_FIVE), `The length of each associated data must be smaller or equal to ${TWO_HUNDRED_FIFTY_FIVE}.`);

		const K: ImmutableUint8Array = encryptionKey;
		const C: ImmutableUint8Array = ciphertext;

		const associated: ImmutableUint8Array = concat(...associatedData
			.map(associated_i => stringToByteArray(associated_i))
			.map(associated_i_bytes => concat(ImmutableUint8Array.from([associated_i_bytes.length]), associated_i_bytes)));

		return this.authenticatedDecryption(K, nonce, C, associated);
	}

	getSymmetricCiphertextParts(encodedParts: string): SymmetricCiphertextParts {
		checkNotNull(encodedParts);
		checkArgument(encodedParts.length >= L_CSB64, `The encodedParts must be at least ${L_CSB64} characters long.`);

		const nonceLength = this.algorithm.nonceLength;

		const combined: Uint8Array = this.base64Service.base64Decode(encodedParts);
		const length = combined.length;
		const split_ciphertext = length - (nonceLength + ARGON2_SALT_LENGTH_BYTES);
		const split_nonce = split_ciphertext + nonceLength;

		const ciphertext = ImmutableUint8Array.from(combined.subarray(0, split_ciphertext));
		const nonce = ImmutableUint8Array.from(combined.subarray(split_ciphertext, split_nonce));
		const salt = ImmutableUint8Array.from(combined.subarray(split_nonce, length));

		return new SymmetricCiphertextParts(ciphertext, nonce, salt);
	}

	async authenticatedEncryption(encryptionKey: ImmutableUint8Array, nonce: ImmutableUint8Array, plaintext: ImmutableUint8Array,
								  associatedData: ImmutableUint8Array): Promise<ImmutableUint8Array> {
		if (globalThis.self?.crypto?.subtle?.encrypt) {
			const key = await globalThis.self.crypto.subtle.importKey("raw", encryptionKey.value(), {name: "AES-GCM", length: 256}, false, ["encrypt"]);
			const ciphertext = await globalThis.self.crypto.subtle.encrypt({
					name: "AES-GCM",
					additionalData: associatedData.value(),
					iv: nonce.value(),
					tagLength: 128
				},
				key,
				plaintext.value());

			return ImmutableUint8Array.from(new Uint8Array(ciphertext));
		}

		if (crypto?.createCipheriv) {
			const cipher = crypto.createCipheriv("aes-256-gcm", encryptionKey.value(), nonce.value(), {
				authTagLength: 16
			});
			cipher.setAAD(associatedData.value());
			const ciphertext = Buffer.concat([cipher.update(plaintext.value()), cipher.final(), cipher.getAuthTag()]);

			return ImmutableUint8Array.from(ciphertext);
		}

		throw new Error(`"Crypto" is not available`);
	}

	async authenticatedDecryption(encryptionKey: ImmutableUint8Array, nonce: ImmutableUint8Array, ciphertextWithAuthTag: ImmutableUint8Array,
								  associatedData: ImmutableUint8Array): Promise<ImmutableUint8Array> {
		if (globalThis.self?.crypto?.subtle?.decrypt) {
			const key = await globalThis.self.crypto.subtle.importKey("raw", encryptionKey.value(), {name: "AES-GCM", length: 256}, false, ["decrypt"]);
			const plaintext = await globalThis.self.crypto.subtle.decrypt({
					name: "AES-GCM",
					additionalData: associatedData.value(),
					iv: nonce.value(),
					tagLength: 128
				},
				key,
				ciphertextWithAuthTag.value());

			return ImmutableUint8Array.from(new Uint8Array(plaintext));
		}

		if (crypto?.createDecipheriv) {
			let decipher = crypto.createDecipheriv("aes-256-gcm", encryptionKey.value(), nonce.value(), {
				authTagLength: 16
			});
			const rawCiphertext = Buffer.from(ciphertextWithAuthTag.value());
			const authTag: Uint8Array = rawCiphertext.subarray(-16);
			const ciphertext: Uint8Array = rawCiphertext.subarray(0, -16);

			decipher.setAAD(Buffer.from(associatedData.value()));
			decipher.setAuthTag(authTag);

			let plaintext = decipher.update(ciphertext);
			return ImmutableUint8Array.from(Buffer.concat([plaintext, decipher.final()]));
		}

		throw new Error(`"Crypto" is not available`);
	}


}
