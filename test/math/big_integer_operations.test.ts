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
import {NullPointerError} from "../../src/error/null_pointer_error";
import {ImmutableBigInteger} from "../../src/immutable_big_integer";
import {BigIntegerOperations} from "../../src/math/big_integer_operations";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {checkArgument} from "../../src/validation/preconditions";
import {RandomService} from "../../src/math/random_service";

const MINUS_ONE: ImmutableBigInteger = ImmutableBigInteger.fromNumber(-1);
const ZERO: ImmutableBigInteger = ImmutableBigInteger.ZERO;
const ONE: ImmutableBigInteger = ImmutableBigInteger.ONE;
const TWO: ImmutableBigInteger = ImmutableBigInteger.fromNumber(2);
const THREE: ImmutableBigInteger = ImmutableBigInteger.fromNumber(3);
const FOUR: ImmutableBigInteger = ImmutableBigInteger.fromNumber(4);
const FIVE: ImmutableBigInteger = ImmutableBigInteger.fromNumber(5);
const SIX: ImmutableBigInteger = ImmutableBigInteger.fromNumber(6);
const SEVEN: ImmutableBigInteger = ImmutableBigInteger.fromNumber(7);
const NINE: ImmutableBigInteger = ImmutableBigInteger.fromNumber(9);
const TEN: ImmutableBigInteger = ImmutableBigInteger.fromNumber(10);
const ELEVEN: ImmutableBigInteger = ImmutableBigInteger.fromNumber(11);

const MAX_VALUE: ImmutableBigInteger = ImmutableBigInteger.fromString("9223372036854775807", 10);
const randomService: RandomService = new RandomService();

interface Argument {
	b1: ImmutableBigInteger;
	b2: ImmutableBigInteger;
	modulus: ImmutableBigInteger;
}

interface ArgumentWithResult {
    argument: Argument;
    result: ImmutableBigInteger;
}

function provideArguments(): Argument[] {
	return [
		{b1: null, b2: THREE, modulus: SEVEN},
		{b1: TWO, b2: null, modulus: SEVEN},
		{b1: TWO, b2: THREE, modulus: null},
	]
}


/**
 * Tests the modMultiply method.
 * <p>
 * The tests run are:
 * <ul>
 *     <li>specific values give the expected output</li>
 *     <li>null arguments throw a {@link NullPointerError}</li>
 *     <li>modulus <= 1 throws an {@link IllegalArgumentError}</li>
 *     <li>multiplication with the identity element: 1 * a = a * 1 = a</li>
 *     <li>multiplication with zero: 0 * a = a * 0 = 0</li>
 *     <li>commutativity: a * b = b * a</li>
 *     <li>associativity: (a * b) * c = a * (b * c)</li>
 *     <li>multiplication with negated elements: (-a) * b = a * (-b) = - (a * b) mod p and (-a) * (-b) = a * b mod p</li>
 * </ul>
 */
