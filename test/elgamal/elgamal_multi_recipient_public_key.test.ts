import {GqGroup} from "../../src/math/gq_group";
import {GqElement} from "../../src/math/gq_element";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {GqGroupGenerator} from "../tools/gq_group_generator";
import {ElGamalMultiRecipientPublicKey} from "../../src/elgamal/elgamal_multi_recipient_public_key";
import {RandomService} from "../../src/math/random_service";
import {ImmutableBigInteger} from "../../src/immutable_big_integer";

let generator: GqGroupGenerator;
const randomService: RandomService = new RandomService();

const PUBLIC_KEY_SIZE: number = 10;

function initializeGenerator() {
	const p: ImmutableBigInteger = ImmutableBigInteger.fromNumber(23);
	const q: ImmutableBigInteger = ImmutableBigInteger.fromNumber(11);
	const g: ImmutableBigInteger = ImmutableBigInteger.fromNumber(2);

	const gqGroup = new GqGroup(p, q, g);
	generator = new GqGroupGenerator(gqGroup);
}

beforeAll(() => {
	initializeGenerator();
});

describe("A multi-recipient public key", () => {
	test("contains the correct public key", () => {
		const m1: GqElement = generator.genMember();
		const m2: GqElement = generator.genMember();

		const validKeyElements: GqElement[] = [];
		validKeyElements.push(m1);
		validKeyElements.push(m2);
		const publicKey: ElGamalMultiRecipientPublicKey = new ElGamalMultiRecipientPublicKey(validKeyElements);

		expect(validKeyElements.every((keyElement, index) => keyElement.equals(publicKey.get(index)))).toBe(true);
	});

	describe('created with invalid parameters', () => {
		interface InvalidArgument {
			keyElements: GqElement[];
			exception: Error;
		}

		// Provides invalid parameters.
		function createInvalidArgumentsProvider(): InvalidArgument[] {

			initializeGenerator();

			const keyElementsFirstNull: GqElement[] = [];
			keyElementsFirstNull.push(null);
			keyElementsFirstNull.push(generator.genMember());

			const keyElementsSecondNull: GqElement[] = [];
			keyElementsSecondNull.push(generator.genMember());
			keyElementsSecondNull.push(null);

			const otherP: ImmutableBigInteger = ImmutableBigInteger.fromNumber(47);
			const otherQ: ImmutableBigInteger = ImmutableBigInteger.fromNumber(23);
			const otherG: ImmutableBigInteger = ImmutableBigInteger.fromNumber(2);
			const otherGroup: GqGroup = new GqGroup(otherP, otherQ, otherG);

			const keyElementsDifferentGroups: GqElement[] = [];
			keyElementsDifferentGroups.push(generator.genMember());
			const otherGenerator: GqGroupGenerator = new GqGroupGenerator(otherGroup);
			keyElementsDifferentGroups.push(otherGenerator.genMember());

			return [
				{keyElements: null, exception: new NullPointerError()},
				{keyElements: [], exception: new IllegalArgumentError("An ElGamal public key must not be empty.")},
				{keyElements: keyElementsFirstNull, exception: new IllegalArgumentError("Elements must not contain nulls")},
				{keyElements: keyElementsSecondNull, exception: new IllegalArgumentError("Elements must not contain nulls")},
				{keyElements: keyElementsDifferentGroups, exception: new IllegalArgumentError("All elements must belong to the same group.")}
			]
		}

		test.each(createInvalidArgumentsProvider())("throws $exception", ({keyElements, exception}) => {
			expect(() => new ElGamalMultiRecipientPublicKey(keyElements)).toThrow(exception);
		});
	});
});

describe("A multi-recipient public key", () => {
	describe("calling compress with", () => {
		test("any non positive length throws an IllegalArgumentError.", () => {
			const publicKey: ElGamalMultiRecipientPublicKey = generateRandomPublicKey(PUBLIC_KEY_SIZE);
			expect(() => publicKey.compress(-1)).toThrow(new IllegalArgumentError("The requested length for key compression must be strictly positive."));
			expect(() => publicKey.compress(0)).toThrow(new IllegalArgumentError("The requested length for key compression must be strictly positive."));
		});

		test("any length greater than the public key size throws an IllegalArgumentException.", () => {
			const publicKey: ElGamalMultiRecipientPublicKey = generateRandomPublicKey(PUBLIC_KEY_SIZE);
			expect(() => publicKey.compress(PUBLIC_KEY_SIZE + 1)).toThrow(new IllegalArgumentError("The requested length for key compression must be at most the public key size."));
		});

		test("a length of 1 on a public key of size 1 returns a compressed public key of size 1 with the same element as the unique public key element.", () => {
			const length = 1;
			const publicKey: ElGamalMultiRecipientPublicKey = generateRandomPublicKey(length);
			const compressedPublicKey: ElGamalMultiRecipientPublicKey = publicKey.compress(length);

			expect(length === compressedPublicKey.size).toBe(true);
			expect(publicKey.get(0).equals(compressedPublicKey.get(0))).toBe(true);
		});

		test("any valid length returns a compressed public key of size length.", () => {
			const length = randomService.nextInt(PUBLIC_KEY_SIZE) + 1;
			const publicKey: ElGamalMultiRecipientPublicKey = generateRandomPublicKey(PUBLIC_KEY_SIZE);
			const compressedPublicKey: ElGamalMultiRecipientPublicKey = publicKey.compress(length);

			expect(length === compressedPublicKey.size).toBe(true);
		});

		test("any valid length returns a compressed public key with the same first (length - 1) elements as the public key.", () => {
			const length = randomService.nextInt(PUBLIC_KEY_SIZE) + 1;
			const publicKey: ElGamalMultiRecipientPublicKey = generateRandomPublicKey(PUBLIC_KEY_SIZE);
			const compressedPublicKey: ElGamalMultiRecipientPublicKey = publicKey.compress(length);

			for (let i = 0; i < length - 1; i++) {
				expect(publicKey.get(i).equals(compressedPublicKey.get(i))).toBe(true);
			}

		});

		test("any valid length returns a compressed public key with a correct compressed last element.", () => {
			const length = randomService.nextInt(PUBLIC_KEY_SIZE) + 1;
			const publicKey: ElGamalMultiRecipientPublicKey = generateRandomPublicKey(PUBLIC_KEY_SIZE);
			const compressedPublicKey: ElGamalMultiRecipientPublicKey = publicKey.compress(length);

			const identity: GqElement = publicKey.group.identity;
			const reducer = (compressed: GqElement, currentValue: GqElement) => compressed.multiply(currentValue);

			const compressedKeyElement: GqElement = publicKey.stream()
				.slice(length - 1) // skip n elements
				.reduce(reducer, identity);

			expect(compressedKeyElement.equals(compressedPublicKey.get(length - 1))).toBe(true);
		});

	});
});

function generateRandomPublicKey(length: number): ElGamalMultiRecipientPublicKey {
	const keyElements: GqElement[] = [];
	for (let i = 0; i < length; i++) {
		keyElements.push(generator.genMember());
	}
	return new ElGamalMultiRecipientPublicKey(keyElements);
}
