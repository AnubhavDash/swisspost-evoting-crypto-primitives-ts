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
import {sign_t, uli_t, verificatum} from 'vts';
import {SecureRandomGenerator} from "./generator/secure_random_generator";
import {checkArgument} from "./validation/preconditions";
import {IllegalArgumentError} from "./error/illegal_argument_error";
import LargeInteger = verificatum.arithm.LI;
import FixModPow = verificatum.arithm.FixModPow;
import ModPowProd = verificatum.arithm.ModPowProd;
import RandomSource = verificatum.base.RandomSource;

export class VerificatumBigInteger {
    static ZERO: VerificatumBigInteger = new VerificatumBigInteger(LargeInteger.ZERO);
    static ONE: VerificatumBigInteger = new VerificatumBigInteger(LargeInteger.ONE);
    static TWO: VerificatumBigInteger = new VerificatumBigInteger(LargeInteger.TWO);
    static TEN: VerificatumBigInteger = new VerificatumBigInteger(Array.of<number>(10));
    private static smallPrimes = 1 << 2 | 1 << 3 | 1 << 5 | 1 << 7 | 1 << 11 | 1 << 13 | 1 << 17 | 1 << 23;
    private static sP = new VerificatumBigInteger(VerificatumBigInteger.smallPrimes);
    public readonly value: LargeInteger;

    /**
     * Cosntructor 1
     * @param sign
     * @param value
     */
    constructor(sign: number, value: number[]);
    /**
     *
     * @param bitlength
     * @param randomSource
     */
    constructor(bitlength: number, randomSource: RandomSource); // case 2) length and random source
    constructor(value: number[]); // case 3) byte array
    constructor(hexString: string); // case 4) hex string
    // constructor() // case 5) byte tree
    constructor(value: number); // case 6) length of 0-filled underlying array
    constructor(value: LargeInteger); // Set the internal LargeInteger value
    constructor(value: string, radix: number) // Parse, either hex or decimal
    constructor(first: number | number[] | string | LargeInteger, second?: number[] | RandomSource | number) {
        if (second != null) {
            if (typeof first === "number") {
                if (Array.isArray(second)) {
                    this.value = new LargeInteger(first as sign_t, second as uli_t);
                } else {
                    this.value = new LargeInteger(first, <SecureRandomGenerator>second);
                }
            } else {
                if (typeof second === "number" && typeof first === "string") {
                    if (second === 16) {
                        this.value = new LargeInteger(first)
                    } else if (second === 10) {
                        let parts = first.match(/[^]{1,8}/g);
                        let acc = VerificatumBigInteger.ZERO.value;
                        for (let part of parts) {
                            let factor = new LargeInteger((10 ** part.length).toString(16))
                            let current = Number.parseInt(part, 10);
                            acc = acc.mul(factor).add(new LargeInteger(current.toString(16)))
                        }
                        this.value = acc;
                    } else {
                        throw IllegalArgumentError
                    }
                } else {
                    throw new Error("Invalid set of arguments");
                }
            }
        } else {
            if (Array.isArray(first)) {
                this.value = new LargeInteger(Array.from<number>(first));
            } else if (typeof first === "string") {
                this.value = new LargeInteger(first);
            } else if (typeof first === "number") {
                // Contrary to LargeInteger's own implementation, we don't need a constructor with a 0-filled array of size `first`
                // Instead, we have a constructor for fixed number values
                this.value = new LargeInteger((first).toString(16));
            } else if (first instanceof LargeInteger) {
                this.value = first;
            }
        }
    }

    static fixedTable(basis: VerificatumBigInteger, modulus: VerificatumBigInteger, expectedModExps: number): FixModPowTable {
        let fixModPow = new FixModPow(basis.value, modulus.value, expectedModExps);
        return new FixModPowTable(fixModPow);
    }

    static modPowProd(bases: VerificatumBigInteger[], exponents: VerificatumBigInteger[], modulus: VerificatumBigInteger): VerificatumBigInteger {
        let precomp = new ModPowProd(bases.map(b => b.value), modulus.value, 8);
        let result = precomp.modPowProd(exponents.map(e => e.value))
        return new VerificatumBigInteger(result);
    }