describe("Method 'modMultiply' validations", () => {

    let modulus: ImmutableBigInteger;

    beforeEach(() => {
        modulus = randomService.genRandomInteger(MAX_VALUE).divide(TWO).add(THREE);
    });

    function provideModMultiplySpecificValues(): ArgumentWithResult[] {
        return [
            {argument: {b1: THREE, b2: FOUR, modulus: FIVE}, result: TWO},
            {argument: {b1: FOUR, b2: THREE, modulus: FIVE}, result: TWO},
            {argument: {b1: THREE, b2: FOUR, modulus: SIX}, result: ZERO},
            {argument: {b1: THREE, b2: FOUR, modulus: SEVEN}, result: FIVE},
            {argument: {b1: THREE.negate(), b2: FOUR.negate(), modulus: SEVEN}, result: FIVE},
            {argument: {b1: THREE.negate(), b2: FOUR, modulus: ELEVEN}, result: TEN},
            {argument: {b1: THREE, b2: FOUR.negate(), modulus: ELEVEN}, result: TEN},
            {argument: {b1: ZERO, b2: ONE, modulus: ELEVEN}, result: ZERO},
            {argument: {b1: TWO, b2: ZERO, modulus: ELEVEN}, result: ZERO},
            {argument: {b1: ONE, b2: SEVEN, modulus: ELEVEN}, result: SEVEN},
            {argument: {b1: FIVE, b2: ONE, modulus: ELEVEN}, result: FIVE}
        ];
    }

	describe("modMultiply with valid inputs", () => {
		test.each(provideModMultiplySpecificValues())("n1 = $argument.b1, n2 = $argument.b2 and modulus = $argument.modulus returns $result",
            ({argument, result}) => {
                expect(result.equals(BigIntegerOperations.modMultiply(argument.b1, argument.b2, argument.modulus))).toBe(true);
        });
	});

	describe('modMultiply with null parameters', () => {
		test.each(provideArguments())("n1 = $b1, n2 = $b2 and modulus = $modulus throws NullPointerError", ({b1, b2, modulus}) => {
			expect(() => BigIntegerOperations.modMultiply(b1, b2, modulus)).toThrow(NullPointerError);
		});
	});

	test("modMultiply with invalid modulus", () => {
		expect(() => BigIntegerOperations.modMultiply(TWO, SIX, ONE)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.modMultiply(TWO, SIX, ZERO)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.modMultiply(TWO, SIX, MINUS_ONE)).toThrow(IllegalArgumentError);
	});

    test("modMultiply with identity element", () => {
        // Identity: a * 1 = 1 * a = a mod p
        const a = randomService.genRandomInteger(modulus);
        expect(a.mod(modulus).equals(BigIntegerOperations.modMultiply(a, ONE, modulus))).toBe(true);
        expect(a.mod(modulus).equals(BigIntegerOperations.modMultiply(ONE, a, modulus))).toBe(true);
    });

    test("modMultiply with zero", () => {
        // Zero: a * 0 = 0 * a = 0 mod p
        const a = randomService.genRandomInteger(modulus);
        expect(ZERO.equals(BigIntegerOperations.modMultiply(a, ZERO, modulus))).toBe(true);
        expect(ZERO.equals(BigIntegerOperations.modMultiply(ZERO, a, modulus))).toBe(true);
    });

    test("modMultiply - commutativity", () => {
        // a * b = b * a
        const a = randomService.genRandomInteger(modulus);
        const b = randomService.genRandomInteger(modulus);
        let result1 = BigIntegerOperations.modMultiply(a, b, modulus);
        let result2 = BigIntegerOperations.modMultiply(b, a, modulus);
        expect(result1.equals(result2)).toBe(true);
    });

    test("modMultiply - associativity", () => {
        // (a * b) * c = a * (b * c)
        const a = randomService.genRandomInteger(modulus);
        const b = randomService.genRandomInteger(modulus);
        const c = randomService.genRandomInteger(modulus);

        const ab = BigIntegerOperations.modMultiply(a, b, modulus);
        const abc1 = BigIntegerOperations.modMultiply(ab, c, modulus);

        const bc = BigIntegerOperations.modMultiply(b, c, modulus);
        const abc2 = BigIntegerOperations.modMultiply(a, bc, modulus);

        expect(abc1.equals(abc2)).toBe(true);
    });

    test("modMultiply with negative numbers", () => {
        // (-a) * b = a * (-b) = - (a * b) mod p
        const a = randomService.genRandomInteger(modulus);
        const b = randomService.genRandomInteger(modulus);
        const result1 = BigIntegerOperations.modMultiply(a, b, modulus).negate().mod(modulus);
        const result2 = BigIntegerOperations.modMultiply(a, b.negate(), modulus);
        const result3 = BigIntegerOperations.modMultiply(a.negate(), b, modulus);

        expect(result1.equals(result2)).toBe(true);
        expect(result2.equals(result3)).toBe(true);

        // (-a) * (-b) = a * b mod p
        const expected = BigIntegerOperations.modMultiply(a, b, modulus);
        expect(expected.equals(BigIntegerOperations.modMultiply(a.negate(), b.negate(), modulus))).toBe(true);
    });
});


/**
 * Tests the modExponentiate method.
 * <p>
 * The tests run are:
 * <ul>
 *     <li>specific values give the expected output</li>
 *     <li>negative exponent x < 0: <ul>
 *         <li>gcd(b, m) = 1: modExponentiate(b, x, m) gives the expected result</li>
 *         <li>gcd(b, m) > 1: modExponentiate(b, x, m) throws an {@link IllegalArgumentError}</li>
 *     </ul></li>
 *     <li>null inputs throw a {@link NullPointerError}</li>
 *     <li>a modulus that is even or smaller than 2 throws an {@link IllegalArgumentError}</li>
 *     <li>zero Exponent: b<sup>0</sup> = 1</li>
 *     <li>zero base: 0<sup>x</sup> = 0 &forall; x &ne; 0</li>
 *     <li>-1 base: <ul>
 *         <li>(-1)<sup>2k</sup> = 1 &forall; k &isin; ℕ</li>
 *         <li>(-1)<sup>2k + 1</sup> = -1 &forall; k &isin; ℕ</li>
 *     </ul></li>
 *     <li>b^(x + y) = b^x * b^y mod p</li>
 *     <li>(b^x)^y = b^(x * y) mod p</li>
 *     <li>b^(-k) = (b^k)^(-1) = 1 / b^k</li>
 *     <li>Same results as {@link ImmutableBigInteger#modPow(ImmutableBigInteger, ImmutableBigInteger)}</li>
 * </ul>
 */
