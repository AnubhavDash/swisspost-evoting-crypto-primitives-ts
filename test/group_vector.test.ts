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
import {GqGroup} from "../src/math/gq_group";
import {ZqGroup} from "../src/math/zq_group";
import {TestGroup} from "./tools/math/test_group";
import {ZqElement} from "../src/math/zq_element";
import {GroupVector} from "../src/group_vector";
import {RandomService} from "../src/math/random_service";
import {TestGroupElement} from "./tools/test_group_element";
import {TestValuedElement} from "./tools/math/test_valued_element";
import {IllegalStateError} from "../src/error/illegal_state_error";
import {ImmutableBigInteger} from "../src/immutable_big_integer";
import {IllegalArgumentError} from "../src/error/illegal_argument_error";
import {NullPointerError} from "../src/error/null_pointer_error";

describe("GroupVector method validations", () => {
	test("of with valid parameters", () => {
		const group: TestGroup = new TestGroup();
		const e1: TestGroupElement = new TestGroupElement(group);
		const e2: TestGroupElement = new TestGroupElement(group);

		const groupVector: GroupVector<TestGroupElement, TestGroup> = GroupVector.of(e1, e2);
		expect(2).toEqual(groupVector.size);

		const emptyGroupVector: GroupVector<TestGroupElement, TestGroup> = GroupVector.of();
		expect(0).toEqual(emptyGroupVector.size);
	});

	test("get with non-integer index throws IllegalArgumentError", () => {
		const group: TestGroup = new TestGroup();
		const element: TestGroupElement = new TestGroupElement(group);
		const groupVector: GroupVector<TestGroupElement, TestGroup> = GroupVector.of(element);

		expect(() => groupVector.get(3.5)).toThrow(new IllegalArgumentError("The index must be an integer. [index: 3.5]"));
	});

	test("get with null index throws NullPointerError", () => {
		const group: TestGroup = new TestGroup();
		const element: TestGroupElement = new TestGroupElement(group);
		const groupVector: GroupVector<TestGroupElement, TestGroup> = GroupVector.of(element);

		expect(() => groupVector.get(null)).toThrow(NullPointerError);
	});

	test("of with invalid parameters throws", () => {
		const error = new IllegalArgumentError("Elements must not contain nulls");

		expect(() => GroupVector.of(null)).toThrow(error);
		const e1: TestGroupElement = new TestGroupElement(new TestGroup());
		expect(() => GroupVector.of(e1, null)).toThrow(error);
	});

	test("of with empty element", () => {
		expect(() => GroupVector.of()).not.toThrow();

		const vector: GroupVector<TestGroupElement, TestGroup> = GroupVector.of();
		expect(0).toEqual(vector.size);

		expect(() => vector.group).toThrow(new IllegalStateError("An empty GroupVector does not have a group."));
	});

	test("from with null throws", () => {
		expect(() => GroupVector.from([null])).toThrow(new IllegalArgumentError("Elements must not contain nulls"));
	});

	test("from with valid and null values throws", () => {
		const validElement: TestGroupElement = new TestGroupElement(new TestGroup());
		expect(() => GroupVector.from([validElement, null])).toThrow(new IllegalArgumentError("Elements must not contain nulls"));
	});

	test("from with elements of different groups throws", () => {
		const group1: TestGroup = new TestGroup();
		const first: TestGroupElement = new TestGroupElement(group1);
		const group2: TestGroup = new TestGroup();
		const second: TestGroupElement = new TestGroupElement(group2);

		expect(() => GroupVector.from([first, second])).toThrow(new IllegalArgumentError("All elements must belong to the same group."));
	});

	test("from return same length and two vectors with elements are equal ", () => {
		const group: TestGroup = new TestGroup();
		const elements: TestGroupElement[] = [];
		const randomService: RandomService = new RandomService();
		const n: number = randomService.nextInt(100) + 1;

		for (let i = 0; i < n; i++) {
			elements[i] = new TestGroupElement(group);
		}

		const vector: GroupVector<TestGroupElement, TestGroup> = GroupVector.from(elements);
		expect(n).toEqual(vector.elements.length);

		const vector2: GroupVector<TestGroupElement, TestGroup> = GroupVector.from(elements);
		expect(vector).toEqual(vector2);
	});

	test("from with get element returns same element", () => {
		const group: TestGroup = new TestGroup();
		const elements: TestGroupElement[] = [];
		const randomService: RandomService = new RandomService();
		const n: number = randomService.nextInt(100) + 1;

		for (let i = 0; i < n; i++) {
			elements[i] = new TestGroupElement(group);
		}
		const randomIndex = randomService.nextInt(n);

		expect(elements[randomIndex]).toEqual(GroupVector.from(elements).elements[randomIndex]);
	});

	test("from with initial group equals element group", () => {
		const expectedGroup: TestGroup = new TestGroup();
		const elements: TestGroupElement[] = [];
		const randomService: RandomService = new RandomService();
		const n: number = randomService.nextInt(100) + 1;

		for (let i = 0; i < n; i++) {
			elements[i] = new TestGroupElement(expectedGroup);
		}
		expect(expectedGroup).toEqual(GroupVector.from(elements).group);
	});

	test("from with three elements with same property are all equal and different property not equal", () => {
		const group: TestGroup = new TestGroup();
		const first: TestValuedElement = new TestValuedElement(ImmutableBigInteger.ONE, group);
		const second: TestValuedElement = new TestValuedElement(ImmutableBigInteger.fromNumber(2), group);
		const third: TestValuedElement = new TestValuedElement(ImmutableBigInteger.fromNumber(3), group);

		const vector: GroupVector<TestValuedElement, TestGroup> = GroupVector.from([first, second, third]);
		expect(vector.elements.every(e => vector.elements[0].value.equals(e.value))).toBe(false);
		expect(vector.elements.every(e => vector.elements[0].group.equals(e.group))).toBe(true);
	});
});


