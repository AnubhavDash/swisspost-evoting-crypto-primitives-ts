/*
 * Copyright 2025 Swiss Post Ltd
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
import {Hashable} from "../src/hashing/hashable";
import {ImmutableArray} from "../src/immutable_array";
import {ImmutableBigInteger} from "../src/immutable_big_integer";

test("pushing to original array does not modify immutable array", () => {
	const array: Hashable[] = ["12", "34"];
	const immutableArray = ImmutableArray.from(array);

	array.push("56");

	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toBe("12");
	expect(immutableArray.get(1)).toBe("34");
});

test("changing original array value does not modify immutable array", () => {
	const array: Hashable[] = ["12", "34"];
	const immutableArray = ImmutableArray.from(array);

	array[0] = "56";

	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toBe("12");
	expect(immutableArray.get(1)).toBe("34");
});

test("using map on immutable array does not modify immutable array", () => {
	const array: Hashable[] = ["12", "34"];
	const immutableArray = ImmutableArray.from(array);

	immutableArray.map(_ => "0");

	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toBe("12");
	expect(immutableArray.get(1)).toBe("34");
});

test("using map on original array does not modify immutable array", () => {
	const a = ImmutableBigInteger.fromNumber(12);
	const b = ImmutableBigInteger.fromNumber(34);
	const array: ImmutableBigInteger[] = [a, b];
	const immutableArray = ImmutableArray.from(array);

	array.map(b => b.add(ImmutableBigInteger.ONE));

	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toEqual(a);
	expect(immutableArray.get(1)).toEqual(b);
});


test("forEach on immutable array iterates over all elements without modifying the array", () => {
	const a: number = 12;
	const b: number = 34;
	const c: number = 5;
	const array: number[] = [a, b];
	const immutableArray = ImmutableArray.from(array);

	immutableArray.forEach(element => {
		array[array.indexOf(element)] = element + c;
	});

	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toEqual(a);
	expect(immutableArray.get(1)).toEqual(b);
	expect(array[0]).toEqual(a + c);
	expect(array[1]).toEqual(b + c);
});

test("every on immutable array checks all elements and does not modify the array", () => {
	const a: number = 12;
	const b: number = 34;
	const c: number = 5;
	const array: number[] = [a, b];
	const immutableArray = ImmutableArray.from(array);

	const allAreNumbers = immutableArray.every(element => {
		array[array.indexOf(element)] = element + c;
		return typeof element === "number"
	});

	expect(allAreNumbers).toBe(true);
	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toBe(a);
	expect(immutableArray.get(1)).toBe(b);
	expect(array[0]).toEqual(a + c);
	expect(array[1]).toEqual(b + c);
});

test("includes on immutable array finds certain value among its entries and does not modify the array", () => {
	const a: number = 12;
	const b: number = 34;
	const c: number = 5;
	const array: number[] = [a, b];
	const immutableArray = ImmutableArray.from(array);
	array.push(c);

	expect(immutableArray.includes(a)).toBe(true);
	expect(immutableArray.includes(b)).toBe(true);
	expect(immutableArray.includes(a, 1)).toBe(false);
	expect(immutableArray.includes(c)).toBe(false);
	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toBe(a);
	expect(immutableArray.get(1)).toBe(b);
});

test("join on immutable array concatenates all the values and does not modify the array", () => {
	const a: number = 12;
	const b: number = 34;
	const c: number = 5;
	const array: number[] = [a, b];
	const immutableArray = ImmutableArray.from(array);

	expect(immutableArray.join()).toBe(array.join());
	expect(immutableArray.join("")).toBe(array.join(""));
	expect(immutableArray.join(",")).toBe(array.join(","));
	array.push(c);
	expect(immutableArray.join()).not.toBe(array.join());
	expect(immutableArray.join()).toBe([a, b].join());
	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toBe(a);
	expect(immutableArray.get(1)).toBe(b);
});

test("indexOf on immutable array returns the value index and does not modify the array", () => {
	const a: number = 12;
	const b: number = 34;
	const c: number = 5;
	const array: number[] = [a, b];
	const immutableArray = ImmutableArray.from(array);
	array.push(c);

	expect(immutableArray.indexOf(a)).toBe(0);
	expect(immutableArray.indexOf(b)).toBe(1);
	expect(immutableArray.indexOf(c)).toBe(-1);
});

test("iterator on immutable array iterates over all elements without modifying the array", () => {
	const array: Hashable[] = ["12", "34"];
	const immutableArray = ImmutableArray.from(array);

	const iteratedElements: Hashable[] = [];
	for (const element of immutableArray) {
		iteratedElements.push(element);
	}

	expect(iteratedElements).toEqual(["12", "34"]);
	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toBe("12");
	expect(immutableArray.get(1)).toBe("34");
});

test("spread operator on immutable array returns all elements without modifying the array", () => {
	const array: Hashable[] = ["12", "34"];
	const immutableArray = ImmutableArray.from(array);

	const spreadElements = [...immutableArray];

	expect(spreadElements).toEqual(["12", "34"]);
	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toBe("12");
	expect(immutableArray.get(1)).toBe("34");
});