describe("Method 'modExponentiate' validations", () => {

    let modulus: ImmutableBigInteger;

    beforeEach(() => {
        modulus = randomService.genRandomInteger(MAX_VALUE).multiply(TWO).add(THREE);
    });

	test("modExponentiate with positive exponent", () => {
		expect(ONE.equals(BigIntegerOperations.modExponentiate(TWO, FOUR, FIVE))).toBe(true);
		expect(TWO.equals(BigIntegerOperations.modExponentiate(TWO, FOUR, SEVEN))).toBe(true);
		expect(SEVEN.equals(BigIntegerOperations.modExponentiate(TWO, FOUR, NINE))).toBe(true);
	});

    test("modExponentiate with negative exponent - relatively prime", () => {
        expect(FIVE.equals(BigIntegerOperations.modExponentiate(THREE, MINUS_ONE, SEVEN))).toBe(true);
    });

    test("modExponentiate with negative exponent - not relatively prime", () => {
        expect(() => BigIntegerOperations.modExponentiate(THREE, MINUS_ONE, SIX)).toThrow(IllegalArgumentError);
    });

	describe('modExponentiate with null parameters', () => {
		test.each(provideArguments())("base = $b1, exponent = $b2 and modulus = $modulus throws NullPointerError", ({b1, b2, modulus}) => {
			expect(() => BigIntegerOperations.modExponentiate(b1, b2, modulus)).toThrow(NullPointerError);
		});
	});

	test("modExponentiate invalid modulus", () => {
		expect(() => BigIntegerOperations.modExponentiate(TWO, THREE, ONE)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.modExponentiate(TWO, THREE, TWO)).toThrow(IllegalArgumentError);

        const evenModulus = modulus.add(ONE);
		expect(() => BigIntegerOperations.modExponentiate(TWO, THREE, evenModulus)).toThrow(IllegalArgumentError);
	});

    test("modExponentiate with zero exponent", () => {
        const base = randomService.genRandomInteger(modulus.subtract(ONE)).add(ONE);
        expect(ONE.equals(BigIntegerOperations.modExponentiate(base, ZERO, modulus))).toBe(true);
    });

    test("modExponentiate with zero base", () => {
        const x = randomService.genRandomInteger(modulus.subtract(ONE)).add(ONE);
        expect(ZERO.equals(BigIntegerOperations.modExponentiate(ZERO, x, modulus))).toBe(true);
    });

    test("modExponentiate with -1 base", () => {
        const evenExponent = randomService.genRandomInteger(modulus).multiply(TWO);
        expect(ONE.equals(BigIntegerOperations.modExponentiate(MINUS_ONE, evenExponent, modulus))).toBe(true);

        const oddExponent = evenExponent.add(ONE);
        expect(MINUS_ONE.mod(modulus).equals(BigIntegerOperations.modExponentiate(MINUS_ONE, oddExponent, modulus))).toBe(true);
    });

    test("modExponentiate with addition in the exponent", () => {
        // b^(x + y) = b^x * b^y mod p
        const b = randomService.genRandomInteger(modulus);
        const x = randomService.genRandomInteger(modulus);
        const y = randomService.genRandomInteger(modulus);
        const result1 = BigIntegerOperations.modExponentiate(b, x.add(y), modulus);
        const result2 = BigIntegerOperations.modMultiply(BigIntegerOperations.modExponentiate(b, x, modulus), BigIntegerOperations.modExponentiate(b, y, modulus), modulus);
        expect(result1.equals(result2)).toBe(true);
    });

    test("modExponentiate with multiplication in the exponent", () => {
        // (b^x)^y = b^(x * y) mod p
        const b = randomService.genRandomInteger(modulus);
        const x = randomService.genRandomInteger(modulus);
        const y = randomService.genRandomInteger(modulus);
        const result1 = BigIntegerOperations.modExponentiate(BigIntegerOperations.modExponentiate(b, x, modulus), y, modulus);
        const result2 = BigIntegerOperations.modExponentiate(b, x.multiply(y), modulus);
        expect(result1.equals(result2)).toBe(true);
    });

    function provideValidInverseAlignmentCases(): Argument[] {
        return [
            { b1: ImmutableBigInteger.fromNumber(35617), b2: ImmutableBigInteger.fromNumber(66), modulus: ImmutableBigInteger.fromNumber(6331) },
            { b1: ImmutableBigInteger.fromNumber(45980), b2: ImmutableBigInteger.fromNumber(40), modulus: ImmutableBigInteger.fromNumber(7987) },
            { b1: ImmutableBigInteger.fromNumber(2685), b2: ImmutableBigInteger.fromNumber(29), modulus: ImmutableBigInteger.fromNumber(42749) },
            { b1: ImmutableBigInteger.fromNumber(6305), b2: ImmutableBigInteger.fromNumber(27), modulus: ImmutableBigInteger.fromNumber(20363) },
            { b1: ImmutableBigInteger.fromNumber(37595), b2: ImmutableBigInteger.fromNumber(94), modulus: ImmutableBigInteger.fromNumber(55003) },
            { b1: ImmutableBigInteger.fromNumber(3105), b2: ImmutableBigInteger.fromNumber(4), modulus: ImmutableBigInteger.fromNumber(23857) },
            { b1: ImmutableBigInteger.fromNumber(10493), b2: ImmutableBigInteger.fromNumber(71), modulus: ImmutableBigInteger.fromNumber(35535) },
            { b1: ImmutableBigInteger.fromNumber(7735), b2: ImmutableBigInteger.fromNumber(62), modulus: ImmutableBigInteger.fromNumber(22097) },
            { b1: ImmutableBigInteger.fromNumber(56219), b2: ImmutableBigInteger.fromNumber(28), modulus: ImmutableBigInteger.fromNumber(58407) },
            { b1: ImmutableBigInteger.fromNumber(7033), b2: ImmutableBigInteger.fromNumber(5), modulus: ImmutableBigInteger.fromNumber(48219) }
        ];
    }

    describe('modExponentiate inverse alignment with gcd(b,m) = 1', () => {
        test.each(provideValidInverseAlignmentCases())("base = $b1, exponent = -$b2 and modulus = $modulus works as expected", ({b1, b2, modulus}) => {
            checkArgument(ONE.equals(b1.gcd(modulus)), "Base and modulus must be coprime");

            const positiveExp = BigIntegerOperations.modExponentiate(b1, b2, modulus); // b^k mod m
            const expectedInverse = BigIntegerOperations.modExponentiate(positiveExp, MINUS_ONE, modulus); // (b^k)^(-1) mod m
            const negativeExp = BigIntegerOperations.modExponentiate(b1, b2.negate(), modulus); // b^(-k) mod m
            const inversePositiveExp = BigIntegerOperations.modInvert(positiveExp, modulus); // 1 / b^k mod m

            // (b^k)^(-1) mod m = b^(-k) mod m
            expect(expectedInverse.equals(negativeExp)).toBe(true);
            // (b^k)^(-1) mod m = 1 / b^k mod m
            expect(expectedInverse.equals(inversePositiveExp)).toBe(true);
        });
    });

    function provideInvalidInverseAlignmentCases(): Argument[] {
        return [
            { b1: ImmutableBigInteger.fromNumber(35616), b2: ImmutableBigInteger.fromNumber(66), modulus: ImmutableBigInteger.fromNumber(6333) },
            { b1: ImmutableBigInteger.fromNumber(45981), b2: ImmutableBigInteger.fromNumber(40), modulus: ImmutableBigInteger.fromNumber(6987) },
            { b1: ImmutableBigInteger.fromNumber(2685), b2: ImmutableBigInteger.fromNumber(29), modulus: ImmutableBigInteger.fromNumber(42745) },
            { b1: ImmutableBigInteger.fromNumber(20363), b2: ImmutableBigInteger.fromNumber(27), modulus: ImmutableBigInteger.fromNumber(6307) },
            { b1: ImmutableBigInteger.fromNumber(37595), b2: ImmutableBigInteger.fromNumber(94), modulus: ImmutableBigInteger.fromNumber(54969) },
            { b1: ImmutableBigInteger.fromNumber(3105), b2: ImmutableBigInteger.fromNumber(4), modulus: ImmutableBigInteger.fromNumber(23897) },
            { b1: ImmutableBigInteger.fromNumber(10493), b2: ImmutableBigInteger.fromNumber(71), modulus: ImmutableBigInteger.fromNumber(34477) },
            { b1: ImmutableBigInteger.fromNumber(7735), b2: ImmutableBigInteger.fromNumber(62), modulus: ImmutableBigInteger.fromNumber(22095) },
            { b1: ImmutableBigInteger.fromNumber(56219), b2: ImmutableBigInteger.fromNumber(28), modulus: ImmutableBigInteger.fromNumber(58429) },
            { b1: ImmutableBigInteger.fromNumber(7032), b2: ImmutableBigInteger.fromNumber(5), modulus: ImmutableBigInteger.fromNumber(48219) }
        ];
    }

    describe('modExponentiate inverse alignment with gcd(b,m) != 1', () => {
        test.each(provideInvalidInverseAlignmentCases())("base = $b1, exponent = -$b2 and modulus = $modulus throws an exception", ({b1, b2, modulus}) => {
            checkArgument(!ONE.equals(b1.gcd(modulus)), "Base and modulus must not be coprime");

            const minusK = b2.negate();

            expect(() => BigIntegerOperations.modExponentiate(b1, minusK, modulus)).toThrow(IllegalArgumentError);
        });
    });

    describe('modExponentiate equals modPow', () => {
        test("positive exponent", () => {
            for (let _ = 0; _ < 100; _++) {
                const b = randomService.genRandomInteger(modulus);
                const x = randomService.genRandomInteger(modulus);
                const expected = b.modPow(x, modulus);
                const result = BigIntegerOperations.modExponentiate(b, x, modulus);
                expect(expected.equals(result)).toBe(true);
            }
        });

        test("negative exponent", () => {
            for (let _ = 0; _ < 100; _++) {
                const m = ImmutableBigInteger.fromString("4294967279", 10);
                const b = randomService.genRandomInteger(m);
                const x = randomService.genRandomInteger(m).negate();
                const expected = b.modPow(x, m);
                const result = BigIntegerOperations.modExponentiate(b, x, m);
                expect(expected.equals(result)).toBe(true);
            }
        });
    });
});


