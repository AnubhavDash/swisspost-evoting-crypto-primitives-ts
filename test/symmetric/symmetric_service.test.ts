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
import {Base64Service} from "../../src/math/base64_service";
import {ImmutableArray} from "../../src/immutable_array";
import {SymmetricService} from "../../src/symmetric/symmetric_service";
import {ImmutableUint8Array} from "../../src/immutable_uint8Array";
import {SecureRandomGenerator} from "../../src/generator/secure_random_generator";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {SymmetricCiphertextParts} from "../../src/symmetric/symmetric_ciphertext_parts";
import {RandomService} from "../../src/math/random_service";

import getPlaintextRealValues from './get-plaintext-symmetric.json';
import getSymmetricCiphertextPartsRealValues from './get-symmetric-ciphertext-parts.json';
import genCiphertextRealValues from './gen-ciphertext-symmetric.json';

const base64Service = new Base64Service();
let symmetricService: SymmetricService;

beforeAll(() => {
	symmetricService = new SymmetricService();
});

describe("SymmetricService calling", () => {
	describe('getPlaintextSymmetric with real values gives expected output', () => {

		interface JsonFileArgument {
			encryption_key: ImmutableUint8Array;
			ciphertext: ImmutableUint8Array;
			nonce: ImmutableUint8Array;
			associated_data: ImmutableArray<string>;
			plaintext: ImmutableUint8Array;
			description: string;
		}

		function jsonFileArgumentProvider(): JsonFileArgument[] {
			const parametersList: any[] = JSON.parse(JSON.stringify(getPlaintextRealValues));

			const args: JsonFileArgument[] = [];
			parametersList.forEach(testParameters => {
				const encryptionKey: ImmutableUint8Array = readValue(testParameters.input.encryption_key);
				const ciphertext: ImmutableUint8Array = readValue(testParameters.input.ciphertext);
				const nonce: ImmutableUint8Array = readValue(testParameters.input.nonce);
				const associatedData: ImmutableArray<string> = ImmutableArray.from(testParameters.input.associated_data);

				const plaintext: ImmutableUint8Array = readValue(testParameters.output.plaintext);

				const description: string = testParameters.description;

				args.push({
					encryption_key: encryptionKey,
					ciphertext: ciphertext,
					nonce: nonce,
					associated_data: associatedData,
					plaintext: plaintext,
					description: description
				})
			});

			return args;
		}

		test.each(jsonFileArgumentProvider())("$description", async ({
																		 encryption_key,
																		 ciphertext,
																		 nonce,
																		 associated_data,
																		 plaintext,
																		 // @ts-ignore description is used by test definition
																		 description
																	 }) => {
			const result: ImmutableUint8Array = await symmetricService.getPlaintextSymmetric(encryption_key, ciphertext, nonce, associated_data);
			expect(result).toEqual(plaintext);
		});
	});

	test("genCiphertextSymmetric and then getPlaintextSymmetric returns initial plaintext", async () => {
		const key = SecureRandomGenerator.genRandomBytes(256 / 8); // 32 bytes
		const plainText = SecureRandomGenerator.genRandomBytes(44);
		const associatedData = ImmutableArray.of("a", "b", "c");

		const encText = await symmetricService.genCiphertextSymmetric(key, plainText, associatedData);
		const decText = await symmetricService.getPlaintextSymmetric(key, encText.ciphertext, encText.nonce, associatedData);

		expect(decText).toEqual(plainText);
	});

	test("wrong parameters throws IllegalArgumentError, invalid nonce length", async () => {
		const key = SecureRandomGenerator.genRandomBytes(32);
		const plainText = SecureRandomGenerator.genRandomBytes(44);
		const ad = ImmutableArray.of("a", "b");

		const encrypted = await symmetricService.genCiphertextSymmetric(key, plainText, ad);
		const wrongNonce = SecureRandomGenerator.genRandomBytes(96);

		await expect(
			symmetricService.getPlaintextSymmetric(key, encrypted.ciphertext, wrongNonce, ad)
		).rejects.toThrow(IllegalArgumentError);
	});

	test("wrong encryption key length throws error", async () => {
		const differentKey = SecureRandomGenerator.genRandomBytes(128 / 8);
		const plainText = SecureRandomGenerator.genRandomBytes(44);
		const ad = ImmutableArray.of("a", "b");

		await expect(
			symmetricService.genCiphertextSymmetric(differentKey, plainText, ad)
		).rejects.toThrow();
	});

	describe("genCiphertextSymmetric with", () => {
		test("null parameters throws NullPointerError", async () => {
			const key = SecureRandomGenerator.genRandomBytes(32);
			const plainTextBytes = SecureRandomGenerator.genRandomBytes(44);
			const ad = ImmutableArray.of("a", "b");

			await expect(symmetricService.genCiphertextSymmetric(null, plainTextBytes, ad))
				.rejects.toThrow(NullPointerError);
			await expect(symmetricService.genCiphertextSymmetric(key, null, ad))
				.rejects.toThrow(NullPointerError);
			await expect(symmetricService.genCiphertextSymmetric(key, plainTextBytes, null))
				.rejects.toThrow(NullPointerError);
		});

		describe("real values gives expected output", () => {
			interface GenCiphertextArgument {
				encryption_key: ImmutableUint8Array;
				plaintext: ImmutableUint8Array;
				associated_data: ImmutableArray<string>;
				expected_ciphertext: ImmutableUint8Array;
				expected_nonce: ImmutableUint8Array;
				description: string;
			}

			function genCiphertextProvider(): GenCiphertextArgument[] {
				const parametersList: any[] = JSON.parse(JSON.stringify(genCiphertextRealValues));
				return parametersList.map(testParameters => ({
					encryption_key: readValue(testParameters.input.encryption_key),
					plaintext: readValue(testParameters.input.plaintext),
					associated_data: ImmutableArray.from(testParameters.input.associated_data),
					expected_ciphertext: readValue(testParameters.output.ciphertext),
					expected_nonce: readValue(testParameters.output.nonce),
					description: testParameters.description
				}));
			}

			test.each(genCiphertextProvider())("$description", async ({
																		  encryption_key,
																		  plaintext,
																		  associated_data,
																		  expected_ciphertext,
																		  expected_nonce,
																		  // @ts-ignore description is used by test definition
																		  description
																	  }) => {
				const spy = jest.spyOn(RandomService.prototype, 'randomBytes').mockReturnValue(expected_nonce);
				try {
					const result = await symmetricService.genCiphertextSymmetric(encryption_key, plaintext, associated_data);
					expect(result.ciphertext).toEqual(expected_ciphertext);
					expect(result.nonce).toEqual(expected_nonce);
				} finally {
					spy.mockRestore();
				}
			});
		});

		test("with an empty encryption key throws IllegalArgumentError", async () => {
			const plainTextBytes = SecureRandomGenerator.genRandomBytes(44);
			const ad = ImmutableArray.of("a", "b");

			await expect(
				symmetricService.genCiphertextSymmetric(ImmutableUint8Array.from(new Uint8Array(0)), plainTextBytes, ad)
			).rejects.toThrow(IllegalArgumentError);
		});

		test("with an encryption key of length greater than 255 throws IllegalArgumentError", async () => {
			const bigKey = SecureRandomGenerator.genRandomBytes(256);
			const plainTextBytes = SecureRandomGenerator.genRandomBytes(44);
			const ad = ImmutableArray.of("a", "b");

			await expect(
				symmetricService.genCiphertextSymmetric(bigKey, plainTextBytes, ad)
			).rejects.toThrow(IllegalArgumentError);
		});
	});

	describe("getPlaintextSymmetric with", () => {
		test("null parameters throws NullPointerError", async () => {
			const key = SecureRandomGenerator.genRandomBytes(32);
			const plainText = SecureRandomGenerator.genRandomBytes(44);
			const ad = ImmutableArray.of("a", "b");

			const encrypted = await symmetricService.genCiphertextSymmetric(key, plainText, ad);

			await expect(symmetricService.getPlaintextSymmetric(null, encrypted.ciphertext, encrypted.nonce, ad))
				.rejects.toThrow(NullPointerError);
			await expect(symmetricService.getPlaintextSymmetric(key, null, encrypted.nonce, ad))
				.rejects.toThrow(NullPointerError);
			await expect(symmetricService.getPlaintextSymmetric(key, encrypted.ciphertext, null, ad))
				.rejects.toThrow(NullPointerError);
			await expect(symmetricService.getPlaintextSymmetric(key, encrypted.ciphertext, encrypted.nonce, null))
				.rejects.toThrow(NullPointerError);
		});

		test("with an empty encryption key throws IllegalArgumentError", async () => {
			const key = SecureRandomGenerator.genRandomBytes(32);
			const plainText = SecureRandomGenerator.genRandomBytes(44);
			const ad = ImmutableArray.of("a", "b");

			const encrypted = await symmetricService.genCiphertextSymmetric(key, plainText, ad);

			await expect(
				symmetricService.getPlaintextSymmetric(ImmutableUint8Array.from(new Uint8Array(0)), encrypted.ciphertext, encrypted.nonce, ad)
			).rejects.toThrow(IllegalArgumentError);
		});

		test("with an encryption key of length greater than 255 throws IllegalArgumentError", async () => {
			const key = SecureRandomGenerator.genRandomBytes(32);
			const bigKey = SecureRandomGenerator.genRandomBytes(256);
			const plainText = SecureRandomGenerator.genRandomBytes(44);
			const ad = ImmutableArray.of("a", "b");

			const encrypted = await symmetricService.genCiphertextSymmetric(key, plainText, ad);

			await expect(
				symmetricService.getPlaintextSymmetric(bigKey, encrypted.ciphertext, encrypted.nonce, ad)
			).rejects.toThrow(IllegalArgumentError);
		});
	});

	describe('getSymmetricCiphertextParts', () => {
		test("null encodedParts throws NullPointerError", () => {
			expect(() => symmetricService.getSymmetricCiphertextParts(null)).toThrow(NullPointerError);
		});

		test("invalid base64 encodedParts throws IllegalArgumentError", () => {
			expect(() => symmetricService.getSymmetricCiphertextParts("not!b64=")).toThrow(IllegalArgumentError);
		});

		test.each([0, 4, 56])("encodedParts shorter than 60 characters (length %d) throws IllegalArgumentError", (length: number) => {
			const shortPayload = "A".repeat(length);
			expect(() => symmetricService.getSymmetricCiphertextParts(shortPayload)).toThrow(IllegalArgumentError);
		});

		test("encodedParts with length not a multiple of 4 throws IllegalArgumentError", () => {
			const invalidLengthPayload = "A".repeat(61);
			expect(() => symmetricService.getSymmetricCiphertextParts(invalidLengthPayload)).toThrow(IllegalArgumentError);
		});

		describe('with real values gives expected output', () => {
			interface JsonFileArgument {
				encodedParts: string;
				ciphertext: ImmutableUint8Array;
				nonce: ImmutableUint8Array;
				salt: ImmutableUint8Array;
				description: string;
			}

			function jsonFileArgumentProvider(): JsonFileArgument[] {
				const parametersList: any[] = JSON.parse(JSON.stringify(getSymmetricCiphertextPartsRealValues));
				return parametersList.map(testParameters => ({
					encodedParts: testParameters.input.encodedParts,
					ciphertext: readValue(testParameters.output.ciphertext),
					nonce: readValue(testParameters.output.nonce),
					salt: readValue(testParameters.output.salt),
					description: testParameters.description
				}));
			}

			test.each(jsonFileArgumentProvider())("$description", ({encodedParts, ciphertext, nonce, salt}) => {
				const result: SymmetricCiphertextParts = symmetricService.getSymmetricCiphertextParts(encodedParts);
				expect(result.ciphertext).toEqual(ciphertext);
				expect(result.nonce).toEqual(nonce);
				expect(result.salt).toEqual(salt);
			});
		});
	});
})

function readValue(value: string): ImmutableUint8Array {
	const decodedValue = base64Service.base64Decode(value);
	return ImmutableUint8Array.from(decodedValue);
}
