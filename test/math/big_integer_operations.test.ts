import {BigInteger} from "jsbn";
import {BigIntegerOperations} from "../../src/math/big_integer_operations";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";

const MINUS_ONE: BigInteger = new BigInteger("-1");
const ZERO: BigInteger = BigInteger.ZERO;
const ONE: BigInteger = BigInteger.ONE;
const TWO: BigInteger = new BigInteger("2");
const THREE: BigInteger = new BigInteger("3");
const FOUR: BigInteger = new BigInteger("4");
const FIVE: BigInteger = new BigInteger("5");
const SIX: BigInteger = new BigInteger("6");
const SEVEN: BigInteger = new BigInteger("7");


interface Argument {
	b1: BigInteger;
	b2: BigInteger;
	modulus: BigInteger;
}

function provideArguments(): Argument[] {
	return [
		{b1: null, b2: THREE, modulus: SEVEN},
		{b1: TWO, b2: null, modulus: SEVEN},
		{b1: TWO, b2: THREE, modulus: null},
	]
}

let bases: BigInteger[];
let exponents: BigInteger[];

beforeAll(() => {
	bases = [TWO, THREE];
	exponents = [FIVE, SIX];
});


describe("Method 'modMultiply' validations", () => {
	test("modMultiply", () => {
		expect(SIX.equals(BigIntegerOperations.modMultiply(TWO, THREE, SEVEN))).toBe(true);
		expect(SIX.equals(BigIntegerOperations.modMultiply(THREE.negate(), FIVE, SEVEN))).toBe(true);
	});

	describe('modMultiply with null parameters', () => {
		test.each(provideArguments())("n1 = $b1, n2 = $b2 and modulus = $modulus throws NullPointerError", ({b1, b2, modulus}) => {
			expect(() => BigIntegerOperations.modMultiply(b1, b2, modulus)).toThrow(NullPointerError);
		});
	});

	test("modMultiply invalid modulus", () => {
		expect(() => BigIntegerOperations.modMultiply(TWO, SIX, ONE)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.modMultiply(TWO, SIX, ZERO)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.modMultiply(TWO, SIX, MINUS_ONE)).toThrow(IllegalArgumentError);
	});
});


describe("Method 'modExponentiate' validations", () => {
	test("modExponentiate", () => {
		expect(ONE.equals(BigIntegerOperations.modExponentiate(TWO, THREE, SEVEN))).toBe(true);
		expect(SIX.equals(BigIntegerOperations.modExponentiate(TWO.negate(), THREE, SEVEN))).toBe(true);
		expect(ONE.equals(BigIntegerOperations.modExponentiate(TWO, THREE.negate(), SEVEN))).toBe(true);
		expect(ONE.equals(BigIntegerOperations.modExponentiate(THREE.negate(), SIX.negate(), SEVEN))).toBe(true);
	});

	describe('modExponentiate with null parameters', () => {
		test.each(provideArguments())("base = $b1, exponent = $b2 and modulus = $modulus throws NullPointerError", ({b1, b2, modulus}) => {
			expect(() => BigIntegerOperations.modMultiply(b1, b2, modulus)).toThrow(NullPointerError);
		});
	});

	test("modExponentiate invalid modulus", () => {
		expect(() => BigIntegerOperations.modExponentiate(TWO, SIX, ONE)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.modExponentiate(TWO, SIX, ZERO)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.modExponentiate(TWO, SIX, MINUS_ONE)).toThrow(IllegalArgumentError);
	});

	test("modExponentiate base modulus not relatively prime", () => {
		expect(TWO.equals(BigIntegerOperations.modExponentiate(TWO, THREE, SIX))).toBe(true);
		const negativeThree: BigInteger = THREE.negate()
		expect(() => BigIntegerOperations.modExponentiate(TWO, negativeThree, SIX)).toThrow(IllegalArgumentError);
	});
});

describe("Method 'multiModExp' validations", () => {
	test("multiModExp", () => {
		const basesOneNegative = [TWO, THREE.negate()];
		const exponentsOneNegative = [FIVE, SIX.negate()];

		expect(FOUR.equals(BigIntegerOperations.multiModExp(bases, exponents, SEVEN))).toBe(true);
		expect(FOUR.equals(BigIntegerOperations.multiModExp(basesOneNegative, exponents, SEVEN))).toBe(true);
		expect(FOUR.equals(BigIntegerOperations.multiModExp(bases, exponentsOneNegative, SEVEN))).toBe(true);
		expect(FOUR.equals(BigIntegerOperations.multiModExp(basesOneNegative, exponentsOneNegative, SEVEN))).toBe(true);
	});

	test("multiModExp null arguments", () => {
		expect(() => BigIntegerOperations.multiModExp(null, exponents, SEVEN)).toThrow(NullPointerError);
		expect(() => BigIntegerOperations.multiModExp(bases, null, SEVEN)).toThrow(NullPointerError);
		expect(() => BigIntegerOperations.multiModExp(bases, exponents, null)).toThrow(NullPointerError);
	});

	test("multiModExp invalid modulus", () => {
		expect(() => BigIntegerOperations.multiModExp(bases, exponents, ONE)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.multiModExp(bases, exponents, ZERO)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.multiModExp(bases, exponents, MINUS_ONE)).toThrow(IllegalArgumentError);
	});

	test("multiModExp bases modulus not relatively prime", () => {
		expect(ZERO.equals(BigIntegerOperations.multiModExp(bases, exponents, SIX))).toBe(true);
		const exponentsOneNegative = [FIVE, SIX.negate()];
		expect(() => BigIntegerOperations.multiModExp(bases, exponentsOneNegative, SIX)).toThrow(IllegalArgumentError);
	});

	test("multiModExp empty bases", () => {
		const emptyBases: BigInteger[] = [];
		expect(() => BigIntegerOperations.multiModExp(emptyBases, exponents, SEVEN)).toThrow(IllegalArgumentError);
	});

	test("multiModExp empty exponents", () => {
		const emptyExponents: BigInteger[] = [];
		expect(() => BigIntegerOperations.multiModExp(bases, emptyExponents, SEVEN)).toThrow(IllegalArgumentError);
	});

	test("multiModExp bases different size exponents", () => {
		expect(() => BigIntegerOperations.multiModExp([...bases, FIVE], exponents, SEVEN)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.multiModExp(bases, [...exponents, FIVE], SEVEN)).toThrow(IllegalArgumentError);
	});
});

describe("Method 'modInvert' validations", () => {
	test("modInvert", () => {
		expect(ONE.equals(BigIntegerOperations.modInvert(ONE, SEVEN))).toBe(true);
		expect(FIVE.equals(BigIntegerOperations.modInvert(THREE, SEVEN))).toBe(true);
	})

	test("modInvert null arguments", () => {
		expect(() => BigIntegerOperations.modInvert(null, SEVEN)).toThrow(NullPointerError);
		expect(() => BigIntegerOperations.modInvert(ONE, null)).toThrow(NullPointerError);
	})

	test("modInvert invalid modulus", () => {
		expect(() => BigIntegerOperations.modInvert(TWO, ONE)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.modInvert(TWO, ZERO)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.modInvert(TWO, MINUS_ONE)).toThrow(IllegalArgumentError);
	})

	test("modInvert non invertible element", () => {
		expect(() => BigIntegerOperations.modInvert(TWO, SIX)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.modInvert(THREE, SIX)).toThrow(IllegalArgumentError);
	})
})