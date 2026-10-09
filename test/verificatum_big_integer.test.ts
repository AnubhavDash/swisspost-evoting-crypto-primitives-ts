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
import { IllegalArgumentError } from '../src/error/illegal_argument_error';
import { TestRandomService } from './tools/math/test_random_service';
import { VerificatumBigInteger } from '../src/verificatum_big_integer';
import { verificatum } from 'vts';

jest.mock('vts', () => {
    // Require the original module to not be mocked...
    const originalModule = jest.requireActual('vts');

    return {
        __esModule: true, // Use it when dealing with esModules
        ...originalModule,
    };
});

const DEFAULT_SIZE = 30;

beforeEach(() => {
    jest.resetAllMocks();
});

describe('VerificatumBigInteger operations', () => {
    const randomService: TestRandomService = new TestRandomService();

    describe('static values', () => {
        test('ONE', () => {
            expect(VerificatumBigInteger.ONE.intValue()).toBe(1);
        });

        test('TEN', () => {
            expect(VerificatumBigInteger.TEN.intValue()).toBe(10);
        });
    });

    describe('constructors', () => {
        describe('case 1 -- sign and number[]', () => {
            test('12', () => {
                expect(new VerificatumBigInteger(1, Array.of(12)).intValue()).toBe(12);
            });
            test('255', () => {
                expect(new VerificatumBigInteger(1, Array.of(255)).intValue()).toBe(255);
            });
            test('256', () => {
                expect(new VerificatumBigInteger(1, Array.of(256)).intValue()).toBe(256);
            });
            test('12345678', () => {
                expect(new VerificatumBigInteger(1, Array.of(12345678)).intValue()).toBe(12345678);
            });
            test('[2,2]', () => {
                expect(new VerificatumBigInteger(1, Array.from([2, 2])).intValue()).toBe(
                    2 ** DEFAULT_SIZE * 2 + 2,
                );
            });
        });

        describe('case 3 -- byte array', () => {
            test('0x0100', () => {
                let bigInteger = new VerificatumBigInteger(Array.from([0x01, 0x00]));
                expect(bigInteger.intValue()).toBe(0x0100);
            });
            test('0xffff', () => {
                let bigInteger = new VerificatumBigInteger(Array.from([0xff, 0xff]));
                expect(bigInteger.intValue()).toBe(0xffff);
            });
            test('empty array is zero', () => {
                expect(
                    new VerificatumBigInteger(Array.from<number>([])).equals(
                        VerificatumBigInteger.ZERO,
                    ),
                ).toBe(true);
            });
            test('leading zero bytes are ignored', () => {
                expect(new VerificatumBigInteger(Array.from([0x00, 0x00, 0x80])).intValue()).toBe(
                    0x80,
                );
            });
        });

        describe('case 4 -- hex string', () => {
            test('0x0100', () => {
                let bigInteger = new VerificatumBigInteger('0100');
                expect(bigInteger.intValue()).toBe(0x0100);
            });
            test('0xffff', () => {
                let bigInteger = new VerificatumBigInteger('ffff');
                expect(bigInteger.intValue()).toBe(0xffff);
            });
            test.each([
                ['0', 0],
                ['-0', 0],
                ['000D', 13],
                ['d', 13],
                ['aBcDeF', 0xabcdef],
                ['-fff', -0xfff],
                ['-80', -0x80],
                ['1fffffffffffff', Number.MAX_SAFE_INTEGER],
            ])('valid hex string "%s" returns %d', (s, expected) => {
                expect(new VerificatumBigInteger(s).intValue()).toBe(expected);
                expect(new VerificatumBigInteger(s, 16).intValue()).toBe(expected);
            });
            test.each([
                ['80', 128],
                ['FF', 255],
                ['8000', 32768],
                ['FFFF', 65535],
                ['-80', -128],
                ['-FF', -255],
                ['-8000', -32768],
                ['-FFFF', -65535],
            ])('hex string "%s" with the highest bit set returns %d', (s, expected) => {
                expect(new VerificatumBigInteger(s).intValue()).toBe(expected);
                expect(new VerificatumBigInteger(s, 16).intValue()).toBe(expected);
            });
            test.each([
                ['0', 0],
                ['00', 0],
                ['1', 1],
                ['01', 1],
                ['F', 15],
                ['0F', 15],
                ['FF', 255],
                ['100', 256],
                ['ABC', 2748],
                ['FFF', 4095],
                ['1000', 4096],
                ['-1', -1],
                ['-F', -15],
                ['-100', -256],
                ['-ABC', -2748],
            ])('odd- and even-length hex string "%s" returns %d', (s, expected) => {
                expect(new VerificatumBigInteger(s).intValue()).toBe(expected);
                expect(new VerificatumBigInteger(s, 16).intValue()).toBe(expected);
            });
            test.each([[''], ['-'], ['0x1F'], ['+1F'], ['1G'], [' 1F'], ['--1']])(
                'malformed hex string "%s" throws IllegalArgumentError',
                s => {
                    expect(() => new VerificatumBigInteger(s)).toThrow(IllegalArgumentError);
                    expect(() => new VerificatumBigInteger(s, 16)).toThrow(IllegalArgumentError);
                },
            );
        });

        describe('case 6 -- number', () => {
            test('42', () => {
                let bigInteger = new VerificatumBigInteger(42);
                expect(bigInteger.intValue()).toBe(42);
            });

            test('longer int', () => {
                let bigInteger = new VerificatumBigInteger(2 ** 29 + 43);
                expect(bigInteger.intValue()).toBe(2 ** 29 + 43);
            });

            test('max safe int', () => {
                let bigInteger = new VerificatumBigInteger(Number.MAX_SAFE_INTEGER);
                expect(bigInteger.intValue()).toBe(Number.MAX_SAFE_INTEGER);
            });
        });
    });

    describe('add', () => {
        describe('1+1=2', () => {
            expect(VerificatumBigInteger.ONE.add(VerificatumBigInteger.ONE).intValue()).toBe(2);
        });
        describe('maxInt + 1 = maxInt+1', () => {
            let maxInt = new VerificatumBigInteger(Number.MAX_SAFE_INTEGER);
            expect(maxInt.add(VerificatumBigInteger.ONE).intValue()).toBe(
                Number.MAX_SAFE_INTEGER + 1,
            );
        });
    });

    describe('modExp', () => {
        describe('9**2 mod 11 = 4', () => {
            let two = new VerificatumBigInteger('2');
            let nine = new VerificatumBigInteger('9');
            let eleven = new VerificatumBigInteger('b');

            let four = new VerificatumBigInteger('4');

            expect(nine.modPow(two, eleven)).toEqual(four);
        });

        describe('(-3)**(-6) mod 7 = 1', () => {
            let minusThree = new VerificatumBigInteger('3').negate();
            expect(minusThree.intValue()).toBe(-3);
            let minusSix = new VerificatumBigInteger('6').negate();
            expect(minusSix.intValue()).toBe(-6);
            let seven = new VerificatumBigInteger('7');
            expect(seven.intValue()).toBe(7);

            // negative base
            let four = minusThree.mod(seven);

            // negative exponent
            let two = four.modInverse(seven);
            let six = minusSix.negate();

            let bigInteger = two.modPow(six, seven);
            expect(bigInteger.intValue()).toBe(1);
        });
    });

    describe('toByteArray', () => {
        test('positive numbers', () => {
            expect(new VerificatumBigInteger('ff').toByteArray()).toEqual([0xff]);
            expect(new VerificatumBigInteger('fffffff').toByteArray()).toEqual([
                0xf, 0xff, 0xff, 0xff,
            ]);
            expect(new VerificatumBigInteger('ffffffff').toByteArray()).toEqual([
                0xff, 0xff, 0xff, 0xff,
            ]);
        });

        test('negative numbers', () => {
            expect(() => new VerificatumBigInteger('-1').toByteArray()).toThrow(
                IllegalArgumentError,
            );
        });
    });

    describe('toString', () => {
        describe('zero', () => {
            test.each([
                ['hex string "0"', new VerificatumBigInteger('0')],
                ['hex string "-0"', new VerificatumBigInteger('-0')],
                ['hex string "00"', new VerificatumBigInteger('00')],
                ['hex string "-00"', new VerificatumBigInteger('-00')],
                ['hex string "000"', new VerificatumBigInteger('000', 16)],
                ['decimal string "0"', new VerificatumBigInteger('0', 10)],
                ['decimal string "-0"', new VerificatumBigInteger('-0', 10)],
                ['decimal string "000"', new VerificatumBigInteger('000', 10)],
                ['decimal string "-000"', new VerificatumBigInteger('-000', 10)],
                ['number 0', new VerificatumBigInteger(0)],
                ['ZERO', VerificatumBigInteger.ZERO],
                ['negated ZERO', VerificatumBigInteger.ZERO.negate()],
                ['ONE - ONE', VerificatumBigInteger.ONE.subtract(VerificatumBigInteger.ONE)],
            ])('from %s returns "0" in decimal and "00" in hexadecimal', (_description, value) => {
                expect(value.toString(10)).toBe('0');
                expect(value.toString(16)).toBe('00');
            });
        });

        describe('decimal', () => {
            test('from c4d955cc', () => {
                let value = 0xc4d955cc;
                let bigInt = new VerificatumBigInteger(value);
                expect(bigInt.toString(10)).toEqual(value.toString(10));
            });
            test('from 357747', () => {
                let value = 357747;
                let bigInt = new VerificatumBigInteger(value);
                expect(bigInt.toString(10)).toEqual(value.toString(10));
            });
            test('no leading 0 for small values', () => {
                expect(new VerificatumBigInteger(1).toString()).toBe('1');
                expect(new VerificatumBigInteger(4).toString()).toBe('4');
                expect(new VerificatumBigInteger(9).toString()).toBe('9');
            });
            test.each([
                ['0', '0', VerificatumBigInteger.ZERO],
                ['-255', '-255', new VerificatumBigInteger('ff').negate()],
                ['-2^28', '-268435456', new VerificatumBigInteger('10000000').negate()],
            ])('%s returns "%s"', (_description, expected, value) => {
                expect(value.toString(10)).toBe(expected);
            });
            test('random values return the same decimal string as the generic radix conversion', () => {
                for (let i = 0; i < 100; i++) {
                    const value = randomService
                        .genRandomIntegerOfLength(randomService.genRandomIntegerInRange(1, 3073))
                        .toBigInteger();
                    expect(value.toString(10)).toBe(value.value.toString(10));
                    expect(value.negate().toString(10)).toBe(value.negate().value.toString(10));
                }
            });
        });

        describe('hexadecimal', () => {
            test.each([
                ['0', '00', VerificatumBigInteger.ZERO],
                ['13', '0D', new VerificatumBigInteger(13)],
                ['255', 'FF', new VerificatumBigInteger(255)],
                ['256', '0100', new VerificatumBigInteger(256)],
                ['2^28', '10000000', new VerificatumBigInteger(2 ** 28)],
                ['2^28 - 1', '0FFFFFFF', new VerificatumBigInteger(2 ** 28 - 1)],
                ['-255', '-FF', new VerificatumBigInteger(255).negate()],
                ['-256', '-0100', new VerificatumBigInteger(256).negate()],
                ['hex string "-1"', '-01', new VerificatumBigInteger('-1')],
                ['hex string "-f"', '-0F', new VerificatumBigInteger('-f')],
                ['hex string "-ff"', '-FF', new VerificatumBigInteger('-ff')],
                ['hex string "-fff"', '-0FFF', new VerificatumBigInteger('-fff')],
                ['hex string "-0fff"', '-0FFF', new VerificatumBigInteger('-0fff')],
            ])('%s returns the normalized "%s"', (_description, expected, value) => {
                expect(value.toString(16)).toBe(expected);
            });
            test('random values round-trip through the hexadecimal string', () => {
                for (let i = 0; i < 100; i++) {
                    const value = randomService
                        .genRandomIntegerOfLength(randomService.genRandomIntegerInRange(1, 3073))
                        .toBigInteger();
                    expect(new VerificatumBigInteger(value.toString(16)).equals(value)).toBe(true);
                    expect(
                        new VerificatumBigInteger(value.negate().toString(16)).equals(
                            value.negate(),
                        ),
                    ).toBe(true);
                }
            });
            test('random hex strings return the same value as the generic radix conversion', () => {
                for (let i = 0; i < 100; i++) {
                    const value = randomService
                        .genRandomIntegerOfLength(randomService.genRandomIntegerInRange(1, 3073))
                        .toBigInteger();
                    const hex = value.value.toString(16);
                    expect(
                        new VerificatumBigInteger(hex).equals(
                            new VerificatumBigInteger(new verificatum.arithm.LI(hex)),
                        ),
                    ).toBe(true);
                }
            });
        });
    });

    describe('decimal string constructor', () => {
        test.each([
            ['0', 0],
            ['000', 0],
            ['-0', 0],
            ['0042', 42],
            ['-42', -42],
            ['123456789012345', 123456789012345],
            ['-123456789012345', -123456789012345],
        ])('valid decimal string "%s" returns %d', (s, expected) => {
            expect(new VerificatumBigInteger(s, 10).intValue()).toBe(expected);
        });
        test.each([
            [''],
            ['-'],
            ['0x1F'],
            ['1F'],
            [' 1'],
            ['1 '],
            ['1.0'],
            ['1e3'],
            ['+42'],
            ['+0'],
            ['-+42'],
        ])('malformed decimal string "%s" throws IllegalArgumentError', s => {
            expect(() => new VerificatumBigInteger(s, 10)).toThrow(IllegalArgumentError);
        });
        test('random decimal strings return the same value as the generic radix conversion', () => {
            for (let i = 0; i < 100; i++) {
                const value = randomService
                    .genRandomIntegerOfLength(randomService.genRandomIntegerInRange(1, 3073))
                    .toBigInteger();
                expect(new VerificatumBigInteger(value.value.toString(10), 10).equals(value)).toBe(
                    true,
                );
                expect(
                    new VerificatumBigInteger(value.negate().value.toString(10), 10).equals(
                        value.negate(),
                    ),
                ).toBe(true);
            }
        });
    });

    describe('differential tests against the previous VTS-based implementation', () => {
        const LI = verificatum.arithm.LI;
        // All exponents up to several VTS words (28 bits each), plus the boundaries of common bit lengths up to 3072 bits.
        const BOUNDARY_EXPONENTS: number[] = [
            ...Array.from({ length: 131 }, (_, k) => k),
            255,
            256,
            257,
            1023,
            1024,
            1025,
            2047,
            2048,
            2049,
            3071,
            3072,
            3073,
        ];
        const MAX_RANDOM_BYTE_LENGTH = 384;
        const HEX_DIGITS = '0123456789abcdefABCDEF';

        // Hexadecimal string constructor before the linear-time parsing.
        const previousFromHex = (s: string): VerificatumBigInteger =>
            new VerificatumBigInteger(new LI(s));

        // Decimal string constructor before the linear-time parsing, verbatim.
        // It is only correct for non-negative strings and negative strings of at most 8 characters.
        const previousFromDecimal = (s: string): VerificatumBigInteger => {
            const parts = s.match(/[^]{1,8}/g);
            let acc = VerificatumBigInteger.ZERO.value;
            for (const part of parts) {
                const factor = new LI((10 ** part.length).toString(16));
                const current = Number.parseInt(part, 10);
                acc = acc.mul(factor).add(new LI(current.toString(16)));
            }
            return new VerificatumBigInteger(acc);
        };

        // toString before the linear-time conversion, verbatim.
        // Its hexadecimal normalization padded the minus sign of odd-length negative values, e.g. "0-FF" for -255, so the hexadecimal comparison
        // only covers non-negative values. The normalized hexadecimal strings of negative values are covered by golden vectors.
        const previousToString = (value: VerificatumBigInteger, radix: number): string => {
            let stringValue = value.value.toString(radix);
            if (radix === 16) {
                if (stringValue.length % 2 !== 0) {
                    stringValue = `0${stringValue}`;
                }
                stringValue = stringValue.toUpperCase();
            }
            return stringValue;
        };

        // 2^k - 1, 2^k and 2^k + 1 for k in BOUNDARY_EXPONENTS, as hexadecimal strings.
        const powerOfTwoBoundaries = (): string[] =>
            BOUNDARY_EXPONENTS.map(k => BigInt(1) << BigInt(k))
                .flatMap(p => [p - BigInt(1), p, p + BigInt(1)])
                .map(b => b.toString(16));

        // Random non-empty hexadecimal string of up to MAX_RANDOM_BYTE_LENGTH bytes, encoded independently of the implementations under test.
        const randomHexDigits = (): string =>
            Array.from(
                randomService
                    .randomBytes(1 + randomService.nextInt(MAX_RANDOM_BYTE_LENGTH))
                    .toArray(),
                b => b.toString(16).padStart(2, '0'),
            ).join('');

        const randomHexString = (): string => {
            const mixedCase = Array.from(randomHexDigits(), c =>
                randomService.nextInt(2) === 0 ? c.toLowerCase() : c.toUpperCase(),
            ).join('');
            return '0'.repeat(randomService.nextInt(4)) + mixedCase;
        };

        const randomDecimalString = (): string => BigInt(`0x${randomHexDigits()}`).toString(10);

        const randomValue = (): VerificatumBigInteger => previousFromHex(randomHexDigits());

        describe('hex string constructor', () => {
            test('returns the same value for all hex strings of up to 2 digits in both cases and of 3 digits in lower case, with and without minus sign', () => {
                const strings: string[] = [''];
                for (let length = 1; length <= 3; length++) {
                    const digits =
                        length <= 2 ? HEX_DIGITS : HEX_DIGITS.toLowerCase().substring(0, 16);
                    strings.push(
                        ...strings
                            .filter(s => s.length === length - 1)
                            .flatMap(s => Array.from(digits, d => s + d)),
                    );
                }

                for (const s of strings.filter(s => s.length > 0).flatMap(s => [s, `-${s}`])) {
                    expect(new VerificatumBigInteger(s).equals(previousFromHex(s))).toBe(true);
                    expect(new VerificatumBigInteger(s, 16).equals(previousFromHex(s))).toBe(true);
                }
            });

            test('returns the same value for 2^k - 1, 2^k and 2^k + 1 at the boundary exponents, with and without minus sign', () => {
                for (const s of powerOfTwoBoundaries().flatMap(s => [s, `-${s}`])) {
                    expect(new VerificatumBigInteger(s).equals(previousFromHex(s))).toBe(true);
                }
            });

            test('returns the same value for random hex strings of up to 3072 bits with leading zeros and mixed case, with and without minus sign', () => {
                for (let i = 0; i < 100; i++) {
                    const s = randomHexString();

                    expect(new VerificatumBigInteger(s).equals(previousFromHex(s))).toBe(true);
                    expect(
                        new VerificatumBigInteger(`-${s}`).equals(previousFromHex(`-${s}`)),
                    ).toBe(true);
                }
            });

            test.each([
                [''],
                ['-'],
                ['+1F'],
                ['0x1F'],
                ['1G'],
                [' 1F'],
                ['1F '],
                ['--1'],
                ['-+1'],
                ['1-'],
            ])('rejects the malformed hex string "%s" like before', s => {
                expect(() => previousFromHex(s)).toThrow();
                expect(() => new VerificatumBigInteger(s)).toThrow(IllegalArgumentError);
            });
        });

        describe('decimal string constructor', () => {
            test('returns the same value for all decimal strings from 0 to 2999, with and without leading zeros and minus sign', () => {
                for (let n = 0; n < 3000; n++) {
                    for (const s of [`${n}`, `000${n}`, `-${n}`]) {
                        expect(
                            new VerificatumBigInteger(s, 10).equals(previousFromDecimal(s)),
                        ).toBe(true);
                    }
                }
            });

            test('returns the same value for 2^k - 1, 2^k and 2^k + 1 at the boundary exponents', () => {
                for (const hex of powerOfTwoBoundaries()) {
                    const s = BigInt(`0x${hex}`).toString(10);

                    expect(new VerificatumBigInteger(s, 10).equals(previousFromDecimal(s))).toBe(
                        true,
                    );
                }
            });

            test('returns the same value for 10^k - 1, 10^k and 10^k + 1 up to k = 100 and around 2^1024 and 2^3072', () => {
                for (const k of [...Array.from({ length: 101 }, (_, k) => k), 308, 309, 924, 925]) {
                    const p = BigInt(`1${'0'.repeat(k)}`);
                    for (const s of [p - BigInt(1), p, p + BigInt(1)].map(b => b.toString(10))) {
                        expect(
                            new VerificatumBigInteger(s, 10).equals(previousFromDecimal(s)),
                        ).toBe(true);
                    }
                }
            });

            test('returns the same value for random decimal strings of up to 3072 bits with leading zeros', () => {
                for (let i = 0; i < 100; i++) {
                    const s = '0'.repeat(randomService.nextInt(4)) + randomDecimalString();

                    expect(new VerificatumBigInteger(s, 10).equals(previousFromDecimal(s))).toBe(
                        true,
                    );
                }
            });
        });

        describe('toString', () => {
            test('returns the same decimal and hexadecimal strings for all values from 0 to 4095', () => {
                for (let n = 0; n <= 4095; n++) {
                    const value = previousFromHex(n.toString(16));

                    expect(value.toString(10)).toBe(previousToString(value, 10));
                    expect(value.toString(16)).toBe(previousToString(value, 16));
                }
            });

            test('returns the same decimal string for all values from -4095 to -1', () => {
                for (let n = 1; n <= 4095; n++) {
                    const value = previousFromHex(`-${n.toString(16)}`);

                    expect(value.toString(10)).toBe(previousToString(value, 10));
                }
            });

            test('returns the same decimal and hexadecimal strings for 2^k - 1, 2^k and 2^k + 1 at the boundary exponents', () => {
                for (const hex of powerOfTwoBoundaries()) {
                    const value = previousFromHex(hex);

                    expect(value.toString(10)).toBe(previousToString(value, 10));
                    expect(value.negate().toString(10)).toBe(previousToString(value.negate(), 10));
                    expect(value.toString(16)).toBe(previousToString(value, 16));
                }
            });

            test('returns the same decimal and hexadecimal strings for random values of up to 3072 bits', () => {
                for (let i = 0; i < 100; i++) {
                    const value = randomValue();

                    expect(value.toString(10)).toBe(previousToString(value, 10));
                    expect(value.negate().toString(10)).toBe(previousToString(value.negate(), 10));
                    expect(value.toString(16)).toBe(previousToString(value, 16));
                }
            });
        });
    });

    let p3072 = new VerificatumBigInteger(
        'B7E151628AED2A6ABF7158809CF4F3C762E7160F38B4DA56A784D9045190CFEF324E7738926CFBE5F4BF8D8D8C31D763DA06C80ABB1185EB4F7C7B5757F5958490CFD47D7C19BB42158D9554F7B46BCED55C4D79FD5F24D6613C31C3839A2DDF8A9A276BCFBFA1C877C56284DAB79CD4C2B3293D20E9E5EAF02AC60ACC93ED874422A52ECB238FEEE5AB6ADD835FD1A0753D0A8F78E537D2B95BB79D8DCAEC642C1E9F23B829B5C2780BF38737DF8BB300D01334A0D0BD8645CBFA73A6160FFE393C48CBBBCA060F0FF8EC6D31BEB5CCEED7F2F0BB088017163BC60DF45A0ECB1BCD289B06CBBFEA21AD08E1847F3F7378D56CED94640D6EF0D3D37BE67008E186D1BF275B9B241DEB64749A47DFDFB96632C3EB061B6472BBF84C26144E49C2D04C324EF10DE513D3F5114B8B5D374D93CB8879C7D52FFD72BA0AAE7277DA7BA1B4AF1488D8E836AF14865E6C37AB6876FE690B571121382AF341AFE94F77BCF06C83B8FF5675F0979074AD9A787BC5B9BD4B0C5937D3EDE4C3A79396419CD7',
    );
    describe('run some modexps', () => {
        test('sample random modexp', () => {
            let base = new VerificatumBigInteger('4');

            let exponent = new TestRandomService()
                .genRandomIntegerOfLength(p3072.bitLength() - 1)
                .toBigInteger();

            expect(base.modPow(exponent, p3072)).toBeTruthy();
        });
    });
});
