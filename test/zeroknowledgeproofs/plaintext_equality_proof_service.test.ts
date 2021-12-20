import {RandomService} from "../../src/math/random_service";
import {PlaintextEqualityProofService} from "../../src/zeroknowledgeproofs/plaintext_equality_proof_service";
import {GroupVector} from "../../src/group_vector";
import {ZqElement} from "../../src/math/zq_element";
import {ZqGroup} from "../../src/math/zq_group";
import {GroupTestData} from "../tools/data/group_test_data";
import {ZqGroupGenerator} from "../tools/generators/zq_group_generator";
import {GqElement} from "../../src/math/gq_element";
import {GqGroupGenerator} from "../tools/gq_group_generator";
import {GqGroup} from "../../src/math/gq_group";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {ElGamalMultiRecipientCiphertext} from "../../src/elgamal/elgamal_multi_recipient_ciphertext";
import {ElGamalGenerator} from "../tools/generators/elgamal_generator";
import {TestHashService} from "../hashing/test_hash_service";
import {HashService} from "../../src/hashing/hash_service";
import {PlaintextEqualityProof} from "../../src/zeroknowledgeproofs/plaintext_equality_proof";
import {ImmutableBigInteger} from "../../src/immutable_big_integer";

const {computePhiPlaintextEquality} = PlaintextEqualityProofService;

const group = GroupTestData.getGroup();
const otherGroup = GroupTestData.getDifferentGqGroup(group);
const gqGroupGenerator = new GqGroupGenerator(group);
const otherGqGroupGenerator = new GqGroupGenerator(otherGroup);
const zqGroupGenerator = new ZqGroupGenerator(ZqGroup.sameOrderAs(group));
const otherZqGroupGenerator = new ZqGroupGenerator(ZqGroup.sameOrderAs(otherGroup));
const elGamalGenerator = new ElGamalGenerator(group);

const randomService = new RandomService();
const plaintextEqualityProofService = new PlaintextEqualityProofService(randomService, TestHashService.create(group.q));

