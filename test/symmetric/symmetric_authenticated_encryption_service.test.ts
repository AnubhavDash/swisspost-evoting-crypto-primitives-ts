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
import {ImmutableArray} from "../../src/immutable_array";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {IllegalStateError} from "../../src/error/illegal_state_error";
import {ImmutableUint8Array} from "../../src/immutable_uint8Array";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {SecureRandomGenerator} from "../../src/generator/secure_random_generator";
import {SymmetricEncryptionAlgorithm} from "../../src/symmetric/symmetric_encryption_algorithm";
import {SymmetricAuthenticatedEncryptionService} from "../../src/symmetric/symmetric_authenticated_encryption_service";
import {RandomService} from "../../src/math/random_service";
import {Base64Service} from "../../src/math/base64_service";
import {BASE64_ALPHABET} from "../../src/math/base64-alphabet";

let saeService: SymmetricAuthenticatedEncryptionService;

beforeAll(() => {
	saeService = new SymmetricAuthenticatedEncryptionService(SymmetricEncryptionAlgorithm.AES256_GCM_NOPADDING(), new RandomService(), new Base64Service());

});


describe("SymmetricAuthenticatedEncryptionService calling", () => {
	const random = new RandomService();

	describe("genCiphertextSymmetric with", () => {
		let encryptionKey: ImmutableUint8Array;
		let plaintext: ImmutableUint8Array;
		let associatedData: ImmutableArray<string>;

		beforeEach(() => {
			encryptionKey = ImmutableUint8Array.from([1]);
			plaintext = ImmutableUint8Array.from([2]);
			associatedData = ImmutableArray.of("abc");
		});

		test("null parameters throws NullPointerError", () => {
			saeService.genCiphertextSymmetric(null, plaintext, associatedData).then(
				(result) => {
					throw new IllegalStateError("Expected to throw but got: " + result.ciphertext.value().toString())
				},
				(reason) => expect(reason).toEqual(new NullPointerError())
			);
			saeService.genCiphertextSymmetric(encryptionKey, null, associatedData).then(
				(result) => {
					throw new IllegalStateError("Expected to throw but got: " + result.ciphertext.value().toString())
				},
				(reason) => expect(reason).toEqual(new NullPointerError())
			);
			saeService.genCiphertextSymmetric(encryptionKey, plaintext, null).then(
				(result) => {
					throw new IllegalStateError("Expected to throw but got: " + result.ciphertext.value().toString())
				},
				(reason) => expect(reason).toEqual(new NullPointerError())
			);
		});

		test("associated data containing null elements throws IllegalArgumentError", () => {
			const associatedDataWithNull = ImmutableArray.of("abc", null);
			saeService.genCiphertextSymmetric(encryptionKey, plaintext, associatedDataWithNull).then(
				(result) => {
					throw new IllegalStateError("Expected to throw but got: " + result.ciphertext.value().toString())
				},
				(reason) => expect(reason).toEqual(new IllegalArgumentError("The associated data must not contain null objects."))
			);
		});
	});

	describe("getPlaintextSymmetric with", () => {
		let encryptionKey: ImmutableUint8Array;
		let nonce: ImmutableUint8Array;
		let ciphertext: ImmutableUint8Array;
		let associatedData: ImmutableArray<string>;

		beforeEach(() => {
			encryptionKey = ImmutableUint8Array.from([1]);
			nonce = ImmutableUint8Array.from(new Uint8Array(12));
			ciphertext = ImmutableUint8Array.from([3]);
			associatedData = ImmutableArray.of("abc");
		});

		test("null parameters throws NullPointerError", () => {
			saeService.getPlaintextSymmetric(null, ciphertext, nonce, associatedData).then(
				(result) => {
					throw new IllegalStateError("Expected to throw but got: " + result.value().toString())
				},
				(reason) => expect(reason).toEqual(new NullPointerError())
			);
			saeService.getPlaintextSymmetric(encryptionKey, null, nonce, associatedData).then(
				(result) => {
					throw new IllegalStateError("Expected to throw but got: " + result.value().toString())
				},
				(reason) => expect(reason).toEqual(new NullPointerError())
			);
			saeService.getPlaintextSymmetric(encryptionKey, ciphertext, null, associatedData).then(
				(result) => {
					throw new IllegalStateError("Expected to throw but got: " + result.value().toString())
				},
				(reason) => expect(reason).toEqual(new NullPointerError())
			);
			saeService.getPlaintextSymmetric(encryptionKey, ciphertext, nonce, null).then(
				(result) => {
					throw new IllegalStateError("Expected to throw but got: " + result.value().toString())
				},
				(reason) => expect(reason).toEqual(new NullPointerError())
			);
		});

		test("associated data containing null elements throws IllegalArgumentError", () => {
			const associatedDataWithNull = ImmutableArray.of("abc", null);
			saeService.getPlaintextSymmetric(encryptionKey, ciphertext, nonce, associatedDataWithNull).then(
				(result) => {
					throw new IllegalStateError("Expected to throw but got: " + result.value().toString())
				},
				(reason) => expect(reason).toEqual(new IllegalArgumentError("The associated data must not contain null objects."))
			);
		});
	});

	test("authenticatedEncryption and then authenticatedDecryption returns initial plaintext", async () => {
		const key = SecureRandomGenerator.genRandomBytes(256 / 8); // 32 bytes
		const iv = SecureRandomGenerator.genRandomBytes(12);
		const plainText = SecureRandomGenerator.genRandomBytes(44);
		const associatedData = SecureRandomGenerator.genRandomBytes(44);

		const encText = await saeService.authenticatedEncryption(key, iv, plainText, associatedData);
		const decText = await saeService.authenticatedDecryption(key, iv, encText, associatedData);

		expect(decText).toEqual(plainText);
	});

	describe("getSymmetricCiphertextParts with", () => {
		test("null encodedParts throws NullPointerError", () => {
			expect(() => saeService.getSymmetricCiphertextParts(null)).toThrow(NullPointerError);
		});

		test("invalid base64 encodedParts throws IllegalArgumentError", () => {
			expect(() => saeService.getSymmetricCiphertextParts("not!b64=")).toThrow(IllegalArgumentError);
		});

		test.each([0, 4, 56])("encodedParts shorter than 60 characters (length %d) throws IllegalArgumentError", (length: number) => {
			const shortEncodedParts = random.genRandomString(length, BASE64_ALPHABET);
			expect(() => saeService.getSymmetricCiphertextParts(shortEncodedParts)).toThrow(IllegalArgumentError);
		});

		test("encodedParts with length not a multiple of 4 throws IllegalArgumentError", () => {
			const invalidLengthPayload = random.genRandomString(61, BASE64_ALPHABET);
			expect(() => saeService.getSymmetricCiphertextParts(invalidLengthPayload)).toThrow(IllegalArgumentError);
		});
	});
});