    private static lucasSequence(z: number, upperP: LargeInteger, upperQ: LargeInteger, d: LargeInteger, n: LargeInteger): LargeInteger[] {
        let upperD = new LargeInteger(z.toString(16));
        // first bit is significant -> start at k = 1 -> U_1 = P, V_1 = Q, Q^1 = Q
        let u_k = LargeInteger.ONE;
        let u_next: LargeInteger;
        let v_k = upperP;
        let v_next: LargeInteger;
        let q_k = upperQ;
        let q_next: LargeInteger;
        let k: number = 1;

        // iterate over bits, from most significant to least, skipping the first
        for (let i = d.bitLength() - 2; i >= 0; i--) {
            // Go from k -> 2k
            u_next = u_k.modMul(v_k, n);
            v_next = v_k.square().modSub(q_k.mul(LargeInteger.TWO), n)
            q_next = q_k.square().mod(n);

            k = 2 * k;
            u_k = u_next;
            v_k = v_next;
            q_k = q_next;

            if (d.getBit(i) === 1) {
                // Go from 2k -> 2k+1
                let u_num = upperP.mul(u_k).add(v_k);
                if (u_num.getBit(0) === 1) {
                    u_num = u_num.add(n);
                }
                u_next = u_num.shiftRight(1).mod(n);
                let v_num = upperD.mul(u_k).add(upperP.mul(v_k));
                if (v_num.getBit(0) === 1) {
                    v_num = v_num.add(n);
                }
                v_next = v_num.shiftRight(1).mod(n);
                q_next = q_k.modMul(upperQ, n)

                k = k + 1;
                u_k = u_next;
                v_k = v_next;
                q_k = q_next
            }
        }

        return [u_k, v_k, q_k];
    }

    abs(): VerificatumBigInteger {
        return new VerificatumBigInteger(this.value.abs());
    }

    add(other: VerificatumBigInteger): VerificatumBigInteger {
        return new VerificatumBigInteger(this.value.add(other.value))
    }

    bitLength(): number {
        return this.value.bitLength();
    }

    compareTo(other: VerificatumBigInteger): number {
        return this.value.cmp(other.value);
    }

    equals(other: VerificatumBigInteger): boolean {
        return this.value.cmp(other.value) == 0;
    }

    gcd(other: VerificatumBigInteger): VerificatumBigInteger {
        var egcd: LargeInteger[]
        if (this.value.sign == -1) {
            // VJSC gets stuck indefinitely if this.value is negative
            egcd = this.value.mod(other.value).egcd(other.value)
        } else {
            egcd = this.value.egcd(other.value)
        }
        if (egcd.length != 3) {
            throw new Error("Unexpected behaviour from VJSC's egcd");
        }
        return new VerificatumBigInteger(egcd[2]);
    }

    intValue(): number {
        let byteArray = this.value.toByteArray(32);
        let x = 0
        for (let byte of byteArray) {
            x = 256 * x + byte;
        }
        return this.value.sign == 1 ? x : -x;
    }

    isEven(): boolean {
        if (this.value.length > 0) {
            return (this.value.getBit(0) & 1) === 0;
        } else {
            return this.value.sign === 0;
        }
    }

    /**
     * Verifies if this number is a probable prime
     *
     * @param certainty the probability of a false positive should be no more than (1/2)**t
     */
    // @ts-ignore
    isProbablePrime(certainty: number): boolean {
        let w = this.abs();
        let lsWord = w.value.value[0];
        if (w.value.length == 1 && lsWord <= 23) {
            return VerificatumBigInteger.sP.testBit(lsWord);
        }
        if (w.isEven() || w.compareTo(VerificatumBigInteger.ONE) === 0) {
            return false;
        }

        // From here, w >= 23 and w % 2 == 1
        return w.enhancedBailliePsw();
    }

    legendre(other: VerificatumBigInteger): number {
        return this.value.legendre(other.value);
    }

    divide(divisor: VerificatumBigInteger) {
        return new VerificatumBigInteger(this.value.divQR(divisor.value)[0])
    }

    mod(modulus: VerificatumBigInteger): VerificatumBigInteger {
        return new VerificatumBigInteger(this.value.mod(modulus.value));
    }

    modAdd(term: VerificatumBigInteger, modulus: VerificatumBigInteger) {
        return new VerificatumBigInteger(this.value.modAdd(term.value, modulus.value));
    }

