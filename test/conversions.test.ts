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
import { NullPointerError } from '../src/error/null_pointer_error';
import { ImmutableBigInteger } from '../src/immutable_big_integer';
import { ImmutableUint8Array } from '../src/immutable_uint8Array';
import { IllegalArgumentError } from '../src/error/illegal_argument_error';
import { TestRandomService } from './tools/math/test_random_service';
import {
    byteArrayToInteger,
    integerToByteArray,
    integerToFixedLengthByteArray,
    integerToString,
    isWellFormedUtf16,
    stringToByteArray,
    stringToInteger,
} from '../src/conversions';

const randomService = new TestRandomService();

// Hand-computed UTF-8 encodings of the code points around and beyond the surrogate range U+D800..U+DFFF.
const utf8EncodingVectors: [string, string, number[]][] = [
    ['U+D7FF, last code point before the surrogate range', '\uD7FF', [0xed, 0x9f, 0xbf]],
    ['U+E000, first code point after the surrogate range', '\uE000', [0xee, 0x80, 0x80]],
    [
        'U+D7FF and U+E000 around the surrogate range',
        '\uD7FF\uE000',
        [0xed, 0x9f, 0xbf, 0xee, 0x80, 0x80],
    ],
    ['U+20AC €, 3-byte sequence', '€', [0xe2, 0x82, 0xac]],
    ['lowest surrogate pair U+D800 U+DC00, i.e. U+10000', '\uD800\uDC00', [0xf0, 0x90, 0x80, 0x80]],
    [
        'highest surrogate pair U+DBFF U+DFFF, i.e. U+10FFFF',
        '\uDBFF\uDFFF',
        [0xf4, 0x8f, 0xbf, 0xbf],
    ],
    ['U+1F600 😀, surrogate pair', '😀', [0xf0, 0x9f, 0x98, 0x80]],
    [
        'surrogate pair between ASCII characters encoded as one code point',
        'A\uD83D\uDE00B',
        [0x41, 0xf0, 0x9f, 0x98, 0x80, 0x42],
    ],
    ['U+10FFFF between ASCII characters', 'a\uDBFF\uDFFFb', [0x61, 0xf4, 0x8f, 0xbf, 0xbf, 0x62]],
    [
        'surrogate pair followed by an ASCII character',
        '\uD800\uDC00A',
        [0xf0, 0x90, 0x80, 0x80, 0x41],
    ],
    [
        'ASCII character followed by a surrogate pair',
        'A\uD800\uDC00',
        [0x41, 0xf0, 0x90, 0x80, 0x80],
    ],
    [
        'two consecutive surrogate pairs',
        '\uD800\uDC00\uD800\uDC00',
        [0xf0, 0x90, 0x80, 0x80, 0xf0, 0x90, 0x80, 0x80],
    ],
];

// Code units at and around both ends of the high and low surrogate ranges, plus ordinary characters.
const codeUnits: number[] = [0x41, 0xd7ff, 0xd800, 0xd83d, 0xdbff, 0xdc00, 0xde00, 0xdfff, 0xe000];

// Oracle: the native String.prototype.isWellFormed (ES2024), not available at the ECMAScript target of this project.
function isWellFormed(s: string): boolean {
    return (s as unknown as { isWellFormed(): boolean }).isWellFormed();
}

function randomWellFormedString(length: number): string {
    const codePointRanges: number[][] = [
        [0x00, 0x7f],
        [0x80, 0x7ff],
        [0x800, 0xd7ff],
        [0xe000, 0xffff],
        [0x10000, 0x10ffff],
    ];
    let s = '';
    for (let i = 0; i < length; i++) {
        const [min, max] = codePointRanges[randomService.nextInt(codePointRanges.length)];
        s += String.fromCodePoint(min + randomService.nextInt(max - min + 1));
    }
    return s;
}

function randomCodeUnitString(): string {
    return String.fromCharCode(
        ...Array.from(
            { length: randomService.nextInt(9) },
            () => codeUnits[randomService.nextInt(codeUnits.length)],
        ),
    );
}