/**
 * Tests the multiModExp method.
 * <p>
 * The tests run are:
 * <ul>
 *     <li>specific inputs give the expected output</li>
 *     <li>null inputs throw a {@link NullPointerError}</li>
 *     <li>empty lists throw an {@link IllegalArgumentError}</li>
 *     <li>bases or exponents containing null throws an {@link IllegalArgumentError</li>
 *     <li>bases and exponents of different lengths throw an {@link IllegalArgumentError}</li>
 *     <li>a modulus that is even or smaller than 2 throws an {@link IllegalArgumentError}</li>
 *     <li>if b = (b_0), x = (x_0) then multiModExp(b, x, m) = modExp(b_0, x_0, m)</li>
 *     <li>negative exponent(s) throws an {@link IllegalArgumentError}</li>
 *     <li>commutativity: multiModExp((b_0, b_1), (x_0, x_1), m) = multiModExp((b_1, b_0), (x_1, x_0), m)</li>
 *     <li>Zero exponents: multiModExp((b_0, ..., b_k, ..., b_n), (x_0, ..., 0, ..., x_n), m) = multiModExp((b_0, ..., b_n), (x_0, ..., x_n), m)</li>
 *     <li>One bases: multiModExp((b_0, ..., 1, ..., b_n), (x_0, ..., x_k, ..., x_n), m) = multiModExp((b_0, ..., b_n), (x_0, ..., x_n), m)</li>
 * </ul>
 */
