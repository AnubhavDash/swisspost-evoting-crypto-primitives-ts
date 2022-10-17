/*
 * Copyright 2022 Post CH Ltd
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
import {RandomService} from "../../src/math/random_service";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {ZqElement} from "../../src/math/zq_element";
import {GroupVector} from "../../src/group_vector";
import {ZqGroup} from "../../src/math/zq_group";
import {ImmutableBigInteger} from "../../src/immutable_big_integer";
import {checkNotNull} from "../../src/validation/preconditions";
import {ImmutableUint8Array} from "../../src/immutable_uint8Array";
import {byteArrayToInteger} from "../../src/conversions";
import {cutToBitLength} from "../../src/arrays";
import {BYTE_SIZE} from "../../src/constants";
import {verificatum} from "vts";
import RandomSource = verificatum.base.RandomSource;
import {SecureRandomGenerator} from "../../src/generator/secure_random_generator";


const randomService: RandomService = new RandomService();

describe('Random service validations', () => {
	test("genRandomInteger test", () => {
		const upperBound: ImmutableBigInteger = ImmutableBigInteger.fromNumber(100);
		for (let index = 0; index < 1000; index++) {
			const randomInteger: ImmutableBigInteger = randomService.genRandomInteger(upperBound);

			expect(randomInteger.compareTo(upperBound) < 0).toBe(true);
			expect(randomInteger.compareTo(ImmutableBigInteger.ZERO) >= 0).toBe(true);
		}
	});

	test("genRandomInteger with invalid upper bounds", () => {
		expect(() => randomService.genRandomInteger(null)).toThrow(NullPointerError);
		expect(() => randomService.genRandomInteger(ImmutableBigInteger.ZERO)).toThrow(IllegalArgumentError);
		const minusOne: ImmutableBigInteger = ImmutableBigInteger.ONE.negate();
		expect(() => randomService.genRandomInteger(minusOne)).toThrow(IllegalArgumentError);
	});

	let upperBound = ImmutableBigInteger.fromNumber(1000000);
	let randomGenerator = new SecureRandomGenerator();
	for (let i = 0; i < 1000; i++) {
		test("genRandomInteger is equivalent to specification", () => {
			let randomBytes1 = randomGenerator.getBytes(3);
			let randomBytes2 = randomGenerator.getBytes(3);
			let randomBytes3 = [0, ...randomGenerator.getBytes(2)]
			jest.mock("../../src/generator/secure_random_generator")
			let secureRandomGenerator1: SecureRandomGenerator = new SecureRandomGenerator();
			jest.spyOn(secureRandomGenerator1, 'getBytes').mockImplementation(() => [...randomBytes1]).mockImplementation(() => [...randomBytes2]).mockImplementation(() => [...randomBytes3])
			let randomService1 = new RandomService(secureRandomGenerator1);
			let result = randomService1.genRandomInteger(upperBound);

			jest.mock("../../src/generator/secure_random_generator")
			let secureRandomGenerator2: SecureRandomGenerator = new SecureRandomGenerator();
			jest.spyOn(secureRandomGenerator2, 'getBytes').mockImplementation(() => [...randomBytes1]).mockImplementation(() => [...randomBytes2]).mockImplementation(() => [...randomBytes3])
			let expectedResult = genRandomIntegerSpec(upperBound, secureRandomGenerator2);

			expect(expectedResult.equals(result)).toBe(true);
		});
	}

	test("genRandomVector test", () => {
		const upperBound: ImmutableBigInteger = ImmutableBigInteger.fromNumber(100);
		const length: number = 20;
		const randomVector: GroupVector<ZqElement, ZqGroup> = randomService.genRandomVector(upperBound, length);

		expect(length).toEqual(randomVector.size);
		expect(randomVector.elements.every(e => e.value.compareTo(upperBound) >= 0)).toBe(false);
		expect(randomVector.elements.every(e => randomVector.elements[0].group.equals(e.group))).toBe(true);
	});

	test("genRandomVector with invalid parameters", () => {
		expect(() => randomService.genRandomVector(null, 1)).toThrow(NullPointerError);
		expect(() => randomService.genRandomVector(ImmutableBigInteger.ZERO, 1)).toThrow(IllegalArgumentError);
		expect(() => randomService.genRandomVector(ImmutableBigInteger.ONE, 0)).toThrow(IllegalArgumentError);
	});

	test("nextInt test", () => {
		const upperBound: number = 100;
		for (let index = 0; index < 1000; index++) {
			const randomNumber: number = randomService.nextInt(upperBound);

			expect(randomNumber < upperBound).toBe(true);
			expect(randomNumber >= 0).toBe(true);
		}
	});

	test("nextInt with invalid upper bounds", () => {
		expect(() => randomService.nextInt(null)).toThrow(NullPointerError);
		expect(() => randomService.nextInt(0)).toThrow(IllegalArgumentError);
		expect(() => randomService.nextInt(-1)).toThrow(IllegalArgumentError);
	});

});

/**
 * This implementation is faithful to the specification.
 */
function genRandomIntegerSpec(upperBound: ImmutableBigInteger, randomSource: RandomSource): ImmutableBigInteger {
	const m: ImmutableBigInteger = checkNotNull(upperBound);
	const m_minus_one: ImmutableBigInteger = upperBound.subtract(ImmutableBigInteger.ONE);
	const length: number = byteLength(m_minus_one);
	const bitLength: number = m_minus_one.bitLength();
	let r: ImmutableBigInteger;
	do {
		let rBytes: ImmutableUint8Array = cutToBitLength(randomBytes(length, randomSource), bitLength);
		r = byteArrayToInteger(rBytes);
	} while (r.compareTo(m) >= 0);
	return r;
}

function byteLength(x: ImmutableBigInteger): number {
	checkNotNull(x);
	return Math.ceil(x.bitLength() / BYTE_SIZE);
}

function randomBytes(byteLength: number, randomSource: RandomSource): ImmutableUint8Array {
	return ImmutableUint8Array.from(randomSource.getBytes(byteLength));
}
