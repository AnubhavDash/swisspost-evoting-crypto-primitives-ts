import {GroupVector} from "../../src/group_vector";
import {ZqElement} from "../../src/math/zq_element";
import {GqGroup} from "../../src/math/gq_group";
import {GqElement} from "../../src/math/gq_element";
import {RandomService} from "../../src/math/random_service";
import {GroupTestData} from "../tools/data/group_test_data";
import {GqGroupGenerator} from "../tools/gq_group_generator";
import {ZqGroupGenerator} from "../tools/generators/zq_group_generator";
import {ZqGroup} from "../../src/math/zq_group";
import {ExponentiationProofService} from "../../src/zeroknowledgeproofs/exponentiation_proof_service";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {TestHashService} from "../hashing/test_hash_service";
import {HashService} from "../../src/hashing/hash_service";
import {ImmutableBigInteger} from "../../src/immutable_big_integer";
import {ExponentiationProof} from "../../src/zeroknowledgeproofs/exponentiation_proof";

const {computePhiExponentiation} = ExponentiationProofService;

const group = GroupTestData.getGroup();
const otherGroup = GroupTestData.getDifferentGqGroup(group);
const gqGroupGenerator = new GqGroupGenerator(group);
const otherGqGroupGenerator = new GqGroupGenerator(otherGroup);
const zqGroupGenerator = new ZqGroupGenerator(ZqGroup.sameOrderAs(group));
const otherZqGroupGenerator = new ZqGroupGenerator(ZqGroup.sameOrderAs(otherGroup));

const randomService = new RandomService();
const hashService = TestHashService.create(group.q);
const exponentiationProofService = new ExponentiationProofService(randomService, hashService);
const MAX_NUMBER_EXPONENTIATIONS = 10;

describe("ExponentiationProofService calling", () => {

	test("constructor with any null parameters throws NullPointerError", () => {
		expect(() => new ExponentiationProofService(null, hashService)).toThrow(NullPointerError);
		expect(() => new ExponentiationProofService(randomService, null)).toThrow(NullPointerError);
	});

	describe("computePhiExponentiation with", () => {

		let preimage: ZqElement;
		let bases: GroupVector<GqElement, GqGroup>;

		beforeEach(() => {
			const n: number = randomService.nextInt(10) + 1;
			preimage = zqGroupGenerator.genRandomZqElementMember();
			bases = gqGroupGenerator.genRandomGqElementVector(n);
		});

		test("valid parameters does not throw", () => {
			for (let i = 0; i < 10; i++) {
				expect(bases.size).toEqual(computePhiExponentiation(preimage, bases).size);
			}
		});

		test("null parameters throws NullPointerError", () => {
			expect(() => computePhiExponentiation(null, bases)).toThrow(NullPointerError);
			expect(() => computePhiExponentiation(preimage, null)).toThrow(NullPointerError);
		});

		test("empty bases throws IllegalArgumentError", () => {
			const emptyBases: GroupVector<GqElement, GqGroup> = GroupVector.of();
			expect(() => computePhiExponentiation(preimage, emptyBases))
				.toThrow(new IllegalArgumentError("The vector of bases must contain at least 1 element."));
		});

		test("different group order throws IllegalArgumentError", () => {
			const otherpreimage = otherZqGroupGenerator.genRandomZqElementMember();
			expect(() => ExponentiationProofService.computePhiExponentiation(otherpreimage, bases))
				.toThrow(new IllegalArgumentError("The preimage and the bases must have the same group order."));
		});

	});

	describe("genExponentiationProof", () => {

		const auxiliaryInformation = ["aux", "1"];
		let n: number;
		let bases: GroupVector<GqElement, GqGroup>;
		let exponent: ZqElement;
		let exponentiations: GroupVector<GqElement, GqGroup>;

		beforeEach(() => {
			n = randomService.nextInt(MAX_NUMBER_EXPONENTIATIONS) + 1;
			bases = gqGroupGenerator.genRandomGqElementVector(n);
			exponent = zqGroupGenerator.genRandomZqElementMember();
			exponentiations = ExponentiationProofService.computePhiExponentiation(exponent, bases);
		});

		test("with any null parameters throws NullPointerError", () => {
			expect(() => exponentiationProofService.genExponentiationProof(null, exponent, exponentiations, auxiliaryInformation))
				.toThrow(NullPointerError);
			expect(() => exponentiationProofService.genExponentiationProof(bases, null, exponentiations, auxiliaryInformation))
				.toThrow(NullPointerError);
			expect(() => exponentiationProofService.genExponentiationProof(bases, exponent, null, auxiliaryInformation)).toThrow(NullPointerError);
			expect(() => exponentiationProofService.genExponentiationProof(bases, exponent, exponentiations, null)).toThrow(NullPointerError);
		});

		test("valid parameters does not throw", () => {
			expect(() => exponentiationProofService.genExponentiationProof(bases, exponent, exponentiations, auxiliaryInformation)).not.toThrow();
			expect(() => exponentiationProofService.genExponentiationProof(bases, exponent, exponentiations, [])).not.toThrow();
		});

		test("incorrect hash length throws IllegalArgumentError", () => {
			const badService = new ExponentiationProofService(randomService, new HashService());
			expect(() => badService.genExponentiationProof(bases, exponent, exponentiations, auxiliaryInformation))
				.toThrow(new IllegalArgumentError("The hash service's bit length must be smaller than the bit length of q."));
		});

		test("aux information containing null throws IllegalArgumentError", () => {
			const auxiliaryInformationWithNull = ["test", null];
			expect(() => exponentiationProofService.genExponentiationProof(bases, exponent, exponentiations, auxiliaryInformationWithNull))
				.toThrow(new IllegalArgumentError("The auxiliary information must not contain null objects."));
		});

		test("empty bases throws IllegalArgumentError", () => {
			const emptyBases = GroupVector.of<GqElement, GqGroup>();
			expect(() => exponentiationProofService.genExponentiationProof(emptyBases, exponent, exponentiations, auxiliaryInformation))
				.toThrow(new IllegalArgumentError("The bases must contain at least 1 element."));
		});

		test("bases and exponent different size throws IllegalArgumentError", () => {
			bases = GroupVector.from([...bases.elements, gqGroupGenerator.genMember()]);
			expect(() => exponentiationProofService.genExponentiationProof(bases, exponent, exponentiations, auxiliaryInformation))
				.toThrow(new IllegalArgumentError("Bases and exponentiations must have the same size."));
		});

		test("bases and exponentiations not same group throws IllegalArgumentError", () => {
			exponentiations = otherGqGroupGenerator.genRandomGqElementVector(n);
			expect(() => exponentiationProofService.genExponentiationProof(bases, exponent, exponentiations, auxiliaryInformation))
				.toThrow(new IllegalArgumentError("Bases and exponentiations must have the same group."));
		});

		test("exponent and exponentiations not same group order throws IllegalArgumentError", () => {
			exponent = otherZqGroupGenerator.genRandomZqElementMember();
			expect(() => exponentiationProofService.genExponentiationProof(bases, exponent, exponentiations, auxiliaryInformation))
				.toThrow(new IllegalArgumentError("The exponent and the exponentiations must have the same group order."));
		});

		test("exponentiations not corresponding to bases and exponent phi exponentiation throws", () => {
			const otherExponent = exponent.add(ZqElement.create(ImmutableBigInteger.ONE, ZqGroup.sameOrderAs(group)));
			exponentiations = computePhiExponentiation(otherExponent, bases);
			expect(() => exponentiationProofService.genExponentiationProof(bases, exponent, exponentiations, auxiliaryInformation))
				.toThrow(new IllegalArgumentError("The exponentiations must correspond to the exponent's and bases' phi exponentiation."));
		});

		test("specific values gives expected result", () => {
			const testValues = new TestValues();
			// Input.
			const bases: GroupVector<GqElement, GqGroup> = testValues.bases;
			const exponent: ZqElement = testValues.exponent;
			const exponentiations: GroupVector<GqElement, GqGroup> = testValues.exponentiations;
			const auxiliaryInformation: string[] = testValues.auxiliaryInformation;

			const proofService: ExponentiationProofService = testValues.createExponentiationProofService();
			const expected: ExponentiationProof = testValues.createExponentiationProof();

			expect(expected.equals(proofService.genExponentiationProof(bases, exponent, exponentiations, auxiliaryInformation))).toBe(true);
		});

	});
});

