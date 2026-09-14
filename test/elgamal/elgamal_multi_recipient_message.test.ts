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
import {GqGroup} from "../../src/math/gq_group";
import {GqElement} from "../../src/math/gq_element";
import {GqGroupGenerator} from "../tools/gq_group_generator";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {ImmutableBigInteger} from "../../src/immutable_big_integer";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {ElGamalMultiRecipientMessage} from "../../src/elgamal/elgamal_multi_recipient_message";

describe("ElGamalMultiRecipientMessage", () => {
	const p = ImmutableBigInteger.fromNumber(23);
	const q = ImmutableBigInteger.fromNumber(11);
	const g = ImmutableBigInteger.fromNumber(2);
	const gqGroup = new GqGroup(p, q, g);
	const gqGroupGenerator = new GqGroupGenerator(gqGroup);

	const otherP = ImmutableBigInteger.fromNumber(47);
	const otherQ = ImmutableBigInteger.fromNumber(23);
	const otherG = ImmutableBigInteger.fromNumber(2);
	const otherGroup = new GqGroup(otherP, otherQ, otherG);
	const otherGqGroupGenerator = new GqGroupGenerator(otherGroup);

	describe("constructor", () => {
		let elements: GqElement[];

		beforeEach(() => {
			elements = [gqGroupGenerator.genMember(), gqGroupGenerator.genMember()];
		});

		test("null parameter throws NullPointerError", () => {
			expect(() => new ElGamalMultiRecipientMessage(null)).toThrow(NullPointerError);
		});

		test("elements containing null at first position throws IllegalArgumentError", () => {
			const elements = [null, gqGroupGenerator.genMember()];
			expect(() => new ElGamalMultiRecipientMessage(elements)).toThrow(
				new IllegalArgumentError("Elements must not contain nulls")
			);
		});

		test("elements containing null at second position throws IllegalArgumentError", () => {
			const elements = [gqGroupGenerator.genMember(), null];
			expect(() => new ElGamalMultiRecipientMessage(elements)).toThrow(
				new IllegalArgumentError("Elements must not contain nulls")
			);
		});

		test("empty elements throws IllegalArgumentError", () => {
			expect(() => new ElGamalMultiRecipientMessage([])).toThrow(
				new IllegalArgumentError("An ElGamal message must not be empty.")
			);
		});

		test("elements from different groups throws IllegalArgumentError", () => {
			const elements = [gqGroupGenerator.genMember(), otherGqGroupGenerator.genMember()];
			expect(() => new ElGamalMultiRecipientMessage(elements)).toThrow(
				new IllegalArgumentError("All elements must belong to the same group.")
			);
		});

		test("equal messages have equal result from equals", () => {
			const a = new ElGamalMultiRecipientMessage(elements);
			const b = new ElGamalMultiRecipientMessage(elements);

			expect(a.equals(b)).toBe(true);
		});

		test("different elements produces unequal message", () => {
			let differentElements: GqElement[];
			do {
				differentElements = [gqGroupGenerator.genMember(), gqGroupGenerator.genMember()];
			} while (differentElements[0].equals(elements[0]) && differentElements[1].equals(elements[1]));

			const original = new ElGamalMultiRecipientMessage(elements);
			const different = new ElGamalMultiRecipientMessage(differentElements);

			expect(original.equals(different)).toBe(false);
		});

		test("shorter message is not equal to a longer message with the same prefix", () => {
			const shorter = new ElGamalMultiRecipientMessage(elements);
			const longer = new ElGamalMultiRecipientMessage([...elements, gqGroupGenerator.genMember()]);

			expect(shorter.equals(longer)).toBe(false);
			expect(longer.equals(shorter)).toBe(false);
		});

		test("valid elements preserves message content", () => {
			const message = new ElGamalMultiRecipientMessage(elements);

			expect(message.size).toBe(elements.length);
			expect(elements.every((el, index) => el.equals(message.get(index)))).toBe(true);
		});

		test("get with non-integer index throws IllegalArgumentError", () => {
			const message = new ElGamalMultiRecipientMessage(elements);

			expect(() => message.get(3.5)).toThrow(new IllegalArgumentError("The index must be an integer. [index: 3.5]"));
		});

		test("get with null index throws NullPointerError", () => {
			const message = new ElGamalMultiRecipientMessage(elements);

			expect(() => message.get(null)).toThrow(NullPointerError);
		});
	});
});
