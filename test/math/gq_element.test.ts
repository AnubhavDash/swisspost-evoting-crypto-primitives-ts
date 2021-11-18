import {BigInteger} from "jsbn";
import {GqGroup} from "../../src/math/gq_group";
import {GqGroupGenerator} from "../tools/gq_group_generator";
import {GqElement} from "../../src/math/gq_element";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {ZqGroup} from "../../src/math/zq_group";
import {ZqElement} from "../../src/math/zq_element";


let g: BigInteger;
let group: GqGroup;
let groupGenerator: GqGroupGenerator;

beforeAll(() => {
	const p: BigInteger = new BigInteger("23");
	const q: BigInteger = new BigInteger("11");
	g = new BigInteger("2");

	group = new GqGroup(p, q, g);
	groupGenerator = new GqGroupGenerator(group);
});


describe('Object creation validations', () => {
	test("Given a value when a group element is created with that value then has that value", () => {
		const value: BigInteger = new BigInteger("2");
		const element: GqElement = GqElement.create(value, group);
		expect(value.equals(element.value)).toBe(true);
	});

	test("When create an element with value zero then error", () => {
		const value: BigInteger = BigInteger.ZERO;
		expect(() => GqElement.create(value, group)).toThrow(IllegalArgumentError);
	});

	test("When create an element with negative value then error", () => {
		const value: BigInteger = new BigInteger("-1");
		expect(() => GqElement.create(value, group)).toThrow(IllegalArgumentError);
	});

	test("When create an element with value greater than p then error", () => {
		const value: BigInteger = new BigInteger("24");
		expect(() => GqElement.create(value, group)).toThrow(IllegalArgumentError);
	});

	test("When create an element with null value then error", () => {
		expect(() => GqElement.create(null, group)).toThrow(NullPointerError);
	});

	test("When create an element with null group then error", () => {
		const value: BigInteger = BigInteger.ONE;
		expect(() => GqElement.create(value, null)).toThrow(NullPointerError);
	});

	test("When create an element not member of the group then error", () => {
		const nonMemberValue: BigInteger = groupGenerator.genNonMemberValue();
		expect(() => GqElement.create(nonMemberValue, group)).toThrow(IllegalArgumentError);
	});

	test("When create an element member of the group no error", () => {
		const memberValue: BigInteger = groupGenerator.genMemberValue();
		const groupMember: GqElement = GqElement.create(memberValue, group);
		expect(group.isGroupMember(groupMember.value)).toBe(true);
	});
});


describe('Inversion method validations', () => {
	test("Given an element when inverted then succeeds", () => {
		const value: BigInteger = new BigInteger("16");
		const expectedInverseValue: BigInteger = new BigInteger("13");
		invertAndAssert(value, expectedInverseValue);
	});

	test("Given an element with value one when inverted then result is one", () => {
		const value: BigInteger = BigInteger.ONE;
		const expectedInverseValue: BigInteger = BigInteger.ONE;
		invertAndAssert(value, expectedInverseValue);
	});
});


describe('Multiplication method validations', () => {
	test("Given null element when multiply then exception", () => {
		const value1: BigInteger = new BigInteger("3");
		const element1: GqElement = GqElement.create(value1, group);
		expect(() => element1.multiply(null)).toThrow(NullPointerError);
	});

	test("Given two elements from different groups when multiply then exception", () => {
		const value1: BigInteger = new BigInteger("3");
		const value2: BigInteger = new BigInteger("2");

		const element1: GqElement = GqElement.create(value1, group);
		const element2: GqElement = GqElement.create(value2, new GqGroup(new BigInteger("7"), new BigInteger("3"), g));

		expect(() => element1.multiply(element2)).toThrow(IllegalArgumentError);
	});

	test("Given two elements when multiplied then succeeds", () => {
		const value1: BigInteger = new BigInteger("3");
		const value2: BigInteger = new BigInteger("4");
		const expectedResult: BigInteger = new BigInteger("12");

		multiplyAndAssert(value1, value2, expectedResult);
	});

	test("Given an element with value one when multiplied with a second element then the result is second element", () => {
		const value1: BigInteger = new BigInteger("2");
		const value2: BigInteger = BigInteger.ONE;
		const expectedResult: BigInteger = new BigInteger("2");

		multiplyAndAssert(value1, value2, expectedResult);
	});

	test("Given two element when multiplied then the result is smaller than p", () => {
		const value1: BigInteger = new BigInteger("12");
		const value2: BigInteger = new BigInteger("13");
		const expectedResult: BigInteger = new BigInteger("18");

		multiplyAndAssert(value1, value2, expectedResult);
	});

});