describe("Method 'multiModExp' validations", () => {

    interface MultiModExpArgument {
        bases: ImmutableBigInteger[];
        exponents: ImmutableBigInteger[];
        modulus: ImmutableBigInteger;
    }

    interface MultiModExpArgumentWithResult {
        argument: MultiModExpArgument;
        result: ImmutableBigInteger;
    }

    let modulus: ImmutableBigInteger;

    beforeEach(() => {
        modulus = randomService.genRandomInteger(MAX_VALUE).multiply(TWO).add(THREE);
    });

    function provideValidInputs(): MultiModExpArgumentWithResult[] {
        return [
            {argument: {bases: [TWO, THREE], exponents: [TWO, ONE], modulus: FIVE}, result: TWO},
            {argument: {bases: [TWO, THREE], exponents: [TWO, ONE], modulus: SEVEN}, result: FIVE},
            {argument: {bases: [TWO, THREE], exponents: [TWO, ONE], modulus: NINE}, result: THREE},
            {argument: {bases: [TWO, THREE], exponents: [TWO, ONE], modulus: ELEVEN}, result: ONE},
            {argument: {bases: [TWO, THREE], exponents: [THREE, TWO], modulus: FIVE}, result: TWO},
            {argument: {bases: [TWO, THREE], exponents: [THREE, TWO], modulus: SEVEN}, result: TWO},
            {argument: {bases: [TWO, THREE], exponents: [THREE, TWO], modulus: NINE}, result: ZERO},
            {argument: {bases: [TWO, THREE], exponents: [THREE, TWO], modulus: ELEVEN}, result: SIX},
            {argument: {bases: [ONE, TWO, THREE], exponents: [ONE, TWO, THREE], modulus: ELEVEN}, result: NINE}
        ];
    }

	describe("multiModExp with valid input", () => {
        test.each(provideValidInputs())("bases=$argument.bases, exponents=$argument.exponents, and modulus=$argument.modulus return $result", ({argument, result}) => {
		    expect(result.equals(BigIntegerOperations.multiModExp(argument.bases, argument.exponents, argument.modulus))).toBe(true);
        });
	});

	test("multiModExp with null lists", () => {
        const listOfOne = [ ONE ];
		expect(() => BigIntegerOperations.multiModExp(null, listOfOne, modulus)).toThrow(NullPointerError);
		expect(() => BigIntegerOperations.multiModExp(listOfOne, null, modulus)).toThrow(NullPointerError);
		expect(() => BigIntegerOperations.multiModExp(listOfOne, listOfOne, null)).toThrow(NullPointerError);
	});

    test("multiModExp with empty lists", () => {
        const emptyList: ImmutableBigInteger[] = [ ];
        expect(() => BigIntegerOperations.multiModExp(emptyList, emptyList, modulus)).toThrow(IllegalArgumentError);
    });

    test("multiModExp with lists containing null", () => {
        const listWithNull: ImmutableBigInteger[] = [ ONE, null, TWO ];
        const listWithoutNull: ImmutableBigInteger[] = [ ONE, TWO, THREE ];
        expect(() => BigIntegerOperations.multiModExp(listWithNull, listWithoutNull, modulus)).toThrow(IllegalArgumentError);
        expect(() => BigIntegerOperations.multiModExp(listWithoutNull, listWithNull, modulus)).toThrow(IllegalArgumentError);
    });

    test("multiModExp mismatched size", () => {
        const bases = [ ONE, TWO ];
        const exponents = [ ONE ];
        expect(() => BigIntegerOperations.multiModExp(bases, exponents, modulus)).toThrow(IllegalArgumentError);
    });

	test("multiModExp invalid modulus", () => {
        const bases = [ ONE, TWO ];
        const exponents = [ ONE, THREE ];
		expect(() => BigIntegerOperations.multiModExp(bases, exponents, ONE)).toThrow(IllegalArgumentError);
		expect(() => BigIntegerOperations.multiModExp(bases, exponents, TWO)).toThrow(IllegalArgumentError);
        const modulusPlusOne = modulus.add(ONE);
		expect(() => BigIntegerOperations.multiModExp(bases, exponents, modulusPlusOne)).toThrow(IllegalArgumentError);
	});

    test("multiModExp with bases and exponents of size one", () => {
        const b = randomService.genRandomInteger(modulus);
        const e = randomService.genRandomInteger(modulus);
        const bases = [ b ];
        const exponents = [ e ];
        const expected = BigIntegerOperations.modExponentiate(b, e, modulus);
        expect(expected.equals(BigIntegerOperations.multiModExp(bases, exponents, modulus))).toBe(true);
    });

    test("multiModExp - commutativity", () => {
        const b1 = randomService.genRandomInteger(modulus);
        const b2 = randomService.genRandomInteger(modulus);
        const e1 = randomService.genRandomInteger(modulus);
        const e2 = randomService.genRandomInteger(modulus);

        const bases12 = [b1, b2];
        const exponents12 = [e1, e2];
        const result12 = BigIntegerOperations.multiModExp(bases12, exponents12, modulus);

        const bases21 = [b2, b1];
        const exponents21 = [e2, e1];
        const result21 = BigIntegerOperations.multiModExp(bases21, exponents21, modulus);

        expect(result12.equals(result21)).toBe(true);
    });

    test("multiModExp with zero exponents", () => {
        const size = randomService.genRandomInteger(ImmutableBigInteger.fromNumber(31)).add(ONE).intValue();
        const bases = randomService.genRandomVector(modulus, size).elements.map(e => e.value);
        const exponents = randomService.genRandomVector(modulus, size).elements.map(e => e.value);
        const expected = BigIntegerOperations.multiModExp(bases, exponents, modulus);

        for (let i = 0; i < size; i++) {
            const testBases: ImmutableBigInteger[] = [...bases, bases[i]];
            testBases[i] = randomService.genRandomInteger(modulus);

            const testExponents = [...exponents, exponents[i]];
            testExponents[i] = ZERO;

            expect(expected.equals(BigIntegerOperations.multiModExp(testBases, testExponents, modulus))).toBe(true);
        }
    });

    test("multiModExp with one base", () => {
        const size = randomService.genRandomInteger(ImmutableBigInteger.fromNumber(31)).add(ONE).intValue();
        const bases = randomService.genRandomVector(modulus, size).elements.map(e => e.value);
        const exponents = randomService.genRandomVector(modulus, size).elements.map(e => e.value);
        const expected = BigIntegerOperations.multiModExp(bases, exponents, modulus);

        for (let i = 0; i < size; i++) {
            const testBases: ImmutableBigInteger[] = [...bases, bases[i]];
            testBases[i] = ONE;

            const testExponents = [...exponents, exponents[i]];
            testExponents[i] = randomService.genRandomInteger(modulus);

            expect(expected.equals(BigIntegerOperations.multiModExp(testBases, testExponents, modulus))).toBe(true);
        }
    });

    function provideListSizes(): number[] {
        return [1, 2, 31, 32, 33, 63, 64, 65];
    }

    describe("multiModExp with different list sizes", () => {
       test.each(provideListSizes())("size=$n", (n) => {
           const bases = randomService.genRandomVector(modulus, n).elements.map(e => e.value);
           const exponents = randomService.genRandomVector(modulus, n).elements.map(e => e.value);

           let expected = ONE;
           Array.from(Array(n).keys()).forEach(i => {
               const exp = BigIntegerOperations.modExponentiate(bases[i], exponents[i], modulus);
               expected = BigIntegerOperations.modMultiply(expected, exp, modulus);
           });
           expect(expected.equals(BigIntegerOperations.multiModExp(bases, exponents, modulus))).toBe(true);
       });
    });
});


