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
import {ZqGroup} from "../../src/math/zq_group";
import {ZqElement} from "../../src/math/zq_element";
import {GroupVector} from "../../src/group_vector";
import {RandomService} from "../../src/math/random_service";
import {ImmutableArray} from "../../src/immutable_array";
import {BASE16_ALPHABET} from "../../src/math/base16-alphabet";
import {BASE64_ALPHABET} from "../../src/math/base64-alphabet";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {ImmutableBigInteger} from "../../src/immutable_big_integer";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {SecureRandomGenerator} from "../../src/generator/secure_random_generator";
import {ImmutableUint8Array} from "../../src/immutable_uint8Array";


const randomService: RandomService = new RandomService();
const genRandomBytesSpy = jest.spyOn(SecureRandomGenerator, "genRandomBytes");

describe('Random service validations', () => {

    /**
     * Tests the genRandomInteger method.
     * <p>
     * The tests run for genRandomInteger are:
     * <ul>
     *     <li>null argument throws a {@link NullPointerError}</li>
     *     <li>upperBound < 1 throws an {@link IllegalArgumentError}</li>
     *     <li>valid upperBounds stays within given bounds</li>
     *     <li>upperBound = 1 returns 0</li>
     *     <li>specific input provides expected output - the SecureRandomGenerator.genRandomBytes() method is mocked for this test</li>
     * </ul>
     */
    describe('genRandomInteger validations', () => {

        test("genRandomInteger with null argument", () => {
            expect(() => randomService.genRandomInteger(null)).toThrow(NullPointerError);
        });

        test("genRandomInteger with invalid upper bounds", () => {
            expect(() => randomService.genRandomInteger(ImmutableBigInteger.ZERO)).toThrow(IllegalArgumentError);
            const minusOne: ImmutableBigInteger = ImmutableBigInteger.ONE.negate();
            expect(() => randomService.genRandomInteger(minusOne)).toThrow(IllegalArgumentError);
        });

        test.each(Array(1000).fill(null))("genRandomInteger with valid values", () => {
            const upperBound: ImmutableBigInteger = ImmutableBigInteger.fromNumber(100);
            const randomInteger: ImmutableBigInteger = randomService.genRandomInteger(upperBound);

            expect(randomInteger.compareTo(upperBound) < 0).toBe(true);
            expect(randomInteger.signum() >= 0).toBe(true);
        });

        test("genRandomInteger with upperBound one", () => {
            expect(ImmutableBigInteger.ZERO.equals(randomService.genRandomInteger(ImmutableBigInteger.ONE))).toBe(true);
        });

        interface GenRandomIntegerArguments {
            randomBytes: ImmutableUint8Array[];
            upperBound: ImmutableBigInteger;
            expected: ImmutableBigInteger;
        }

        function provideGenRandomIntegerArguments(): GenRandomIntegerArguments[] {
            return [
                {randomBytes: [ImmutableUint8Array.from([3])], upperBound: ImmutableBigInteger.fromNumber(256), expected: ImmutableBigInteger.fromNumber(3)},
                {randomBytes: [ImmutableUint8Array.from([15, -128]), ImmutableUint8Array.from([0, -120])], upperBound: ImmutableBigInteger.fromNumber(257), expected: ImmutableBigInteger.fromNumber(136)},
                {randomBytes: [ImmutableUint8Array.from([-24, -14, 41, 72, -118, 51, -34, -1, 21, -83, 87, -35, 73, 3, -47, 98, 95, 64, 14, -34, 88, -49, 11,
                        -49, 57, 6, 56, 14, 79, -118, 37, 118])], upperBound: ImmutableBigInteger.ONE.shiftLeft(256), expected: ImmutableBigInteger.fromString("105364442788264984333136739844853292199584582463908523755720932756754023458166")},
                {randomBytes: [ImmutableUint8Array.from([-1, -128, -128, -128, -128]), ImmutableUint8Array.from([15, -128, -64, 100, 0]), ImmutableUint8Array.from([65, 45, -16, -121, 99])], upperBound: ImmutableBigInteger.ONE.shiftLeft(32).multiply(ImmutableBigInteger.fromNumber(10)), expected: ImmutableBigInteger.fromString("5065705315")}
            ]
        }

        describe("genRandomInteger with specific values", () => {
            test.each(provideGenRandomIntegerArguments())("m=$upperBound returns expected output $expected", ({randomBytes, upperBound, expected}) => {
                randomBytes.forEach((byteArray) => {
                    genRandomBytesSpy.mockReturnValueOnce(byteArray);
                });

                const randomInteger: ImmutableBigInteger = randomService.genRandomInteger(upperBound);
                expect(expected.equals(randomInteger)).toBe(true);
            });
        });
    });

    /**
     * Tests the genRandomVector method.
     * <p>
     * The tests run for genRandomVector are:
     * <ul>
     *     <li>null argument throws a {@link NullPointerError}</li>
     *     <li>invalid arguments throws an {@link IllegalArgumentError}</li>
     *     <li>valid arguments returns valid output</li>
     *     <li>length = 0 returns an empty {@link GroupVector}</li>
     *     <li>specific input provides expected output - the SecureRandomGenerator.genRandomBytes() method is mocked for this test</li>
     * </ul>
     */
    describe('genRandomVector validations', () => {

        test("genRandomVector with null argument", () => {
            expect(() => randomService.genRandomVector(null, 1)).toThrow(NullPointerError);
        });

        test("genRandomVector with invalid parameters", () => {
            const minusOne: ImmutableBigInteger = ImmutableBigInteger.ONE.negate();
            expect(() => randomService.genRandomVector(minusOne, 1)).toThrow(IllegalArgumentError);
            expect(() => randomService.genRandomVector(ImmutableBigInteger.ZERO, 1)).toThrow(IllegalArgumentError);
            expect(() => randomService.genRandomVector(ImmutableBigInteger.ONE, -1)).toThrow(IllegalArgumentError);
        });

        test.each(Array(100).fill(null))("genRandomVector test", () => {
            const upperBound: ImmutableBigInteger = ImmutableBigInteger.fromNumber(100);
            const length: number = 20;
            const randomVector: GroupVector<ZqElement, ZqGroup> = randomService.genRandomVector(upperBound, length);

            expect(length).toEqual(randomVector.size);
            expect(randomVector.elements.every(e => e.value.compareTo(upperBound) < 0)).toBe(true);
            expect(randomVector.elements.every(e => e.value.signum() >= 0)).toBe(true);
            expect(randomVector.elements.every(e => randomVector.elements[0].group.equals(e.group))).toBe(true);
        })

        test("genRandomVector with zero length", () => {
            expect(GroupVector.of().equals(randomService.genRandomVector(ImmutableBigInteger.TWO, 0))).toBe(true);
        });

        interface GenRandomVectorArguments {
            randomBytes: ImmutableUint8Array[];
            upperBound: ImmutableBigInteger;
            length: number;
            expected: GroupVector<ZqElement, ZqGroup>;
        }

        function provideGenRandomVectorArguments(): GenRandomVectorArguments[] {
            const randomBytes1 = [ImmutableUint8Array.from([3])];
            const upperBound1 = ImmutableBigInteger.fromNumber(256);
            const zqGroup1 = new ZqGroup(upperBound1);
            const expected1: GroupVector<ZqElement, ZqGroup> = GroupVector.of(ZqElement.create(ImmutableBigInteger.fromNumber(3), zqGroup1));

            const randomBytes2 = [ImmutableUint8Array.from([ 15, -128 ]),
                ImmutableUint8Array.from([ 0, -120 ]),
                ImmutableUint8Array.from([ 1, 0 ])];
            const upperBound2 = ImmutableBigInteger.fromNumber(257);
            const zqGroup2 = new ZqGroup(upperBound2);
            const expected2: GroupVector<ZqElement, ZqGroup> = GroupVector.of(ZqElement.create(136, zqGroup2), ZqElement.create(256, zqGroup2));

            const upperBound3 = ImmutableBigInteger.ONE.shiftLeft(256); // 32 bytes
            const zqGroup3 = new ZqGroup(upperBound3);
            const expectedByteArray31 = [ -24, -14, 41, 72, -118, 51, -34, -1, 21, -83, 87, -35, 73, 3, -47, 98, 95, 64, 14, -34, 88, -49, 11,
                -49, 57, 6, 56, 14, 79, -118, 37, 118 ];
            const expectedByteArray32 = [ 16, -14, 41, -72, 0, 51, -34, -1, 21, -83, 87, -35, 73, 19, -47, -87, 95, 64, 14, 49, 88, -49, 38,
                -9, 57, 2, 59, 14, 79, 118, 73, -118 ];
            const expectedByteArray33 = [ -13, -14, 14, 27, 118, -51, -78, 1, 22, -90, 83, -45, 72, 1, -48, 18, 99, -104, 14, -33, 82, -119, 9,
                -49, 50, 16, 58, 13, 97, -110, 87, 112 ];
            const randomBytes3 = [ImmutableUint8Array.from(expectedByteArray31), ImmutableUint8Array.from(expectedByteArray32), ImmutableUint8Array.from(expectedByteArray33)];
            const expected31 = ZqElement.create(ImmutableBigInteger.fromString("105364442788264984333136739844853292199584582463908523755720932756754023458166"), zqGroup3);
            const expected32 = ZqElement.create(ImmutableBigInteger.fromString("7664870499260374915109486482166228710323373217277373497362929556170718202250"), zqGroup3);
            const expected33 = ZqElement.create(ImmutableBigInteger.fromString("110339696560288985030694036574053236932430915467036718948465393576797090764656"), zqGroup3);
            const expected3: GroupVector<ZqElement, ZqGroup> = GroupVector.of(expected31, expected32, expected33);

            const upperBound4 = ImmutableBigInteger.ONE.shiftLeft(32).multiply(ImmutableBigInteger.fromNumber(10)); // 5 bytes
            const zqGroup4 = new ZqGroup(upperBound4);
            const randomBytes4 = [ImmutableUint8Array.from([ -1, -128, -128, -128, -128 ]),
            ImmutableUint8Array.from([ 15, -128, -64, 100, 0 ]),
            ImmutableUint8Array.from([ 65, 45, -16, -121, 99 ]),
            ImmutableUint8Array.from([ 76, 0, 7, 15, 31 ]),
            ImmutableUint8Array.from([ -119, -44, 123, -17, 2 ])];
            const expected41 = ZqElement.create(ImmutableBigInteger.fromString("5065705315"), zqGroup4);
            const expected42 = ZqElement.create(ImmutableBigInteger.fromString("42219597570"), zqGroup4);
            const expected4: GroupVector<ZqElement, ZqGroup> = GroupVector.of(expected41, expected42);

            return [
                {randomBytes: randomBytes1, upperBound: upperBound1, length: 1, expected: expected1},
                {randomBytes: randomBytes2, upperBound: upperBound2, length: 2, expected: expected2},
                {randomBytes: randomBytes3, upperBound: upperBound3, length: 3, expected: expected3},
                {randomBytes: randomBytes4, upperBound: upperBound4, length: 2, expected: expected4}
            ];
        }

        describe("genRandomVector with specific values", () => {
            test.each(provideGenRandomVectorArguments())("m=$upperBound and length=$length returns expected output $expected", ({randomBytes, upperBound, length, expected}) => {
                randomBytes.forEach((byteArray) => {
                    genRandomBytesSpy.mockReturnValueOnce(byteArray);
                });

                const randomInteger: GroupVector<ZqElement, ZqGroup> = randomService.genRandomVector(upperBound, length);
                expect(expected.equals(randomInteger)).toBe(true);
            });
        });

    });

    /**
     * Tests the nextInt method.
     * <p>
     * The tests run for nextInt are:
     * <ul>
     *     <li>null argument throws a {@link NullPointerError}</li>
     *     <li>upperBound < 1 throws an {@link IllegalArgumentError}</li>
     *     <li>valid upperBounds stays within given bounds</li>
     *     <li>upperBound = 1 returns 0</li>
     *     <li>specific input provides expected output - the SecureRandomGenerator.genRandomBytes() method is mocked for this test</li>
     * </ul>
     */
    describe('nextInt validations', () => {

        test("nextInt with null argument", () => {
            expect(() => randomService.nextInt(null)).toThrow(NullPointerError);
        });

        test("nextInt with invalid upper bounds", () => {
            expect(() => randomService.nextInt(0)).toThrow(IllegalArgumentError);
            expect(() => randomService.nextInt(-1)).toThrow(IllegalArgumentError);
        });

        describe("nextInt with valid inputs", () => {
            test.each(Array(1000).fill(null))("returns valid outputs", () => {
                const upperBound: number = 100;
                const randomNumber: number = randomService.nextInt(upperBound);

                expect(randomNumber < upperBound).toBe(true);
                expect(randomNumber >= 0).toBe(true);
            });
        });

        test("nextInt with upperBound=1 returns 0", () => {
            expect(0 === randomService.nextInt(1)).toBe(true);
        });

        interface NextIntArguments {
            randomBytes: ImmutableUint8Array[];
            upperBound: number;
            expected: number;
        }

        function provideGenRandomIntegerArguments(): NextIntArguments[] {
            return [
                {randomBytes: [ImmutableUint8Array.from([3])], upperBound: 256, expected: 3},
                {randomBytes: [ImmutableUint8Array.from([15, -128]), ImmutableUint8Array.from([0, -120])], upperBound: 257, expected: 136},
                {randomBytes: [ImmutableUint8Array.from([-1, -128, -128, -128, -128]), ImmutableUint8Array.from([15, -128, -64, 100, 0]), ImmutableUint8Array.from([65, 45, -16, -121, 99])], upperBound: Math.pow(2, 32) * 10, expected: 5065705315}
            ]
        }

        describe("nextInt with specific values", () => {
            test.each(provideGenRandomIntegerArguments())("m=$upperBound returns expected output $expected", ({randomBytes, upperBound, expected}) => {
                randomBytes.forEach((byteArray) => {
                    genRandomBytesSpy.mockReturnValueOnce(byteArray);
                });

                const randomInteger: number = randomService.nextInt(upperBound);
                expect(expected === randomInteger).toBe(true);
            });
        });
    });

    /**
     * Tests the genRandomString method.
     * <p>
     * The tests run for genRandomString are:
     * <ul>
     *     <li>null alphabet throws a {@link NullPointerError}</li>
     *     <li>negative length throws an {@link IllegalArgumentError}</li>
     *     <li>length = 0 returns an empty {@link string}</li>
     *     <li>valid arguments returns valid output: string has specified length and is in specified alphabet</li>
     *     <li>specific input provides expected output - the SecureRandomGenerator.genRandomBytes() method is mocked for this test</li>
     * </ul>
     */
    describe('genRandomString validations', () => {

        test("genRandomString with null argument", () => {
            expect(() => randomService.genRandomString(10, null)).toThrow(NullPointerError);
        });

        test("genRandomString with invalid inputs", () => {
            expect(() => randomService.genRandomString(-1, BASE16_ALPHABET)).toThrow(IllegalArgumentError);
            expect(() => randomService.genRandomString(10, ImmutableArray.from([]))).toThrow(IllegalArgumentError);
        });

        test("genRandomString with length = 0", () => {
            expect("" === randomService.genRandomString(0, BASE16_ALPHABET)).toBe(true);
        });

        describe("genRandomString with valid inputs", () => {
            test.each(Array(100).fill(null))("different lengths", () => {
                const length = randomService.nextInt(9999) + 1;
                const randomString: string = randomService.genRandomString(length, BASE16_ALPHABET);
                expect(randomString.length === length).toBe(true);
                randomString.split("").forEach(char => expect(BASE16_ALPHABET.includes(char)).toBe(true));
            });

            function provideAlphabets(): ImmutableArray<string>[] {
                return [BASE16_ALPHABET, BASE64_ALPHABET];
            }

            test.each(provideAlphabets())("different alphabets", (alphabet) => {
                const length = 100;
                const randomString: string = randomService.genRandomString(length, alphabet);
                expect(randomString.length === length).toBe(true);
                randomString.split("").forEach(char => expect(alphabet.includes(char)).toBe(true));
            });
        });

        interface GenRandomStringArguments {
            randomBytes: ImmutableUint8Array[];
            length: number;
            alphabet: ImmutableArray<string>;
            expected: string;
        }

        function provideGenRandomStringArguments(): GenRandomStringArguments[] {
            const randomBytesList3 = [ImmutableUint8Array.from([ 10 ]),
            ImmutableUint8Array.from([ -14 ])];

            const randomBytesList4 = [ImmutableUint8Array.from([ 80 ]),
            ImmutableUint8Array.from([ 7 ]), ImmutableUint8Array.from([ 10 ]), ImmutableUint8Array.from([ -118 ]),
            ImmutableUint8Array.from([ 19 ]), ImmutableUint8Array.from([ 6 ]), ImmutableUint8Array.from([ -60 ]),
            ImmutableUint8Array.from([ 12 ]), ImmutableUint8Array.from([ 13 ]), ImmutableUint8Array.from([ -15 ])];

            const randomBytesList9 = [ImmutableUint8Array.from([ 1 ]),
            ImmutableUint8Array.from([ 59 ]), ImmutableUint8Array.from([ 63 ])];

            const randomBytesList10 = [ImmutableUint8Array.from([ 36 ]),
            ImmutableUint8Array.from([ 72 ]), ImmutableUint8Array.from([ 28 ]), ImmutableUint8Array.from([ 62 ]),
            ImmutableUint8Array.from([ -68 ]), ImmutableUint8Array.from([ 56 ]), ImmutableUint8Array.from([ -61 ]),
            ImmutableUint8Array.from([ 18 ]), ImmutableUint8Array.from([ 26 ])];

            return [
                {randomBytes: randomBytesList3, length: 2, alphabet: BASE16_ALPHABET, expected: "A2"},
                {randomBytes: randomBytesList4, length: 10, alphabet: BASE16_ALPHABET, expected: "07AA364CD1"},
                {randomBytes: randomBytesList9, length: 3, alphabet: BASE64_ALPHABET, expected: "B7/"},
                {randomBytes: randomBytesList10, length: 9, alphabet: BASE64_ALPHABET, expected: "kIc+84DSa"}
            ];
        }

        describe("genRandomString with specific values", () => {
            test.each(provideGenRandomStringArguments())("different alphabets", ({randomBytes, length, alphabet, expected}) => {
                randomBytes.forEach((byteArray) => {
                    genRandomBytesSpy.mockReturnValueOnce(byteArray);
                });

                const result =randomService.genRandomString(length, alphabet);
                expect(expected === result).toBe(true);
            });
        })
    });

    /**
     * Tests the randomBytes method.
     * <p>
     * The tests run for randomBytes are:
     * <ul>
     *     <li>byteLength < 0 throws an {@link IllegalArgumentError}</li>
     *     <li>valid argument returns valid output: byte array has the desired size</li>
     *     <li>length = 0 returns an empty {@link ImmutableUint8Array}</li>
     *     <li>specific input provides expected output - the SecureRandom is mocked for this test</li>
     * </ul>
     */
    describe('randomBytes validations', () => {
        test("byteLength < 0 throws an IllegalArgumentError", () => {
            expect(() => randomService.randomBytes(-1)).toThrow(IllegalArgumentError);
        });

        test.each(Array(100).fill(null))("randomBytes with valid inputs", () => {
            const length = randomService.nextInt(10000);

            const randomBytes = randomService.randomBytes(length);
            expect(randomBytes.length === length).toBe(true);
        });

        test("byteLength = 0 returns an empty ImmutableUint8Array", () => {
            expect(randomService.randomBytes(0).length === 0).toBe(true);
        });

        function provideRandomBytes(): ImmutableUint8Array[] {
            return [
                ImmutableUint8Array.from([]),
                ImmutableUint8Array.from([ 0 ]),
                ImmutableUint8Array.from([ -128, 127, -126, 125 ]),
                ImmutableUint8Array.from([ 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 ]),
                ImmutableUint8Array.from([ -24, -14, 41, 72, -118, 51, -34, -1, 21, -83, 87, -35, 73, 3, -47, 98, 95, 64,
                    14, -34, 88, -49, 11, -49, 57, 6, 56, 14, 79, -118, 37, 118 ])
            ];
        }

        describe("randomBytes with specific input", () => {
            test.each(provideRandomBytes())("gives expected output", (bytes) => {
                genRandomBytesSpy.mockReturnValueOnce(bytes);

                const randomBytes = randomService.randomBytes(bytes.length);
                expect(bytes).toEqual(randomBytes);
            });
        });
    });

    /**
     * Tests the byteLength method.
     * <p>
     * The tests run for byteLength are:
     * <ul>
     *     <li>null argument throws a {@link NullPointerError}</li>
     *     <li>valid input returns the expected output: byteLength = ceil(bitLength / 8)</li>
     * </ul>
     */
    describe('byteLength validations', () => {
        test("byteLength with null argument", () => {
            expect(() => randomService.byteLength(null)).toThrow(NullPointerError)
        });

        interface ByteLengthArgument {
            n: ImmutableBigInteger;
            byteLength: number;
        }

        function provideByteLengths(): ByteLengthArgument[] {
            return [
                {n: ImmutableBigInteger.ONE.shiftLeft(23).negate(), byteLength: 3},
                {n: ImmutableBigInteger.ONE.shiftLeft(16).negate(), byteLength: 3},
                {n: ImmutableBigInteger.ONE.shiftLeft(15).negate(), byteLength: 2},
                {n: ImmutableBigInteger.ONE.shiftLeft(8).negate(), byteLength: 2},
                {n: ImmutableBigInteger.ONE.shiftLeft(7).negate(), byteLength: 1},
                {n: ImmutableBigInteger.ONE.negate(), byteLength: 1},
                {n: ImmutableBigInteger.ZERO, byteLength: 1},
                {n: ImmutableBigInteger.ONE, byteLength: 1},
                {n: ImmutableBigInteger.ONE.shiftLeft(7), byteLength: 1},
                {n: ImmutableBigInteger.ONE.shiftLeft(8), byteLength: 2},
                {n: ImmutableBigInteger.ONE.shiftLeft(15), byteLength: 2},
                {n: ImmutableBigInteger.ONE.shiftLeft(16), byteLength: 3},
                {n: ImmutableBigInteger.ONE.shiftLeft(23), byteLength: 3}
            ];
        }

        describe('bytesLength gives expected output', () => {
            test.each(provideByteLengths())("n=$n, expected byte length=$byteLength", ({n, byteLength}) => {
                expect(byteLength === randomService.byteLength(n)).toBe(true);
            });
        });
    });

});
