import {Hashable} from "../src/hashing/hashable";
import {ImmutableArray} from "../src/immutable_array";
import {BigInteger} from "jsbn";

test("pushing to original array does not modify immutable array", () => {
	const array: Hashable[] = ["12", "34"];
	const immutableArray = new ImmutableArray(...array);

	array.push("56");

	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toBe("12");
	expect(immutableArray.get(1)).toBe("34");
});

test("changing original array value does not modify immutable array", () => {
	const array: Hashable[] = ["12", "34"];
	const immutableArray = new ImmutableArray(...array);

	array[0] = "56";

	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toBe("12");
	expect(immutableArray.get(1)).toBe("34");
});

test("using map on immutable array does not modify immutable array", () => {
	const array: Hashable[] = ["12", "34"];
	const immutableArray = new ImmutableArray(...array);

	immutableArray.map(_ => "0");

	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toBe("12");
	expect(immutableArray.get(1)).toBe("34");
});

test("using map on original array does not modify immutable array", () => {
	const a = new BigInteger("12");
	const b = new BigInteger("34");
	const array: BigInteger[] = [a, b];
	const immutableArray = new ImmutableArray(...array);

	array.map(b => b.add(BigInteger.ONE));

	expect(immutableArray.length).toBe(2);
	expect(immutableArray.get(0)).toEqual(a);
	expect(immutableArray.get(1)).toEqual(b);
});