class TestValues {

	private readonly p = ImmutableBigInteger.fromNumber(11);
	private readonly q = ImmutableBigInteger.fromNumber(5);
	private readonly g = ImmutableBigInteger.fromNumber(3);
	private readonly gqGroup = new GqGroup(this.p, this.q, this.g);
	private readonly zqGroup = new ZqGroup(this.q);

	private readonly gThree = GqElement.fromValue(ImmutableBigInteger.fromNumber(3), this.gqGroup);
	private readonly gFour = GqElement.fromValue(ImmutableBigInteger.fromNumber(4), this.gqGroup);
	private readonly gFive = GqElement.fromValue(ImmutableBigInteger.fromNumber(5), this.gqGroup);
	private readonly gNine = GqElement.fromValue(ImmutableBigInteger.fromNumber(9), this.gqGroup);

	private readonly zTwo = ZqElement.create(ImmutableBigInteger.fromNumber(2), this.zqGroup);
	private readonly zThree = ZqElement.create(ImmutableBigInteger.fromNumber(3), this.zqGroup);

	// Input arguments:
	// bases = (4, 3)
	// exponent = 3
	// exponentiations = (9, 5)
	// auxiliaryInformation = ("specific", "test", "values")
	private readonly basesInternal = GroupVector.of<GqElement, GqGroup>(this.gFour, this.gThree);
	private readonly exponentInternal = this.zThree;
	private readonly exponentiationsInternal = GroupVector.of<GqElement, GqGroup>(this.gNine, this.gFive);
	private readonly auxiliaryInformationInternal = ["specific", "test", "values"];

	// Output:
	// e = 2
	// z = 3
	private readonly e = this.zTwo;
	private readonly z = this.zThree;

	get bases(): GroupVector<GqElement, GqGroup> {
		return this.basesInternal;
	}

	get exponent(): ZqElement {
		return this.exponentInternal;
	}

	get exponentiations(): GroupVector<GqElement, GqGroup> {
		return this.exponentiationsInternal;
	}

	get auxiliaryInformation(): string[] {
		return this.auxiliaryInformationInternal;
	}

	createExponentiationProofService(): ExponentiationProofService {
		const randomService: RandomService = this.getSpecificRandomService();
		const hashService: HashService = TestHashService.create(this.q);
		return new ExponentiationProofService(randomService, hashService);
	}

	createExponentiationProof(): ExponentiationProof {
		return new ExponentiationProof(this.e, this.z);
	}

	private getSpecificRandomService(): RandomService {

		return new class extends RandomService {

			private randomValues = [ImmutableBigInteger.fromNumber(2)];

			// @ts-ignore
			genRandomInteger(upperBound: ImmutableBigInteger): ImmutableBigInteger {
				return this.randomValues[0];
			}
		};
	}
}