describe("PlaintextEqualityProofService calling", () => {

	describe("computePhiPlaintextEquality with", () => {

		let preImage: GroupVector<ZqElement, ZqGroup>;
		let firstPublicKey: GqElement;
		let secondPublicKey: GqElement;

		beforeEach(() => {
			preImage = zqGroupGenerator.genRandomZqElementVector(2);
			firstPublicKey = gqGroupGenerator.genMember();
			secondPublicKey = gqGroupGenerator.genMember();
		});

		test("valid parameters does not throw", () => {
			const image: GroupVector<GqElement, GqGroup> = computePhiPlaintextEquality(preImage, firstPublicKey,
				secondPublicKey);

			expect(image.size).toBe(3);
		});

		test("null parameters throws NullPointerException", () => {
			expect(() => computePhiPlaintextEquality(null, firstPublicKey, secondPublicKey)).toThrow(NullPointerError);
			expect(() => computePhiPlaintextEquality(preImage, null, secondPublicKey)).toThrow(NullPointerError);
			expect(() => computePhiPlaintextEquality(preImage, firstPublicKey, null)).toThrow(NullPointerError);
		});

		test("wrong size preImage throws IllegalArgumentException", () => {
			const tooShortPreImage = zqGroupGenerator.genRandomZqElementVector(1);
			expect(() => computePhiPlaintextEquality(tooShortPreImage, firstPublicKey, secondPublicKey))
				.toThrow(new IllegalArgumentError("The preImage must be of size 2."));

			const tooLongPreImage = zqGroupGenerator.genRandomZqElementVector(3);
			expect(() => computePhiPlaintextEquality(tooLongPreImage, firstPublicKey, secondPublicKey))
				.toThrow(new IllegalArgumentError("The preImage must be of size 2."));
		});

		test("public keys having different groups throws IllegalArgumentException", () => {
			const otherGroupFirstPublicKey = otherGqGroupGenerator.genMember();
			expect(() => computePhiPlaintextEquality(preImage, otherGroupFirstPublicKey, secondPublicKey))
				.toThrow(new IllegalArgumentError("The two public keys must have the same group."));

			const otherGroupSecondPublicKey = otherGqGroupGenerator.genMember();
			expect(() => computePhiPlaintextEquality(preImage, firstPublicKey, otherGroupSecondPublicKey))
				.toThrow(new IllegalArgumentError("The two public keys must have the same group."));
		});

		test("preImage and keys having different groups throws IllegalArgumentException", () => {
			const otherGroupPreImage = otherZqGroupGenerator.genRandomZqElementVector(2);

			expect(() => computePhiPlaintextEquality(otherGroupPreImage, firstPublicKey, secondPublicKey))
				.toThrow(new IllegalArgumentError("The preImage and public keys must have the same group order."));
		});

		test("specific values gives expected image", () => {
			const gqGroup = new GqGroup(ImmutableBigInteger.fromString("11"), ImmutableBigInteger.fromString("5"),
				ImmutableBigInteger.fromString("3"));
			const zqGroup = new ZqGroup(ImmutableBigInteger.fromString("5"));
			const zero = ZqElement.create(ImmutableBigInteger.fromString("0"), zqGroup);
			const three = ZqElement.create(ImmutableBigInteger.fromString("3"), zqGroup);
			const one = GqElement.fromValue(ImmutableBigInteger.fromString("1"), gqGroup);
			const four = GqElement.fromValue(ImmutableBigInteger.fromString("4"), gqGroup);
			const five = GqElement.fromValue(ImmutableBigInteger.fromString("5"), gqGroup);
			const nine = GqElement.fromValue(ImmutableBigInteger.fromString("9"), gqGroup);

			const image: GroupVector<GqElement, GqGroup> = computePhiPlaintextEquality(GroupVector.of(zero, three), four, nine);
			const expectedImage: GroupVector<GqElement, GqGroup> = GroupVector.of(one, five, four);

			expect(expectedImage.equals(image)).toBe(true);
		});

	});

	describe("genPlaintextEquality with", () => {

		let firstCiphertext: ElGamalMultiRecipientCiphertext;
		let secondCiphertext: ElGamalMultiRecipientCiphertext;
		let firstPublicKey: GqElement;
		let secondPublicKey: GqElement;
		let randomness: GroupVector<ZqElement, ZqGroup>;
		let auxiliaryInformation: string[];

		beforeEach(() => {
			firstCiphertext = elGamalGenerator.genRandomCiphertext(1);
			secondCiphertext = elGamalGenerator.genRandomCiphertext(1);
			firstPublicKey = gqGroupGenerator.genMember();
			secondPublicKey = gqGroupGenerator.genMember();
			randomness = zqGroupGenerator.genRandomZqElementVector(2);
			auxiliaryInformation = ["asdfsdfglkm", "sdfsd0sdfksédf"];
		});

		test("valid parameters does not throw", () => {
			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(firstCiphertext, secondCiphertext, firstPublicKey, secondPublicKey,
				randomness, auxiliaryInformation)).not.toThrow();
			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(firstCiphertext, secondCiphertext, firstPublicKey, secondPublicKey,
				randomness, [])).not.toThrow();
		});

		test("null parameters throws NullPointerException", () => {
			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(null, secondCiphertext, firstPublicKey, secondPublicKey, randomness,
				auxiliaryInformation)).toThrow(NullPointerError);
			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(firstCiphertext, null, firstPublicKey, secondPublicKey, randomness,
				auxiliaryInformation)).toThrow(NullPointerError);
			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(firstCiphertext, secondCiphertext, null, secondPublicKey, randomness,
				auxiliaryInformation)).toThrow(NullPointerError);
			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(firstCiphertext, secondCiphertext, firstPublicKey, null, randomness,
				auxiliaryInformation)).toThrow(NullPointerError);
			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(firstCiphertext, secondCiphertext, firstPublicKey, secondPublicKey,
				null, auxiliaryInformation)).toThrow(NullPointerError);
			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(firstCiphertext, secondCiphertext, firstPublicKey, secondPublicKey,
				randomness, null)).toThrow(NullPointerError);
		});

		test("auxiliary information containing null throws IllegalArgumentException", () => {
			auxiliaryInformation[0] = null;

			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(firstCiphertext, secondCiphertext, firstPublicKey, secondPublicKey,
				randomness, auxiliaryInformation)).toThrow(new IllegalArgumentError("The auxiliary information must not contain null objects."));
		});

		test("wrong size ciphertexts throws IllegalArgumentException", () => {
			// Wrong first ciphertext.
			const wrongSizeFirstCiphertext = elGamalGenerator.genRandomCiphertext(2);

			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(wrongSizeFirstCiphertext, secondCiphertext, firstPublicKey,
				secondPublicKey, randomness, auxiliaryInformation))
				.toThrow(new IllegalArgumentError("The first ciphertext must have exactly one phi."));

			// Wrong second ciphertext.
			const wrongSizeSecondCiphertext = elGamalGenerator.genRandomCiphertext(2);

			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(firstCiphertext, wrongSizeSecondCiphertext, firstPublicKey,
				secondPublicKey, randomness, auxiliaryInformation))
				.toThrow(new IllegalArgumentError("The second ciphertext must have exactly one phi."));
		});

		test("wrong size randomness throws IllegalArgumentException", () => {
			const shortRandomness = zqGroupGenerator.genRandomZqElementVector(1);
			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(firstCiphertext, secondCiphertext, firstPublicKey, secondPublicKey,
				shortRandomness, auxiliaryInformation)).toThrow(new IllegalArgumentError("The randomness vector must have exactly two elements."));

			const longRandomness = zqGroupGenerator.genRandomZqElementVector(3);
			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(firstCiphertext, secondCiphertext, firstPublicKey, secondPublicKey,
				longRandomness, auxiliaryInformation)).toThrow(new IllegalArgumentError("The randomness vector must have exactly two elements."));
		});

		describe("not all inputs from same GqGroup throws IllegalArgumentException", () => {
			interface Argument {
				firstC: ElGamalMultiRecipientCiphertext;
				secondC: ElGamalMultiRecipientCiphertext;
				firstP: GqElement;
				secondP: GqElement;
			}

			function differentGroupInputsProvider(): Argument[] {
				firstCiphertext = elGamalGenerator.genRandomCiphertext(1);
				secondCiphertext = elGamalGenerator.genRandomCiphertext(1);
				firstPublicKey = gqGroupGenerator.genMember();
				secondPublicKey = gqGroupGenerator.genMember();

				const otherElGamalGenerator = new ElGamalGenerator(otherGroup);

				const otherFirstCiphertext = otherElGamalGenerator.genRandomCiphertext(1);
				const otherSecondCiphertext = otherElGamalGenerator.genRandomCiphertext(1);
				const otherFirstPublicKey = otherGqGroupGenerator.genMember();
				const otherSecondPublicKey = otherGqGroupGenerator.genMember();

				return [
					{firstC: otherFirstCiphertext, secondC: secondCiphertext, firstP: firstPublicKey, secondP: secondPublicKey},
					{firstC: firstCiphertext, secondC: otherSecondCiphertext, firstP: firstPublicKey, secondP: secondPublicKey},
					{firstC: firstCiphertext, secondC: secondCiphertext, firstP: otherFirstPublicKey, secondP: secondPublicKey},
					{firstC: firstCiphertext, secondC: secondCiphertext, firstP: firstPublicKey, secondP: otherSecondPublicKey}
				];
			}

			test.each(differentGroupInputsProvider())("throws $exception", ({firstC, secondC, firstP, secondP}) => {
				expect(
					() => plaintextEqualityProofService.genPlaintextEqualityProof(firstC, secondC, firstP, secondP, randomness, auxiliaryInformation))
					.toThrow(new IllegalArgumentError("The ciphertexts and public keys must all belong to the same group."));
			});

		});

		test("randomness with group of different order throws IllegalArgumentException", () => {
			const otherRandomness = otherZqGroupGenerator.genRandomZqElementVector(2);

			expect(() => plaintextEqualityProofService.genPlaintextEqualityProof(firstCiphertext, secondCiphertext, firstPublicKey, secondPublicKey,
				otherRandomness, auxiliaryInformation))
				.toThrow(new IllegalArgumentError("The randomness and ciphertexts and public keys must have the same group order."));
		});

		test("specific values gives expected proof", () => {
			const p = ImmutableBigInteger.fromString("11");
			const q = ImmutableBigInteger.fromString("5");
			const g = ImmutableBigInteger.fromString("3");
			const gqGroup = new GqGroup(p, q, g);
			const zqGroup = ZqGroup.sameOrderAs(gqGroup);

			const zqZero = ZqElement.create(0, zqGroup);
			const zqTwo = ZqElement.create(2, zqGroup);
			const zqThree = ZqElement.create(3, zqGroup);

			const gqOne = GqElement.fromValue(ImmutableBigInteger.fromString("1"), gqGroup);
			const gqThree = GqElement.fromValue(ImmutableBigInteger.fromString("3"), gqGroup);
			const gqFive = GqElement.fromValue(ImmutableBigInteger.fromString("5"), gqGroup);

			// Inputs.
			const firstCiphertext = ElGamalMultiRecipientCiphertext.create(gqThree, [gqOne]);
			const secondCiphertext = ElGamalMultiRecipientCiphertext.create(gqThree, [gqFive]);
			const firstPublicKey = GqElement.fromValue(ImmutableBigInteger.fromString("4"), gqGroup);
			const secondPublicKey = GqElement.fromValue(ImmutableBigInteger.fromString("9"), gqGroup);
			const randomness: GroupVector<ZqElement, ZqGroup> = GroupVector.of(zqTwo, zqTwo);
			const i_aux = ["aux", "info"];

			// Service creation.
			jest.mock('../../src/math/random_service');
			const mockRandomService = new RandomService();
			jest.spyOn(mockRandomService, 'genRandomVector').mockImplementation(() => GroupVector.of(zqZero, zqTwo));

			const testHashService: HashService = TestHashService.create(gqGroup.q);

			const plaintextEqualityProofService = new PlaintextEqualityProofService(mockRandomService, testHashService);

			// Expected proof.
			const e = ZqElement.create(4, zqGroup);
			const z: GroupVector<ZqElement, ZqGroup> = GroupVector.of(zqThree, zqZero);
			const expectedProof = new PlaintextEqualityProof(e, z);

			const plaintextEqualityProof = plaintextEqualityProofService
				.genPlaintextEqualityProof(firstCiphertext, secondCiphertext, firstPublicKey, secondPublicKey, randomness, i_aux);
			expect(expectedProof.equals(plaintextEqualityProof)).toBe(true);
		});

	});

});