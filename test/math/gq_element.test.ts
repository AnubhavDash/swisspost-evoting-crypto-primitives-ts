import {GqGroup} from "../../src/math/gq_group";
import {GqGroupGenerator} from "../tools/gq_group_generator";
import {GqElement} from "../../src/math/gq_element";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {ZqGroup} from "../../src/math/zq_group";
import {ZqElement} from "../../src/math/zq_element";
import {HashService} from "../../src/hashing/hash_service";
import {BigIntegerOperations} from "../../src/math/big_integer_operations";
import {ImmutableBigInteger} from "../../src/immutable_big_integer";


let g: ImmutableBigInteger;
let group: GqGroup;
let groupGenerator: GqGroupGenerator;

beforeAll(() => {
	const p: ImmutableBigInteger = ImmutableBigInteger.fromNumber(23);
	const q: ImmutableBigInteger = ImmutableBigInteger.fromNumber(11);
	g = ImmutableBigInteger.fromNumber(2);

	group = new GqGroup(p, q, g);
	groupGenerator = new GqGroupGenerator(group);
});


describe('Object creation validations', () => {
	test("Given a value when a group element is created with that value then has that value", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.fromNumber(2);
		const element: GqElement = GqElement.create(value, group);
		expect(value.equals(element.value)).toBe(true);
	});

	test("When create an element with value zero then error", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.ZERO;
		expect(() => GqElement.create(value, group)).toThrow(IllegalArgumentError);
	});

	test("When create an element with negative value then error", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.fromNumber(-1);
		expect(() => GqElement.create(value, group)).toThrow(IllegalArgumentError);
	});

	test("When create an element with value greater than p then error", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.fromNumber(24);
		expect(() => GqElement.create(value, group)).toThrow(IllegalArgumentError);
	});

	test("When create an element with null value then error", () => {
		expect(() => GqElement.create(null, group)).toThrow(NullPointerError);
	});

	test("When create an element with null group then error", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.ONE;
		expect(() => GqElement.create(value, null)).toThrow(NullPointerError);
	});

	test("When create an element not member of the group then error", () => {
		const nonMemberValue: ImmutableBigInteger = groupGenerator.genNonMemberValue();
		expect(() => GqElement.create(nonMemberValue, group)).toThrow(IllegalArgumentError);
	});

	test("When create an element member of the group no error", () => {
		const memberValue: ImmutableBigInteger = groupGenerator.genMemberValue();
		const groupMember: GqElement = GqElement.create(memberValue, group);
		expect(group.isGroupMember(groupMember.value)).toBe(true);
	});
});


describe('Inversion method validations', () => {
	test("Given an element when inverted then succeeds", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.fromNumber(16);
		const expectedInverseValue: ImmutableBigInteger = ImmutableBigInteger.fromNumber(13);
		invertAndAssert(value, expectedInverseValue);
	});

	test("Given an element with value one when inverted then result is one", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.ONE;
		const expectedInverseValue: ImmutableBigInteger = ImmutableBigInteger.ONE;
		invertAndAssert(value, expectedInverseValue);
	});
});


describe('Multiplication method validations', () => {
	test("Given null element when multiply then exception", () => {
		const value1: ImmutableBigInteger = ImmutableBigInteger.fromNumber(3);
		const element1: GqElement = GqElement.create(value1, group);
		expect(() => element1.multiply(null)).toThrow(NullPointerError);
	});

	test("Given two elements from different groups when multiply then exception", () => {
		const value1: ImmutableBigInteger = ImmutableBigInteger.fromNumber(3);
		const value2: ImmutableBigInteger = ImmutableBigInteger.fromNumber(2);

		const element1: GqElement = GqElement.create(value1, group);
		const element2: GqElement = GqElement.create(value2, new GqGroup(ImmutableBigInteger.fromNumber(7), ImmutableBigInteger.fromNumber(3), g));

		expect(() => element1.multiply(element2)).toThrow(IllegalArgumentError);
	});

	test("Given two elements when multiplied then succeeds", () => {
		const value1: ImmutableBigInteger = ImmutableBigInteger.fromNumber(3);
		const value2: ImmutableBigInteger = ImmutableBigInteger.fromNumber(4);
		const expectedResult: ImmutableBigInteger = ImmutableBigInteger.fromNumber(12);

		multiplyAndAssert(value1, value2, expectedResult);
	});

	test("Given an element with value one when multiplied with a second element then the result is second element", () => {
		const value1: ImmutableBigInteger = ImmutableBigInteger.fromNumber(2);
		const value2: ImmutableBigInteger = ImmutableBigInteger.ONE;
		const expectedResult: ImmutableBigInteger = ImmutableBigInteger.fromNumber(2);

		multiplyAndAssert(value1, value2, expectedResult);
	});

	test("Given two element when multiplied then the result is smaller than p", () => {
		const value1: ImmutableBigInteger = ImmutableBigInteger.fromNumber(12);
		const value2: ImmutableBigInteger = ImmutableBigInteger.fromNumber(13);
		const expectedResult: ImmutableBigInteger = ImmutableBigInteger.fromNumber(18);

		multiplyAndAssert(value1, value2, expectedResult);
	});

});