/**
 * Tests the modInvert method.
 * <p>
 * The tests run are:
 * <ul>
 *     <li>specific inputs give the expected output</li>
 *     <li>null inputs throw a {@link NullPointerError}</li>
 *     <li>modulus m <= 1 throws an {@link IllegalArgumentError}</li>
 *     <li>gcd(a, m) &ne; 1 throws an {@link IllegalArgumentError}</li>
 *     <li>inverse of identity: 1^(-1) = 1</li>
 *     <li>inverse of m-1: (m-1)^(-1) = m-1</li>
 *     <li>multiplication with inverse: a^(-1) * a = 1</li>
 *     <li>extended Euclidian algorithm: <i>ax</i> + <i>my</i> = gcd(<i>a</i>, <i>m</i>). For gcd(<i>a</i>, <i>m</i>) = 1, modInvert(a, m) = x</li>
 * </ul>
 */
describe("Method 'modInvert' validations", () => {

    let modulus: ImmutableBigInteger;

    beforeEach(() => {
        modulus = randomService.genRandomInteger(MAX_VALUE).multiply(TWO).add(THREE);
    });

    interface ModInvertArgument {
        number: ImmutableBigInteger;
        modulus: ImmutableBigInteger;
    }

    interface ModInvertArgumentWithResult {
        argument: ModInvertArgument;
        result: ImmutableBigInteger;
    }

    function provideInversions(): ModInvertArgumentWithResult[] {
        return [
            {argument: {number: THREE, modulus: FIVE}, result: TWO},
            {argument: {number: FIVE, modulus: SEVEN}, result: THREE},
            {argument: {number: THREE, modulus: ELEVEN}, result: FOUR},
            {argument: {number: ImmutableBigInteger.fromNumber(18), modulus: ImmutableBigInteger.fromNumber(197)}, result: ELEVEN},
            {argument: {number: SIX, modulus: ImmutableBigInteger.fromNumber(197)}, result: ImmutableBigInteger.fromNumber(33)},
            {argument: {number: FIVE, modulus: ImmutableBigInteger.fromNumber(197)}, result: ImmutableBigInteger.fromNumber(79)}
        ];
    }

	describe("modInvert with valid arguments", () => {
        test.each(provideInversions())("number=$argument.number, modulus=$argument.modulus", ({argument, result}) => {
		    expect(result.equals(BigIntegerOperations.modInvert(argument.number, argument.modulus))).toBe(true);
        });
	});

	test("modInvert null arguments", () => {
		expect(() => BigIntegerOperations.modInvert(null, SEVEN)).toThrow(NullPointerError);
		expect(() => BigIntegerOperations.modInvert(ONE, null)).toThrow(NullPointerError);
	});

	test("modInvert invalid modulus", () => {
		expect(() => BigIntegerOperations.modInvert(ONE, ONE)).toThrow(IllegalArgumentError);
	});

    function provideInvalidCases(): ModInvertArgument[] {
        return [
            {number: TWO, modulus: FOUR},
            {number: THREE, modulus: NINE},
            {number: ZERO, modulus: ELEVEN},
            {number: ImmutableBigInteger.fromNumber(15), modulus: ImmutableBigInteger.fromNumber(25)},
            {number: ImmutableBigInteger.fromNumber(14), modulus: ImmutableBigInteger.fromNumber(49)},
            {number: ImmutableBigInteger.fromNumber(33), modulus: ImmutableBigInteger.fromNumber(121)}
        ];
    }

	describe("modInvert non invertible element", () => {
        test.each(provideInvalidCases())("number=$argument.number, modulus=$argument.modulus", (argument) => {
		    expect(() => BigIntegerOperations.modInvert(argument.number, argument.modulus)).toThrow(IllegalArgumentError);
        });
	});

    test("modInvert identity", () => {
        expect(ONE.equals(BigIntegerOperations.modInvert(ONE, modulus))).toBe(true);
    });

    test("modInvert m-1", () => {
        const mMinusOne = modulus.subtract(ONE);
        expect(mMinusOne.equals(BigIntegerOperations.modInvert(mMinusOne, modulus))).toBe(true);
    });

    test("modInvert multiply with inverse", () => {
        let a: ImmutableBigInteger;
        do {
            a = randomService.genRandomInteger(modulus.subtract(ONE)).add(ONE);
        } while (!a.gcd(modulus).equals(ONE));
        const aInverted = BigIntegerOperations.modInvert(a, modulus);
        expect(ONE.equals(BigIntegerOperations.modMultiply(aInverted, a, modulus))).toBe(true);
    });

    interface ExtendedGCD {
        gcd: ImmutableBigInteger,
        x: ImmutableBigInteger,
        y: ImmutableBigInteger
    }


    /**
     * Calculates the greatest common divisor (gcd) of two integers <i>a</i> and <i>b</i> and the unique integers <i>x, y</i>
     * such that <i>ax</i> + <i>by</i> = gcd(<i>a</i>, <i>b</i>).
     * <p>
     * If gcd(<i>a</i>, <i>b</i>) = 1, then <i>x</i> = <i>a</i><sup>-1</sup>
     * @param a the first integer
     * @param b the second integer
     * @return (gcd(a, b), x, y) such that ax + by = gcd(a, b)
     */
    function extendedGCD( a: ImmutableBigInteger, b: ImmutableBigInteger): ExtendedGCD {
        if (b.equals(ZERO)) {
            return {gcd: a, x: ONE, y: ZERO};
        }

        const next = extendedGCD(b, a.mod(b));
        const x = next.y;
        const y = next.x.subtract((a.divide(b)).multiply(next.y));

        return {gcd: next.gcd, x: x, y: y};
    }

    test("modInvert compare with extended euclidian algorithm", () => {
        let a: ImmutableBigInteger;
        do {
            a = randomService.genRandomInteger(modulus.subtract(ONE)).add(ONE);
        } while (!a.gcd(modulus).equals(ONE));
        expect(extendedGCD(a, modulus).x.mod(modulus).equals(BigIntegerOperations.modInvert(a, modulus))).toBe(true);
    });
})
