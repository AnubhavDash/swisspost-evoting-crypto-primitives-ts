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
declare module 'vjsc' {
    export namespace verificatum {
        export namespace arithm {
            export namespace li {
                export function lsbit(x: number[]): number;
            }

            export class ModPowProd {
                constructor(bases: LargeInteger[], modulus: LargeInteger);

                modPowProd(exponents: LargeInteger[]): LargeInteger;
            }

            export class FixModPow {
                static optimalWidth(bitLength: number, size: number): number;

                constructor(basis: LargeInteger, modulus: LargeInteger, size: number, width?: number);

                modPow(exponent: LargeInteger): LargeInteger;
            }

            export class LargeInteger {
                static ZERO: LargeInteger;
                static ONE: LargeInteger;
                static TWO: LargeInteger;

                constructor(sign: number, value: number[]); // case 1) sign + explicit value
                constructor(bitlength: number, randomSource: crypto.RandomSource); // case 2) length and random source
                constructor(value: number[]); // case 3) byte array
                constructor(hexString: string); // case 4) hex string
                // constructor() // case 5) byte tree
                constructor(value: number); // case 6) size of initial 0-filled array

                sign: number;
                value: number[];
                length: number;

                abs(): LargeInteger;

                add(term: LargeInteger): LargeInteger;

                bitLength(): number;

                cmp(other: LargeInteger): number;

                divQR(divisor: LargeInteger): LargeInteger[];

                equals(other: LargeInteger): boolean;

                egcd(other: LargeInteger): LargeInteger[];

                getBit(index: number): number;

                iszero(): boolean;

                legendre(prime: LargeInteger): number;

                mod(modulus: LargeInteger): LargeInteger;

                modAdd(term: LargeInteger, modulus: LargeInteger): LargeInteger;

                modInv(prime: LargeInteger): LargeInteger;

                modMul(factor: LargeInteger, modulus: LargeInteger): LargeInteger;

                modPow(exponent: LargeInteger, modulus: LargeInteger, naive?: boolean): LargeInteger;

                modSub(term: LargeInteger, modulus: LargeInteger): LargeInteger;

                mul(factor: LargeInteger): LargeInteger;

                neg(): LargeInteger;

                shiftRight(offset: number): LargeInteger;

                shiftLeft(offset: number): LargeInteger;

                square(): LargeInteger;

                sub(term: LargeInteger): LargeInteger;

                toByteArray(byteSize?: number): number[];

                toHexString(): string;
            }
        }

        export namespace crypto {
            export interface RandomSource {
                getBytes(len: number): number[];
            }

            export class RandomDevice implements RandomSource {
                getBytes(len: number): number[];
            }
        }

        export namespace util {
            export function byteArrayToHex(array: number[]): string;

            export function hexToByteArray(hex: string): number[];
        }
    }
}
