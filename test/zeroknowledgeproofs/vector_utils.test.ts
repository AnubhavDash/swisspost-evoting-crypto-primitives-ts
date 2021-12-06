import {vectorAddition, vectorScalarMultiplication} from "../../src/zeroknowledgeproofs/vector_utils";
import {ZqGroup} from "../../src/math/zq_group";
import {GroupVector} from "../../src/group_vector";
import {ZqElement} from "../../src/math/zq_element";
import {GroupTestData} from "../tools/data/group_test_data";
import {ZqGroupGenerator} from "../tools/generators/zq_group_generator";
import {RandomService} from "../../src/math/random_service";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {ImmutableBigInteger} from "../../src/immutable_big_integer";

const group = GroupTestData.getGroup();
const otherGroup = GroupTestData.getDifferentGqGroup(group);
const zqGroupGenerator = new ZqGroupGenerator(ZqGroup.sameOrderAs(group));
const otherZqGroupGenerator = new ZqGroupGenerator(ZqGroup.sameOrderAs(otherGroup));

const MAX_LENGTH = 10;
const randomService = new RandomService();

describe("vector addition with", () => {

	let vectorSize: number;
	let firstVector: GroupVector<ZqElement, ZqGroup>;
	let secondVector: GroupVector<ZqElement, ZqGroup>;

	beforeEach(() => {
		vectorSize = randomService.nextInt(MAX_LENGTH) + 1;
		firstVector = zqGroupGenerator.genRandomZqElementVector(vectorSize);
		secondVector = zqGroupGenerator.genRandomZqElementVector(vectorSize);
	});

	test("valid parameters gives valid vector", () => {
		const sum: GroupVector<ZqElement, ZqGroup> = vectorAddition(firstVector, secondVector);

		expect(sum.size).toEqual(vectorSize);
		expect(firstVector.group.equals(sum.group)).toBe(true);
	});

	test("any null parameter throws NullPointerException", () => {
		expect(() => vectorAddition(null, secondVector)).toThrow(NullPointerError);
		expect(() => vectorAddition(firstVector, null)).toThrow(NullPointerError);
	});

	test("vectors of different sizes throws IllegalArgumentException", () => {
		const tooLongVector = zqGroupGenerator.genRandomZqElementVector(vectorSize + 1);

		expect(() => vectorAddition(tooLongVector, secondVector))
			.toThrow(new IllegalArgumentError("The vectors to be added must have the same size."));
	});

	test("vectors of different groups throws IllegalArgumentException", () => {
		const diffGroupVector = otherZqGroupGenerator.genRandomZqElementVector(vectorSize);

		expect(() => vectorAddition(diffGroupVector, secondVector)).toThrow(new IllegalArgumentError("Both vectors must have the same group."));
	});

	describe("specific values gives expected vector addition", () => {
		interface Argument {
			first: GroupVector<ZqElement, ZqGroup>;
			second: GroupVector<ZqElement, ZqGroup>;
			expected: GroupVector<ZqElement, ZqGroup>;
		}

		function additionArgumentsProvider(): Argument[] {
			const q = ImmutableBigInteger.fromString("5");
			const zqGroup = new ZqGroup(q);

			const firstVector = GroupVector.of<ZqElement, ZqGroup>(ZqElement.create(1, zqGroup), ZqElement.create(4, zqGroup));
			const secondVector = GroupVector.of<ZqElement, ZqGroup>(ZqElement.create(3, zqGroup), ZqElement.create(2, zqGroup));
			const zeroVector = GroupVector.of<ZqElement, ZqGroup>(ZqElement.create(0, zqGroup), ZqElement.create(0, zqGroup));
			const firstVectorNegated = GroupVector.from<ZqElement, ZqGroup>(firstVector.elements.map(_ => (_.negate())));

			const expected = GroupVector.of<ZqElement, ZqGroup>(ZqElement.create(4, zqGroup), ZqElement.create(1, zqGroup));

			return [
				{first: firstVector, second: secondVector, expected: expected},
				{first: firstVector, second: zeroVector, expected: firstVector},
				{first: firstVector, second: firstVectorNegated, expected: zeroVector}
			];
		}

		test.each(additionArgumentsProvider())("addition", ({first, second, expected}) => {
			const addition = vectorAddition(first, second);

			expect(addition.equals(expected)).toBe(true);
		});
	});

});

describe("vector scalar multiplication with", () => {

	let vectorSize: number;
	let scalar: ZqElement;
	let vector: GroupVector<ZqElement, ZqGroup>;

	beforeEach(() => {
		vectorSize = randomService.nextInt(MAX_LENGTH) + 1;
		scalar = zqGroupGenerator.genRandomZqElementMember();
		vector = zqGroupGenerator.genRandomZqElementVector(vectorSize);
	});

	test("valid params gives valid multiplication", () => {
		const product: GroupVector<ZqElement, ZqGroup> = vectorScalarMultiplication(scalar, vector);

		expect(product.size).toBe(vectorSize);
		expect(vector.group.equals(product.group)).toBe(true);
	});

	test("any null parameter throws NullPointerException", () => {
		expect(() => vectorScalarMultiplication(null, vector)).toThrow(NullPointerError);
		expect(() => vectorScalarMultiplication(scalar, null)).toThrow(NullPointerError);
	});

	test("scalar of different group throws IllegalArgumentException", () => {
		const differentGroupScalar = otherZqGroupGenerator.genRandomZqElementMember();

		expect(() => vectorScalarMultiplication(differentGroupScalar, vector))
			.toThrow(new IllegalArgumentError("The scalar must be of the same group than the vector."));
	});

	describe("specific values gives expected vector scalar multiplication", () => {
		interface Argument {
			scalar: ZqElement;
			vector: GroupVector<ZqElement, ZqGroup>;
			expected: GroupVector<ZqElement, ZqGroup>;
		}

		function multiplicationArgumentsProvider(): Argument[] {
			const q = ImmutableBigInteger.fromString("5");
			const zqGroup = new ZqGroup(q);

			const scalar = ZqElement.create(3, zqGroup);
			const zeroScalar = ZqElement.create(0, zqGroup);
			const oneScalar = ZqElement.create(1, zqGroup);
			const vector = GroupVector.of<ZqElement, ZqGroup>(ZqElement.create(1, zqGroup), ZqElement.create(2, zqGroup));
			const zeroVector = GroupVector.of<ZqElement, ZqGroup>(ZqElement.create(0, zqGroup), ZqElement.create(0, zqGroup));

			const expected = GroupVector.of<ZqElement, ZqGroup>(ZqElement.create(3, zqGroup), ZqElement.create(1, zqGroup));

			return [
				{scalar: scalar, vector: vector, expected: expected},
				{scalar: zeroScalar, vector: vector, expected: zeroVector},
				{scalar: oneScalar, vector: vector, expected: vector},
			];
		}

		test.each(multiplicationArgumentsProvider())("vector scalar multiplication", ({scalar, vector, expected}) => {
			expect(expected.equals(vectorScalarMultiplication(scalar, vector))).toBe(true);
		});
	});

});