describe("GroupVector immutability validation", () => {
	test("alter returned elements does not modify internal elements", () => {
		const group: GqGroup = new GqGroup(ImmutableBigInteger.fromNumber(47), ImmutableBigInteger.fromNumber(23), ImmutableBigInteger.fromNumber(2));
		const zqGroup = ZqGroup.sameOrderAs(group);

		const zqElement0_original = ZqElement.create(11, zqGroup);
		const groupVector: GroupVector<ZqElement, ZqGroup> = GroupVector.from([zqElement0_original]);

		expect(1).toEqual(groupVector.size);

		const elements = groupVector.elements;

		expect(elements[0].equals(zqElement0_original)).toBe(true);
		expect(elements[0].equals(groupVector.get(0))).toBe(true);
		expect(groupVector.get(0).equals(zqElement0_original)).toBe(true);

		// Alter elements MUST NOT modify groupVector
		const zqElement0_altered = ZqElement.create(7, zqGroup);
		elements[0] = zqElement0_altered;

		expect(elements[0].equals(zqElement0_altered)).toBe(true);
		expect(elements[0].equals(groupVector.get(0))).toBe(false);
		expect(groupVector.get(0).equals(zqElement0_original)).toBe(true);
	});
});


describe("GroupVector equals", () => {
	// All vectors in this block share one TestGroup instance: TestGroup.equals is reference equality,
	// so vectors built from distinct instances would already be unequal on group identity alone.
	const group: TestGroup = new TestGroup();

	function element(value: number): TestValuedElement {
		return new TestValuedElement(ImmutableBigInteger.fromNumber(value), group);
	}

	test("shorter vector is not equal to a longer vector with the same prefix", () => {
		const a: GroupVector<TestValuedElement, TestGroup> = GroupVector.of(element(2), element(3), element(4), element(5));
		const b: GroupVector<TestValuedElement, TestGroup> = GroupVector.of(element(2), element(3), element(4), element(5), element(9));

		expect(a.equals(b)).toBe(false);
	});

	test("equality is symmetric for vectors of different size", () => {
		const a: GroupVector<TestValuedElement, TestGroup> = GroupVector.of(element(2), element(3), element(4), element(5));
		const b: GroupVector<TestValuedElement, TestGroup> = GroupVector.of(element(2), element(3), element(4), element(5), element(9));

		expect(a.equals(b)).toBe(b.equals(a));
	});

	test("empty vector is not equal to a non-empty vector", () => {
		const empty: GroupVector<TestValuedElement, TestGroup> = GroupVector.of();
		const nonEmpty: GroupVector<TestValuedElement, TestGroup> = GroupVector.of(element(2));

		expect(empty.equals(nonEmpty)).toBe(false);
	});

	test("two empty vectors are equal", () => {
		const first: GroupVector<TestValuedElement, TestGroup> = GroupVector.of();
		const second: GroupVector<TestValuedElement, TestGroup> = GroupVector.of();

		expect(first.equals(second)).toBe(true);
	});

	test("vectors with equal contents are equal in both directions", () => {
		const a: GroupVector<TestValuedElement, TestGroup> = GroupVector.of(element(2), element(3), element(4));
		const b: GroupVector<TestValuedElement, TestGroup> = GroupVector.of(element(2), element(3), element(4));

		expect(a.equals(b)).toBe(true);
		expect(b.equals(a)).toBe(true);
	});

	test("same size with different values is not equal", () => {
		const a: GroupVector<TestValuedElement, TestGroup> = GroupVector.of(element(2), element(3), element(4));
		const b: GroupVector<TestValuedElement, TestGroup> = GroupVector.of(element(2), element(3), element(9));

		expect(a.equals(b)).toBe(false);
	});

	test("null is not equal", () => {
		const a: GroupVector<TestValuedElement, TestGroup> = GroupVector.of(element(2), element(3));

		expect(a.equals(null)).toBe(false);
	});
});
