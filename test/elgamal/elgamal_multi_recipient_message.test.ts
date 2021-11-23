
import {BigInteger} from "jsbn";
import {GqGroup} from "../../src/math/gq_group";
import {GqElement} from "../../src/math/gq_element";
import {ElGamalMultiRecipientMessage} from "../../src/elgamal/elgamal_multi_recipient_message";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {GqGroupGenerator} from "../tools/gq_group_generator";

let p: BigInteger;
let q: BigInteger;
let g: BigInteger;
let gqGroup: GqGroup;
let generator: GqGroupGenerator;

function initializeTest() {
	p = new BigInteger("23");
	q = new BigInteger("11");
	g = new BigInteger("2");

	gqGroup = new GqGroup(p, q, g);
	generator = new GqGroupGenerator(gqGroup);
}

beforeAll(() => {
	initializeTest();
});

interface InvalidArgument {
	messageElements: GqElement[];
	exception: Error;
}

describe("A ElGamalMultiRecipientMessage", () => {
	test("contains the correct message", () => {
		const m1: GqElement = generator.genMember();
		const m2: GqElement = generator.genMember();

		const validMessageElements: GqElement[] = [];
		validMessageElements.push(m1);
		validMessageElements.push(m2);
		const message: ElGamalMultiRecipientMessage = new ElGamalMultiRecipientMessage(validMessageElements);

		expect(validMessageElements.every((messageElement, index) => messageElement.equals(message.get(index)))).toBe(true);
	});


	function createInvalidArgumentsProvider(): InvalidArgument[] {

		initializeTest();

		const messageElementsFirstNull: GqElement[] = [];
		messageElementsFirstNull.push(null);
		messageElementsFirstNull.push(generator.genMember());

		const messageElementsSecondNull: GqElement[] = [];
		messageElementsSecondNull.push(generator.genMember());
		messageElementsSecondNull.push(null);

		const otherP: BigInteger = new BigInteger("47");
		const otherQ: BigInteger = new BigInteger("23");
		const otherG: BigInteger = new BigInteger("2");
		const otherGroup: GqGroup = new GqGroup(otherP, otherQ, otherG);

		const messageElementsDifferentGroups: GqElement[] = [];
		messageElementsDifferentGroups.push(generator.genMember());
		const otherGenerator: GqGroupGenerator = new GqGroupGenerator(otherGroup);
		messageElementsDifferentGroups.push(otherGenerator.genMember());

		return [
			{messageElements: null, exception: new NullPointerError()},
			{messageElements: [], exception: new IllegalArgumentError("An ElGamal message must not be empty.")},
			{messageElements: messageElementsFirstNull, exception: new IllegalArgumentError("Elements must not contain nulls")},
			{messageElements: messageElementsSecondNull, exception: new IllegalArgumentError("Elements must not contain nulls")},
			{messageElements: messageElementsDifferentGroups, exception: new IllegalArgumentError("All elements must belong to the same group.")}
		]
	}

	describe('created with invalid parameters', () => {
		test.each(createInvalidArgumentsProvider())("throws $exception", ({messageElements, exception}) => {
			expect(() => new ElGamalMultiRecipientMessage(messageElements)).toThrow(exception);
		});
	});
});

