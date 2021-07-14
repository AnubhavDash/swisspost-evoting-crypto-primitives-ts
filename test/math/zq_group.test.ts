import {BigInteger} from "jsbn";
import {ZqGroup} from "../../src/math/zq_group";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";


let testGroup: ZqGroup;

beforeAll(() => {
	testGroup = new ZqGroup(new BigInteger("10"));
});


describe('Object instantiation validations', () => {
	test("Create group with null", () => {
		expect(() => new ZqGroup(null)).toThrow(NullPointerError);
	});

	test("Can not create a group with q zero", () => {
		expect(() => new ZqGroup(BigInteger.ZERO)).toThrow(IllegalArgumentError);
	});

	test("Can not create a group with q negative", () => {
		const negativeQ: BigInteger = new BigInteger("-1");
		expect(() => new ZqGroup(negativeQ)).toThrow(IllegalArgumentError);
	});
});


describe('Methods validations', () => {
	test("Null is not group member", () => {
		expect(testGroup.isGroupMember(null)).toBe(false);
	});

	test("0 is group member", () => {
		expect(testGroup.isGroupMember(BigInteger.ZERO)).toBe(true);
	});

	test("Q is not group member", () => {
		expect(testGroup.isGroupMember(testGroup.q)).toBe(false);
	});

	test("Order and q are the same", () => {
		expect(testGroup.q.equals(testGroup.q)).toBe(true);
	});

	test("Equals validations", () => {
		const same1: ZqGroup = new ZqGroup(new BigInteger("10"));
		const same2: ZqGroup = new ZqGroup(new BigInteger("10"));
		const differentQ: ZqGroup = new ZqGroup(new BigInteger("20"));

		expect(same1.equals(same2)).toBe(true);
		expect(same1.equals(differentQ)).toBe(false);
	});
});