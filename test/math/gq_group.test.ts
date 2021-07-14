import {BigInteger} from "jsbn";
import {GqGroup} from "../../src/math/gq_group";
import {GqGroupGenerator} from "../tools/gq_group_generator";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {GqElement} from "../../src/math/gq_element";


let p: BigInteger;
let q: BigInteger;
let g: BigInteger;
let smallGroup: GqGroup;
let smallGroupGenerator: GqGroupGenerator;

beforeAll(() => {
	p = new BigInteger("23");
	q = new BigInteger("11");
	g = new BigInteger("2");

	smallGroup = new GqGroup(p, q, g);
	smallGroupGenerator = new GqGroupGenerator(smallGroup);
});


describe('Object instantiation validations', () => {
	test("Create group with non prime p fails", () => {
		const nonPrime: BigInteger = new BigInteger("22");
		expect(() => new GqGroup(nonPrime, q, g)).toThrow(IllegalArgumentError);
	});

	test("Create group with non prime q fails", () => {
		const nonPrime: BigInteger = new BigInteger("10");
		expect(() => new GqGroup(p, nonPrime, g)).toThrow(IllegalArgumentError);
	});

	test("Create group with non safe q fails", () => {
		const nonSafePrimeQ: BigInteger = new BigInteger("7");
		expect(() => new GqGroup(p, nonSafePrimeQ, g)).toThrow(IllegalArgumentError);
	});

	test("Create group with non member generator fails", () => {
		const nonMember: BigInteger = smallGroupGenerator.genNonMemberValue();
		expect(() => new GqGroup(p, q, nonMember)).toThrow(IllegalArgumentError);
	});
});


describe('Methods validations', () => {
	test("Group member returns true for group member", () => {
		const member: BigInteger = smallGroupGenerator.genMemberValue();
		expect(smallGroup.isGroupMember(member)).toBe(true);
	});

	test("Group member returns false for non group member", () => {
		const nonMember: BigInteger = smallGroupGenerator.genNonMemberValue();
		expect(smallGroup.isGroupMember(nonMember)).toBe(false);
	});

	test("0 is not a group member", () => {
		expect(smallGroup.isGroupMember(BigInteger.ZERO)).toBe(false);
	});

	test("P is not a group member", () => {
		expect(smallGroup.isGroupMember(smallGroup.p)).toBe(false);
	});

	test("Null is not a group member", () => {
		expect(smallGroup.isGroupMember(null)).toBe(false);
	});

	test("Get identity element once", () => {
		const identity: GqElement = GqElement.create(BigInteger.ONE, smallGroup);
		expect(identity.equals(smallGroup.identity)).toBe(true);
	});

	test("Get identity element twice", () => {
		const identityElement: GqElement = GqElement.create(BigInteger.ONE, smallGroup);
		const firstIdentity: GqElement = smallGroup.identity;
		const secondIdentity: GqElement = smallGroup.identity;
		expect(identityElement.equals(firstIdentity)).toBe(true);
		expect(identityElement.equals(secondIdentity)).toBe(true);
	});

	test("Get q", () => {
		expect(q.equals(smallGroup.q)).toBe(true);
	});

	test("Get g", () => {
		expect(g.equals(smallGroup.generator.value)).toBe(true);
	});

	test("Equals true", () => {
		expect(new GqGroup(p, q, g).equals(smallGroup)).toBe(true);
	});
});