describe('Conversions', () => {
    describe('integerToByteArray', () => {
        test('with null throws NullPointerError', () => {
            expect(() => integerToByteArray(null)).toThrow(NullPointerError);
        });

        test('of zero returns empty byte array', () => {
            const zero = ImmutableBigInteger.ZERO;
            const expected = ImmutableUint8Array.from([]);
            const converted = integerToByteArray(zero);
            expect(converted).toEqual(expected);
        });

        test.each([
            [ImmutableBigInteger.fromNumber(128), ImmutableUint8Array.from([0x80])],
            [ImmutableBigInteger.fromNumber(255), ImmutableUint8Array.from([0xff])],
            [ImmutableBigInteger.fromNumber(256), ImmutableUint8Array.from([1, 0])],
            [
                ImmutableBigInteger.fromString('2147483648'),
                ImmutableUint8Array.from([0x80, 0, 0, 0]),
            ],
        ])('of specific value returns expected bytes (%#)', (value, expected) => {
            expect(integerToByteArray(value)).toEqual(expected);
        });

        test('with negative input throws IllegalArgumentError', () => {
            const value = ImmutableBigInteger.fromNumber(-1);
            expect(() => integerToByteArray(value)).toThrow(IllegalArgumentError);
        });

        test('produces canonical form without leading zeros', () => {
            for (let i = 0; i < 10; i++) {
                const size = randomService.nextInt(32) + 1;
                const value = randomService
                    .genRandomIntegerOfLength(size)
                    .add(ImmutableBigInteger.ONE);
                const converted = integerToByteArray(value);

                expect(converted.length).toBeGreaterThan(0);
                expect(converted.get(0)).not.toBe(0);
            }
        });

        test('round-trip preserves value', () => {
            for (let i = 0; i < 10; i++) {
                const size = randomService.nextInt(32) + 1;
                const value = randomService.genRandomIntegerOfLength(size);
                const cycledValue = byteArrayToInteger(integerToByteArray(value));
                expect(cycledValue.equals(value)).toBe(true);
            }
        });
    });

    describe('integerToFixedLengthByteArray of', () => {
        test('null biginteger throws', () => {
            expect(() => integerToFixedLengthByteArray(null, 1)).toThrow(NullPointerError);
        });

        test('negative biginteger throws', () => {
            expect(() =>
                integerToFixedLengthByteArray(ImmutableBigInteger.fromNumber(-1), 1),
            ).toThrow(IllegalArgumentError);
        });

        test('m smaller than byte length of x throws', () => {
            const value: ImmutableBigInteger = ImmutableBigInteger.fromNumber(256);

            expect(() => integerToFixedLengthByteArray(value, 1)).toThrow(
                new IllegalArgumentError(
                    'The desired length m must be greater than or equal to the byte length of x.',
                ),
            );
        });

        test('non-integer length throws', () => {
            expect(() => integerToFixedLengthByteArray(ImmutableBigInteger.ZERO, 3.5)).toThrow(
                new IllegalArgumentError(
                    'The desired length must be an integer. [desired length: 3.5]',
                ),
            );
        });

        test('null length throws', () => {
            expect(() => integerToFixedLengthByteArray(ImmutableBigInteger.ZERO, null)).toThrow(
                NullPointerError,
            );
        });

        test('zero biginteger with length 1 is one zero byte', () => {
            const expected: ImmutableUint8Array = ImmutableUint8Array.from([0]);
            const converted: ImmutableUint8Array = integerToFixedLengthByteArray(
                ImmutableBigInteger.ZERO,
                1,
            );

            expect(expected).toEqual<ImmutableUint8Array>(converted);
        });

        test('zero biginteger with length 2 is two zero bytes', () => {
            const expected: ImmutableUint8Array = ImmutableUint8Array.from([0, 0]);
            const converted: ImmutableUint8Array = integerToFixedLengthByteArray(
                ImmutableBigInteger.ZERO,
                2,
            );

            expect(expected).toEqual<ImmutableUint8Array>(converted);
        });

        test('256 biginteger with length 2 is two bytes', () => {
            const expected: ImmutableUint8Array = ImmutableUint8Array.from([1, 0]);
            const converted: ImmutableUint8Array = integerToFixedLengthByteArray(
                ImmutableBigInteger.fromNumber(256),
                2,
            );

            expect(expected).toEqual<ImmutableUint8Array>(converted);
        });

        test('256 biginteger with length 4 is zero-padded', () => {
            const expected: ImmutableUint8Array = ImmutableUint8Array.from([0, 0, 1, 0]);
            const converted: ImmutableUint8Array = integerToFixedLengthByteArray(
                ImmutableBigInteger.fromNumber(256),
                4,
            );

            expect(expected).toEqual<ImmutableUint8Array>(converted);
        });

        test('with m equal to byte length is same as integerToByteArray', () => {
            const randomService = new TestRandomService();
            for (let i = 0; i < 100; i++) {
                const value: ImmutableBigInteger = randomService
                    .genRandomInteger(ImmutableBigInteger.fromNumber(32))
                    .add(ImmutableBigInteger.ONE);
                const byteLen = Math.max(Math.ceil(value.bitLength() / 8), 1);

                expect(integerToFixedLengthByteArray(value, byteLen)).toEqual(
                    integerToByteArray(value),
                );
            }
        });
    });

    describe('byteArrayToInteger', () => {
        test('with null throws NullPointerError', () => {
            expect(() => byteArrayToInteger(null)).toThrow(NullPointerError);
        });

        test('with empty byte array returns zero', () => {
            expect(
                byteArrayToInteger(ImmutableUint8Array.from([])).equals(ImmutableBigInteger.ZERO),
            ).toBe(true);
        });

        test('large byte array 0x01 0x00 ... 0x00 returns the corresponding power of 256', () => {
            const bytes = new Uint8Array(200000);
            bytes[0] = 0x01;

            expect(
                byteArrayToInteger(ImmutableUint8Array.from(bytes)).equals(
                    ImmutableBigInteger.ONE.shiftLeft(8 * (bytes.length - 1)),
                ),
            ).toBe(true);
        });

        test.each([
            [ImmutableUint8Array.from([0x80]), ImmutableBigInteger.fromNumber(128)],
            [ImmutableUint8Array.from([0x00]), ImmutableBigInteger.ZERO],
            [ImmutableUint8Array.from([0x00, 0x00]), ImmutableBigInteger.ZERO],
            [ImmutableUint8Array.from([0x00, 0x80]), ImmutableBigInteger.fromNumber(128)],
            [ImmutableUint8Array.from([1, 0]), ImmutableBigInteger.fromNumber(256)],
        ])('of specific bytes returns expected value (%#)', (bytes, expected) => {
            expect(byteArrayToInteger(bytes).equals(expected)).toBe(true);
        });

        test.each([
            [ImmutableUint8Array.from([0x00, 0x01]), ImmutableUint8Array.from([0x01])],
            [ImmutableUint8Array.from([0x00, 0x00, 0x01]), ImmutableUint8Array.from([0x01])],
        ])(
            'canonicalization: re-encoding non-canonical input removes leading zeros (%#)',
            (nonCanonical, expectedCanonical) => {
                expect(integerToByteArray(byteArrayToInteger(nonCanonical))).toEqual(
                    expectedCanonical,
                );
            },
        );

        test('round-trip preserves value', () => {
            for (let i = 0; i < 10; i++) {
                const size = randomService.nextInt(32) + 1;
                const value = randomService.genRandomIntegerOfLength(size);
                const cycledValue = byteArrayToInteger(integerToByteArray(value));
                expect(cycledValue.equals(value)).toBe(true);
            }
        });

        test('optimized implementation is equivalent to specification', () => {
            const boundaryByteArrays: ImmutableUint8Array[] = [
                ImmutableUint8Array.from([]),
                ImmutableUint8Array.from([0x00]),
                ImmutableUint8Array.from([0xff]),
                ImmutableUint8Array.from([0x00, 0x00, 0x80]),
                ImmutableUint8Array.from([0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]),
            ];
            const randomByteArrays: ImmutableUint8Array[] = Array.from({ length: 200 }, () =>
                randomService.randomBytes(randomService.nextInt(400)),
            );
            const randomByteArraysWithLeadingZeros: ImmutableUint8Array[] = Array.from(
                { length: 10 },
                (_, leadingZeros) =>
                    ImmutableUint8Array.from([
                        ...new Array<number>(leadingZeros).fill(0x00),
                        ...randomService.randomBytes(48).toArray(),
                    ]),
            );

            [
                ...boundaryByteArrays,
                ...randomByteArrays,
                ...randomByteArraysWithLeadingZeros,
            ].forEach(bytes =>
                expect(byteArrayToInteger(bytes).equals(byteArrayToIntegerSpec(bytes))).toBe(true),
            );
        });

        function byteArrayToIntegerSpec(B: ImmutableUint8Array): ImmutableBigInteger {
            let x: ImmutableBigInteger = ImmutableBigInteger.ZERO;
            for (let i = 0; i < B.length; i++) {
                x = ImmutableBigInteger.BYTE_BASE.multiply(x).add(
                    ImmutableBigInteger.fromNumber(B.get(i)),
                );
            }
            return x;
        }
    });

    describe('stringToInteger', () => {
        test('with null throws NullPointerError', () => {
            expect(() => stringToInteger(null)).toThrow(NullPointerError);
        });

        test.each([
            ['0', ImmutableBigInteger.ZERO],
            ['1', ImmutableBigInteger.ONE],
            ['1001', ImmutableBigInteger.fromNumber(1001)],
            ['0021', ImmutableBigInteger.fromNumber(21)],
        ])('with valid input "%s" returns expected value', (s, expected) => {
            expect(stringToInteger(s).equals(expected)).toBe(true);
        });

        test('with all zeros returns zero', () => {
            expect(stringToInteger('0000').equals(ImmutableBigInteger.ZERO)).toBe(true);
        });

        test('with large 100+ digit input is handled correctly', () => {
            const largeDecimalString = '1' + '0'.repeat(99);
            const converted = stringToInteger(largeDecimalString);
            expect(integerToString(converted)).toBe(largeDecimalString);
        });

        test.each([
            [''],
            ['A'],
            ['1A'],
            ['A1'],
            ['+1'],
            ['1+'],
            ['-1'],
            ['1-'],
            ['1 1'],
            [' 1'],
            ['1 '],
        ])('with invalid input "%s" throws IllegalArgumentError', s => {
            expect(() => stringToInteger(s)).toThrow(
                new IllegalArgumentError(
                    `The string to convert ${s} is not a valid non-negative decimal representation of a BigInteger.`,
                ),
            );
        });

        test('random decimal strings with and without leading zeros return the same value as the generic radix conversion', () => {
            for (let i = 0; i < 100; i++) {
                const value: ImmutableBigInteger = randomService.genRandomIntegerOfLength(
                    randomService.genRandomIntegerInRange(1, 3073),
                );
                // Decimal representation by the generic radix conversion of the VTS library.
                const s: string = value.toBigInteger().value.toString(10);

                expect(stringToInteger(s).equals(value)).toBe(true);
                expect(stringToInteger(`000${s}`).equals(value)).toBe(true);
            }
        });
    });

    describe('integerToString', () => {
        test('with null throws NullPointerError', () => {
            expect(() => integerToString(null)).toThrow(NullPointerError);
        });

        test('with negative input throws IllegalArgumentError', () => {
            expect(() => integerToString(ImmutableBigInteger.fromNumber(-1))).toThrow(
                IllegalArgumentError,
            );
        });

        test.each([
            [ImmutableBigInteger.ZERO, '0'],
            [ImmutableBigInteger.fromNumber(42), '42'],
        ])('of specific value returns expected string (%#)', (value, expected) => {
            expect(integerToString(value)).toBe(expected);
        });

        test('random values return the same string as the generic radix conversion', () => {
            for (let i = 0; i < 100; i++) {
                const value: ImmutableBigInteger = randomService.genRandomIntegerOfLength(
                    randomService.genRandomIntegerInRange(1, 3073),
                );

                expect(integerToString(value)).toBe(value.toBigInteger().value.toString(10));
            }
        });
    });

    describe('integerToString round-trip', () => {
        test('zero preserves value', () => {
            const value = ImmutableBigInteger.ZERO;
            const cycledValue = stringToInteger(integerToString(value));
            expect(cycledValue.equals(value)).toBe(true);
        });

        test('random BigInteger preserves value', () => {
            for (let i = 0; i < 10; i++) {
                const size = randomService.nextInt(32) + 1;
                const value = randomService.genRandomIntegerOfLength(size);
                const cycledValue = stringToInteger(integerToString(value));
                expect(cycledValue.equals(value)).toBe(true);
            }
        });
    });

    describe('stringToByteArray', () => {
        test('with null throws NullPointerError', () => {
            expect(() => stringToByteArray(null)).toThrow(NullPointerError);
        });

        test('with empty string returns empty byte array', () => {
            expect(stringToByteArray('')).toEqual(ImmutableUint8Array.from([]));
        });

        // The unpaired surrogate cases of the Java implementation (ConversionsTest).
        test.each([
            ['unpaired high surrogate', '\uD800'],
            ['unpaired low surrogate', '\uDC00'],
            ['high surrogate at the end', 'text\uD800'],
            ['low surrogate at the beginning', '\uDC00text'],
        ])('with %s throws IllegalArgumentError', (_description, str) => {
            expect(() => stringToByteArray(str)).toThrow(IllegalArgumentError);
            expect(() => stringToByteArray(str)).toThrow(
                'The string cannot be encoded as UTF-8 because it contains an unpaired UTF-16 surrogate.',
            );
        });

        // Examples of the specification (table "Example representations of different strings").
        test.each([
            ['ABC', ImmutableUint8Array.from([0x41, 0x42, 0x43])],
            ['Ä', ImmutableUint8Array.from([0xc3, 0x84])],
            ['1001', ImmutableUint8Array.from([0x31, 0x30, 0x30, 0x31])],
            ['1A', ImmutableUint8Array.from([0x31, 0x41])],
        ])('specification example "%s" returns expected UTF-8 bytes', (input, expected) => {
            expect(stringToByteArray(input)).toEqual(expected);
        });

        test.each(utf8EncodingVectors)(
            'with %s returns expected UTF-8 bytes',
            (_description, input, expected) => {
                expect(stringToByteArray(input)).toEqual(ImmutableUint8Array.from(expected));
            },
        );

        test('random well-formed strings return the same bytes as the Node.js UTF-8 encoder', () => {
            for (let i = 0; i < 1000; i++) {
                const s: string = randomWellFormedString(randomService.nextInt(50));

                expect(stringToByteArray(s)).toEqual(
                    ImmutableUint8Array.from(new Uint8Array(Buffer.from(s, 'utf8'))),
                );
            }
        });

        test('long random well-formed string with many surrogate pairs returns the same bytes as the Node.js UTF-8 encoder', () => {
            const s: string = randomWellFormedString(100000);

            expect(s.length).toBeGreaterThan(100000);
            expect(stringToByteArray(s)).toEqual(
                ImmutableUint8Array.from(new Uint8Array(Buffer.from(s, 'utf8'))),
            );
        });

        test('random UTF-16 sequences throw IllegalArgumentError exactly when they are not well-formed, otherwise return the Node.js UTF-8 bytes', () => {
            for (let i = 0; i < 10000; i++) {
                const s: string = randomCodeUnitString();

                if (isWellFormedUtf16(s)) {
                    expect(stringToByteArray(s)).toEqual(
                        ImmutableUint8Array.from(new Uint8Array(Buffer.from(s, 'utf8'))),
                    );
                } else {
                    expect(() => stringToByteArray(s)).toThrow(IllegalArgumentError);
                }
            }
        });
    });

    describe('isWellFormedUtf16', () => {
        test('with null throws NullPointerError', () => {
            expect(() => isWellFormedUtf16(null)).toThrow(NullPointerError);
        });

        test('with empty string returns true', () => {
            expect(isWellFormedUtf16('')).toBe(true);
        });

        test.each([
            ['lowest high surrogate U+D800 alone', '\uD800'],
            ['highest high surrogate U+DBFF alone', '\uDBFF'],
            ['lowest low surrogate U+DC00 alone', '\uDC00'],
            ['highest low surrogate U+DFFF alone', '\uDFFF'],
            ['high surrogate at the beginning', '\uD800text'],
            ['high surrogate in the middle', 'te\uD800xt'],
            ['high surrogate at the end', 'text\uD800'],
            ['low surrogate at the beginning', '\uDC00text'],
            ['low surrogate in the middle', 'te\uDC00xt'],
            ['low surrogate at the end', 'text\uDC00'],
            ['low surrogate before high surrogate', '\uDC00\uD800'],
            ['low surrogate before high surrogate in the middle', 'te\uDC00\uD800xt'],
            ['high surrogate followed by an ordinary character', '\uD800A'],
            ['high surrogate followed by another high surrogate', '\uD800\uD800'],
            ['low surrogate followed by another low surrogate', '\uDC00\uDC00'],
            ['unpaired high surrogate before a surrogate pair', '\uD800\uD800\uDC00'],
            ['unpaired low surrogate after a surrogate pair', '\uD800\uDC00\uDC00'],
        ])('with %s returns false', (_description, str) => {
            expect(isWellFormedUtf16(str)).toBe(false);
        });

        test.each(utf8EncodingVectors)('with %s returns true', (_description, input) => {
            expect(isWellFormedUtf16(input)).toBe(true);
        });

        test('random UTF-16 sequences are well-formed exactly when the native String.prototype.isWellFormed says so', () => {
            let wellFormedCount = 0;
            let malformedCount = 0;

            for (let i = 0; i < 10000; i++) {
                const s: string = randomCodeUnitString();

                if (isWellFormed(s)) {
                    wellFormedCount++;
                } else {
                    malformedCount++;
                }

                expect(isWellFormedUtf16(s)).toBe(isWellFormed(s));
            }

            expect(wellFormedCount).toBeGreaterThan(0);
            expect(malformedCount).toBeGreaterThan(0);
        });
    });
});