describe('Exponentiation method validations', () => {
	test("Given element and null exponent when exponentiate then exception", () => {
		const value1: ImmutableBigInteger = ImmutableBigInteger.fromNumber(3);
		const element: GqElement = GqElement.create(value1, group);

		expect(() => element.exponentiate(null)).toThrow(NullPointerError);
	});

	test("Given element and exponent from different groups when exponentiate then exception", () => {
		const value1: ImmutableBigInteger = ImmutableBigInteger.fromNumber(3);
		const element: GqElement = GqElement.create(value1, group);

		const exponentGroup: ZqGroup = new ZqGroup(ImmutableBigInteger.fromNumber(3));
		const exponentValue: ImmutableBigInteger = ImmutableBigInteger.fromNumber(2);
		const exponent: ZqElement = ZqElement.create(exponentValue, exponentGroup);

		expect(() => element.exponentiate(exponent)).toThrow(IllegalArgumentError);
	});

	test("Given an exponent with value zero when exponentiate with it then result is one", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.fromNumber(16);
		const exponentValue: ImmutableBigInteger = ImmutableBigInteger.ZERO;
		const expectedResult: ImmutableBigInteger = ImmutableBigInteger.ONE;

		exponentiateAndAssert(value, exponentValue, expectedResult);
	});

	test("Given element and exponent when exponentiate then succeeds", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.fromNumber(2);
		const exponentValue: ImmutableBigInteger = ImmutableBigInteger.fromNumber(4);
		const expectedResult: ImmutableBigInteger = ImmutableBigInteger.fromNumber(16);

		exponentiateAndAssert(value, exponentValue, expectedResult);
	});

	test("Given element and exponent when exponentiation then result greater than q", () => {
		const value: ImmutableBigInteger = ImmutableBigInteger.fromNumber(13);
		const exponentValue: ImmutableBigInteger = ImmutableBigInteger.fromNumber(5);
		const expectedResult: ImmutableBigInteger = ImmutableBigInteger.fromNumber(4);

		exponentiateAndAssert(value, exponentValue, expectedResult);
	});

	test("Test exponentiate with a null element", () => {
		const element: GqElement = GqElement.create(ImmutableBigInteger.ONE, group);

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


describe('HashAndSquare method validations', () => {
	jest.mock("../../src/hashing/hash_service");

	test("Test hashAndSquare with null throws NullPointerError", () => {
		const element: GqElement = GqElement.create(groupGenerator.genMemberValue(), group);
		expect(() => GqElement.hashAndSquare(null, group, new HashService())).toThrow(NullPointerError);
		expect(() => GqElement.hashAndSquare(element.value, null, new HashService())).toThrow(NullPointerError);
		expect(() => GqElement.hashAndSquare(element.value, group, null)).toThrow(NullPointerError);
	});

	test("Test hashAndSquare with HashService with too big hash length", () => {
		const hashService: HashService = new HashService();
		const element: GqElement = GqElement.create(groupGenerator.genMemberValue(), group);
		expect(() => GqElement.hashAndSquare(element.value, group, hashService)).toThrow(IllegalArgumentError);
	});

	test("Test hashAndSquare with specific value gives expected result", () => {
		const x: ImmutableBigInteger = ImmutableBigInteger.fromString("4C80B8979704625337153559102FE4C8605CD7B897FC0B0F45B1B0951C4E2747753AD5B5B97E5EDBFE0EAED87CDA7996B5CE0463F22684971721AFE8B4582AA7A399992FE24B4EC85FBA1CBEF8FB73F2EC24F617D0D1408245D83583BDB68630134734B4A9567A3EC1C8DE499AFDC22F5C0F43448AFEDD8C58F8BBCE7D8D59B8AF92E223E97BB2A6E7C005B8AE1FAAC7CE06C61053A8A891F15888C0C514F2687A077F62E38985AB65976C7C13B8052E1A95C1F4506AA350FEFAAD3B7BF94162B87413CCF8B1FC48985D5B72291992D45392C63BAFB7A22E315EB47D6E5AD4964445D8DB9E9231BCDF6624320CF158E4CA077363B5AA95CE8178269487DADB7E", 16);

		const q: ImmutableBigInteger = ImmutableBigInteger.fromString("5BF0A8B1457695355FB8AC404E7A79E3B1738B079C5A6D2B53C26C8228C867F799273B9C49367DF2FA5FC6C6C618EBB1ED0364055D88C2F5A7BE3DABABFACAC24867EA3EBE0CDDA10AC6CAAA7BDA35E76AAE26BCFEAF926B309E18E1C1CD16EFC54D13B5E7DFD0E43BE2B1426D5BCE6A6159949E9074F2F5781563056649F6C3A21152976591C7F772D5B56EC1AFE8D03A9E8547BC729BE95CADDBCEC6E57632160F4F91DC14DAE13C05F9C39BEFC5D98068099A50685EC322E5FD39D30B07FF1C9E2465DDE5030787FC763698DF5AE6776BF9785D84400B8B1DE306FA2D07658DE6944D8365DFF510D68470C23F9FB9BC6AB676CA3206B77869E9BDF34E8031", 16);
		const p: ImmutableBigInteger = q.multiply(ImmutableBigInteger.fromNumber(2)).add(ImmutableBigInteger.ONE);
		const g: ImmutableBigInteger = ImmutableBigInteger.fromNumber(4);
		const group: GqGroup = new GqGroup(p, q, g);

		const hashService: HashService = new HashService();

		const hashValue: ImmutableBigInteger = ImmutableBigInteger.fromString("32BE0928B88AD7D03948441BDA95DF8E2D1BFE488232E67496B6590252B1819D59D75E376C0FAAE53FF13BDE6F491E965BE4053063A9A014B861B09B26D5D641727A075A882D5C5B50395E5729454D43596D95A2A410A3549450FB1A4B1DCFFB83FE90D7F310AED8D0719275CD5E6979F68131C707952B623C8E34E3E8BA9DDEC8A76838820625F539138B986F7294928C67BC10FD80811A0300BC9B79E1098512FE6108440452ED002283B97C9E099BA83E262D311C94C497F93987F643ABD88188E2CC2A1D4E29504C6B2AA783592C9C76F3906C5EAEDE056228F871159631D57D25B36D1C8D0BB779E0B5EEAD00FBFF5A11B82D116D5CA277CAE3718E0D34", 16);
		const expected: GqElement = GqElement.create(BigIntegerOperations.modExponentiate(hashValue, ImmutableBigInteger.fromNumber(2), p), group);
		expect(GqElement.hashAndSquare(x, group, hashService)).toEqual(expected);
	});
});


test("Equals method validations", () => {
	const element1_value1_q11: GqElement = GqElement.create(ImmutableBigInteger.ONE, group);
	const element2_value1_q11: GqElement = GqElement.create(ImmutableBigInteger.ONE, group);

	const element3_value2_q11: GqElement = GqElement.create(ImmutableBigInteger.fromNumber(2), group);

	const otherGroup_g2_q3: GqGroup = new GqGroup(ImmutableBigInteger.fromNumber(7), ImmutableBigInteger.fromNumber(3), ImmutableBigInteger.fromNumber(2));
	const element4_value1_q3: GqElement = GqElement.create(ImmutableBigInteger.ONE, otherGroup_g2_q3);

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
function multiplyAndAssert(value1: ImmutableBigInteger, value2: ImmutableBigInteger, expectedResult: ImmutableBigInteger) {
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
function invertAndAssert(elementValue: ImmutableBigInteger, expectedInverseValue: ImmutableBigInteger) {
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
function exponentiateAndAssert(elementValue: ImmutableBigInteger, exponentValue: ImmutableBigInteger, expectedResult: ImmutableBigInteger) {
	const element: GqElement = GqElement.create(elementValue, group);
	const exponent: ZqElement = ZqElement.create(exponentValue, ZqGroup.sameOrderAs(group));
	const result: GqElement = element.exponentiate(exponent);
	expect(expectedResult.equals(result.value)).toBe(true);
}