    modInverse(modulus: VerificatumBigInteger): VerificatumBigInteger {
        checkArgument(modulus.compareTo(VerificatumBigInteger.ZERO) > 0, "modulus must be strictly positive")
        return new VerificatumBigInteger(this.value.modInv(modulus.value));
    }

    modMul(factor: VerificatumBigInteger, modulus: VerificatumBigInteger): VerificatumBigInteger {
        return new VerificatumBigInteger(this.value.modMul(factor.value, modulus.value));
    }

    modPow(exponent: VerificatumBigInteger, modulus: VerificatumBigInteger): VerificatumBigInteger {
        checkArgument(modulus.compareTo(VerificatumBigInteger.ZERO) > 0, "modulus must be strictly positive")
        return new VerificatumBigInteger(this.value.modPow(exponent.value, modulus.value));
    }

    multiply(other: VerificatumBigInteger): VerificatumBigInteger {
        return new VerificatumBigInteger(this.value.mul(other.value));
    }

    negate(): VerificatumBigInteger {
        return new VerificatumBigInteger(this.value.neg());
    }

    testBit(position: number): boolean {
        return this.value.getBit(position) === 1;
    }

    signum(): number {
        return this.value.sign;
    }

    subtract(other: VerificatumBigInteger): VerificatumBigInteger {
        return new VerificatumBigInteger(this.value.sub(other.value));
    }

    toByteArray(): number[] {
        // Contrary to the underlying implementation, we specified that
        // - we only convert positive numbers,
        // - and use unsigned byte array representation instead of two's-complement notation
        checkArgument(this.signum() !== -1, "toByteArray is not specified for negative numbers");
        return VerificatumBigInteger.trimLeading0byte(this.value.toByteArray());
    }

    private static trimLeading0byte(array: number[]): number[] {
        if (array[0] === 0 && array.length > 1) {
            return array.slice(1);
        } else {
            return array;
        }
    }

    toRadix(radix: number): string {
        checkArgument(radix === 10 || radix === 16, "radix may only be 10 or 16")
        if (radix === 10) {
            let divisor = VerificatumBigInteger.TEN.value;
            let qr = this.value.divQR(divisor);
            let q = qr[0];
            let r = qr[1];
            let s = (this.value.sign < 0 ? "-" : "") + r.value[0];
            while (q.cmp(divisor) > 0) {
                qr = q.divQR(divisor);
                q = qr[0];
                r = qr[1];
                s = r.value[0] + s;
            }
            if (q.value[0] > 0) {
                s = q.value[0] + s;
            }

            return s;
        } else if (radix === 16) {
            return this.value.toHexString();
        }
        throw new Error("invalid code path");
    }

    toString(radix: number = 10): string {
        return this.toRadix(radix);
    }