describe('Exponentiation method validations', () => {
	test("Given element and null exponent when exponentiate then exception", () => {
		const value1: BigInteger = new BigInteger("3");
		const element: GqElement = GqElement.create(value1, group);

		expect(() => element.exponentiate(null)).toThrow(NullPointerError);
	});

	test("Given element and exponent from different groups when exponentiate then exception", () => {
		const value1: BigInteger = new BigInteger("3");
		const element: GqElement = GqElement.create(value1, group);

		const exponentGroup: ZqGroup = new ZqGroup(new BigInteger("3"));
		const exponentValue: BigInteger = new BigInteger("2");
		const exponent: ZqElement = ZqElement.create(exponentValue, exponentGroup);

		expect(() => element.exponentiate(exponent)).toThrow(IllegalArgumentError);
	});

	test("Given an exponent with value zero when exponentiate with it then result is one", () => {
		const value: BigInteger = new BigInteger("16");
		const exponentValue: BigInteger = BigInteger.ZERO;
		const expectedResult: BigInteger = BigInteger.ONE;

		exponentiateAndAssert(value, exponentValue, expectedResult);
	});

	test("Given element and exponent when exponentiate then succeeds", () => {
		const value: BigInteger = new BigInteger("2");
		const exponentValue: BigInteger = new BigInteger("4");
		const expectedResult: BigInteger = new BigInteger("16");

		exponentiateAndAssert(value, exponentValue, expectedResult);
	});

	test("Given element and exponent when exponentiation then result greater than q", () => {
		const value: BigInteger = new BigInteger("13");
		const exponentValue: BigInteger = new BigInteger("5");
		const expectedResult: BigInteger = new BigInteger("4");

		exponentiateAndAssert(value, exponentValue, expectedResult);
	});

	test("Test exponentiate with a null element", () => {
		const element: GqElement = GqElement.create(BigInteger.ONE, group);

		expect(() => element.exponentiate(null)).toThrow(NullPointerError);
	});

	test("Test invert one equals one", () => {
		const one: GqElement = group.identity;
		const inverse = one.invert();
		expect(one.equals(inverse)).toBe(true);
	});

	test("Test invert", () => {
		for (let i = 1; i < group.q.intValue(); i++) {
			const exponent: ZqElement = ZqElement.create(i, ZqGroup.sameOrderAs(group));
			const element: GqElement = group.generator.exponentiate(exponent);
			expect(group.identity.equals(element.multiply(element.invert()))).toBe(true);
		}
	});

});


test("Equals method validations", () => {
	const element1_value1_q11: GqElement = GqElement.create(BigInteger.ONE, group);
	const element2_value1_q11: GqElement = GqElement.create(BigInteger.ONE, group);

	const element3_value2_q11: GqElement = GqElement.create(new BigInteger("2"), group);

	const otherGroup_g2_q3: GqGroup = new GqGroup(new BigInteger("7"), new BigInteger("3"), new BigInteger("2"));
	const element4_value1_q3: GqElement = GqElement.create(BigInteger.ONE, otherGroup_g2_q3);

	expect(element1_value1_q11.equals(element2_value1_q11)).toBe(true);
	expect(!element1_value1_q11.equals(element3_value2_q11)).toBe(true);
	expect(!element1_value1_q11.equals(element4_value1_q3)).toBe(true);
	expect(!element3_value2_q11.equals(element4_value1_q3)).toBe(true);
});


/**
 * Multiplies two group elements with the values <code>value1</code> and <code>value2</code>. Then asserts that the result has the value
 * <code>expectedResult</code>.
 *
 * @param value1         First element to multiply.
 * @param value2         Second element to multiply.
 * @param expectedResult The expected result of the <code>value1 * value2</code>.
 */
function multiplyAndAssert(value1: BigInteger, value2: BigInteger, expectedResult: BigInteger) {
	const element1: GqElement = GqElement.create(value1, group);
	const element2: GqElement = GqElement.create(value2, group);
	const result: GqElement = element1.multiply(element2);
	expect(expectedResult.equals(result.value)).toBe(true);
}

/**
 * Inverts the element with the value <code>elementValue</code>, and checks whether the result is the <code>expectedInverseValue</code>.
 *
 * @param elementValue         The value of the element to invert.
 * @param expectedInverseValue The expected result of the invert operation of the element with value <code>elementValue</code>.
 */
function invertAndAssert(elementValue: BigInteger, expectedInverseValue: BigInteger) {
	const element: GqElement = GqElement.create(elementValue, group);
	const inverse: GqElement = element.invert();
	expect(expectedInverseValue.equals(inverse.value)).toBe(true);
}

/**
 * Exponentiates an element by an exponent and asserts the expected result.
 *
 * @param elementValue   The group element value to set.
 * @param exponentValue  The exponent value to set.
 * @param expectedResult The expected result of the exponentiation.
 */
function exponentiateAndAssert(elementValue: BigInteger, exponentValue: BigInteger, expectedResult: BigInteger) {
	const element: GqElement = GqElement.create(elementValue, group);
	const exponent: ZqElement = ZqElement.create(exponentValue, ZqGroup.sameOrderAs(group));
	const result: GqElement = element.exponentiate(exponent);
	expect(expectedResult.equals(result.value)).toBe(true);
}