    enhancedBailliePsw(): boolean {
        let lowerBound = new LargeInteger(VerificatumBigInteger.sP.bitLength().toString(16));
        if (this.signum() == -1 || this.value.cmp(lowerBound) <= 0) {
            throw IllegalArgumentError;
        }

        // Step 1
        if (!this.millerRabin(1, true)) {
            return false;
        }

        // Step 2 - choose lucas Parameters - Method A*
        let n = this.value;
        let upperD = 5;
        while (new LargeInteger(upperD.toString(16)).legendre(n) != -1) {
            // 5, -7, 9, -11, ...
            upperD = (upperD < 0) ? (-upperD) + 2 : -(upperD + 2);

            if (upperD === 45 && this.isPerfectSquare()) {
                return false;
            }
        }

        let upperP: LargeInteger;
        let upperQ: LargeInteger;
        if (upperD !== 5) {
            upperP = LargeInteger.ONE;
            upperQ = LargeInteger.ONE.sub(new LargeInteger(upperD.toString(16))).divQR(LargeInteger.TWO.shiftLeft(1))[0];
        } else {
            upperP = new LargeInteger(upperD.toString(16));
            upperQ = new LargeInteger(upperD.toString(16));
        }

        // Step 3 - is slprp?
        let nPlusOne = n.add(LargeInteger.ONE);
        let s = verificatum.arithm.uli.lsbit(nPlusOne.value);
        let d = nPlusOne.shiftRight(s);
        // => n+1 = d*2**s;

        // Compute Lucas' U_d, V_d, Q^d
        let lucasSeqAtD = VerificatumBigInteger.lucasSequence(upperD, upperP, upperQ, d, n);
        let u_d = lucasSeqAtD[0];
        let v_d = lucasSeqAtD[1];
        let q_d = lucasSeqAtD[2];

        let slprpCandidates: LargeInteger[] = new Array(0);
        slprpCandidates.push(u_d, v_d)

        let u_k = u_d;
        let u_2k: LargeInteger;
        let v_k = v_d;
        let v_2k: LargeInteger;
        let q_k = q_d;
        let q_2k: LargeInteger;
        let q_prev: LargeInteger;

        for (let i = 0; i < s; i++) {
            u_2k = u_k.modMul(v_k, n);
            v_2k = v_k.square().modSub(q_k.mul(LargeInteger.TWO), n)
            q_2k = q_k.square().mod(n);

            q_prev = q_k;

            u_k = u_2k;
            v_k = v_2k;
            q_k = q_2k;

            slprpCandidates.push(v_k);
        }
        // now we have k = d*2**s = n+1, and q_prev = Q^{(n+1)/2}
        // By congruences (11) and (12), we should have either u_d == 0 mod n, or v_{d*2**r} == 0 mod n
        if (!slprpCandidates.some(can => can.mod(n).iszero())) {
            return false; // This is not a strong lucas probable prime
        }

        // Step 4 - vprp?
        if (v_k.mod(n).cmp(upperQ.modMul(LargeInteger.TWO, n)) !== 0) {
            return false; // This is not a vprp -- Congruence (2)
        }

        // Step 5 - Q^{(n+1)/2} == Q ·(Q/n) mod n  --- Where (Q/n) is the Jacobi symbol
        return q_prev.cmp(upperQ.mul(new LargeInteger(upperQ.legendre(n).toString(16))).mod(n)) == 0;
    }

    private isPerfectSquare(): boolean {
        let halfThis = this.value.divQR(LargeInteger.TWO)[0];
        let x_0 = halfThis;

        if (!x_0.iszero()) {
            let x_1 = x_0.add(halfThis).divQR(LargeInteger.TWO)[0];
            while (x_1.cmp(x_0) < 0) {
                x_0 = x_1
                x_1 = x_0.add(halfThis).divQR(LargeInteger.TWO)[0];
            }

            return x_0.square().cmp(this.value) === 0;
        } else {
            throw IllegalArgumentError;
        }
    }

    // (protected) true if probably prime (HAC 4.24, Miller-Rabin)
    private millerRabin(t: number, forceTwo: boolean): boolean {
        let n1 = this.value.sub(LargeInteger.ONE);
        let n2 = this.value.sub(LargeInteger.TWO);
        let k = verificatum.arithm.uli.lsbit(n1.value);
        if (k <= 0) return false;
        let r = n1.shiftRight(k);
        for (let i = 0; i < t; ++i) {
            let a: LargeInteger;
            if (forceTwo && i === 0) {
                a = LargeInteger.TWO;
            } else {
                a = VerificatumBigInteger.randomInBounds(LargeInteger.TWO, n2)
            }

            var y = a.modPow(r, this.value);
            if (y.cmp(LargeInteger.ONE) !== 0 && y.cmp(n1) !== 0) {
                let j = 1;
                while (j++ < k && y.cmp(n1) !== 0) {
                    y = y.square().mod(this.value);
                    if (y.cmp(LargeInteger.ONE) === 0) return false;
                }
                if (y.cmp(n1) != 0) return false;
            }
        }
        return true;
    }

    private static randomInBounds(lower: LargeInteger, upper: LargeInteger): LargeInteger {
        checkArgument(lower.cmp(upper) < 0, "unsatisfiable bounds")
        let rng = new SecureRandomGenerator();
        let r = new LargeInteger(upper.bitLength(), rng);
        while (r.cmp(lower) < 0 || r.cmp(upper) > 0) {
            r = new LargeInteger(upper.bitLength(), rng);
        }
        return r;
    }
}

export class FixModPowTable {
    private readonly inner: FixModPow;

    constructor(inner: FixModPow) {
        this.inner = inner;
    }

    public modPow(exponent: VerificatumBigInteger): VerificatumBigInteger {
        return new VerificatumBigInteger(this.inner.modPow(exponent.value));
    }
}