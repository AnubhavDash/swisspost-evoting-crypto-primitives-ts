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
import { ImmutableBigInteger } from './immutable_big_integer';
import { ImmutableUint8Array } from './immutable_uint8Array';
import { checkArgument, checkIsInteger, checkNotNull } from './validation/preconditions';
import { byteLength } from './arrays';

/**
 * Converts a byte array to its {@link ImmutableBigInteger} equivalent.
 * <p>
 * NOTE: our implementation deviates from the specifications for performance reasons. The pseudo-code implementation byteArrayToIntegerSpec takes
 * quadratic time, whereas ours takes linear time, like the Java implementation's {@code new BigInteger(1, B)}. Both implementations are equivalent,
 * and we have a unit test ensuring it.
 * </p>
 *
 * @param bytes B, the byte array to convert. Must be non-null.
 * @return an ImmutableBigInteger corresponding to the provided byte array representation.
 * @throws NullPointerError if the byte array is null.
 */
export function byteArrayToInteger(bytes: ImmutableUint8Array): ImmutableBigInteger {
    checkNotNull(bytes);

    return ImmutableBigInteger.fromUnsignedByteArray(bytes);
}

/**
 * Converts an {@link ImmutableBigInteger} to a byte array representation.
 *
 * @param x the non-negative ImmutableBigInteger to convert. Must be non-null.
 * @return the {@link ImmutableUint8Array} representation of this BigInteger.
 * @throws NullPointerError     if x is null
 * @throws IllegalArgumentError if x is negative.
 */
export function integerToByteArray(x: ImmutableBigInteger): ImmutableUint8Array {
    checkNotNull(x);
    checkArgument(x.signum() >= 0);

    const n = byteLength(x);
    return integerToFixedLengthByteArray(x, n);
}

/**
 * Converts an {@link ImmutableBigInteger} to a byte array representation of a desired length.
 * <p>
 * NOTE: our implementation slightly deviates from the specifications for performance reasons. Benchmarks show that our implementation is orders
 * of magnitude faster than the pseudo-code implementation integerToFixedLengthByteArraySpec. Both implementations are equivalent, and we have a
 * unit test ensuring it.
 * </p>
 *
 * @param x the non-negative BigInteger to convert. Must be non-null.
 * @param m the desired length in bytes of the resulting byte array.
 * @return the byte array representation of this BigInteger as {@link ImmutableUint8Array}.
 * @throws NullPointerError if x or m is null.
 * @throws IllegalArgumentError if
 * <ul>
 *     <li>x is negative</li>
 *     <li>m is not an integer</li>
 *     <li>m is strictly smaller than the byte length of x</li>
 * </ul>
 */
export function integerToFixedLengthByteArray(
    x: ImmutableBigInteger,
    m: number,
): ImmutableUint8Array {
    checkNotNull(x);
    checkNotNull(m);
    checkArgument(x.signum() >= 0);
    checkIsInteger(m, 'desired length');
    checkArgument(
        byteLength(x) <= m,
        'The desired length m must be greater than or equal to the byte length of x.',
    );

    const twosComplement = x.toByteArray();
    const xAsByteArray = twosComplement[0] === 0 ? twosComplement.slice(1) : twosComplement;

    if (byteLength(x) === m) {
        return ImmutableUint8Array.from(xAsByteArray);
    }

    const B = new Uint8Array(m);
    B.set(xAsByteArray, m - xAsByteArray.length);
    return ImmutableUint8Array.from(B);
}

/**
 * Converts a string to a byte array representation as {@link ImmutableUint8Array}.
 *
 * @param s S, the string to convert.
 * @return the byte array representation of the string.
 * @throws NullPointerError if the string s is null.
 * @throws IllegalArgumentError if the string s contains an unpaired UTF-16 surrogate and therefore cannot be encoded as UTF-8.
 */
export function stringToByteArray(s: string): ImmutableUint8Array {
    checkNotNull(s);
    checkArgument(
        isWellFormedUtf16(s),
        'The string cannot be encoded as UTF-8 because it contains an unpaired UTF-16 surrogate.',
    );

    // Corresponds to UTF-8(S)
    return ImmutableUint8Array.from(new TextEncoder().encode(s));
}

// UTF-16 surrogate ranges
const MIN_HIGH_SURROGATE = 0xd800;
const MAX_HIGH_SURROGATE = 0xdbff;
const MIN_LOW_SURROGATE = 0xdc00;
const MAX_LOW_SURROGATE = 0xdfff;

function isHighSurrogate(codeUnit: number): boolean {
    return codeUnit >= MIN_HIGH_SURROGATE && codeUnit <= MAX_HIGH_SURROGATE;
}

function isLowSurrogate(codeUnit: number): boolean {
    return codeUnit >= MIN_LOW_SURROGATE && codeUnit <= MAX_LOW_SURROGATE;
}

/**
 * Checks that the string has no unpaired surrogate, i.e. that it consists of Unicode scalar values only and can therefore be encoded in UTF-8.
 * TextEncoder cannot be used for this check, as it silently replaces unpaired surrogates by U+FFFD.
 * <p>
 * Only the two well-formed cases are accepted: a code unit that is not a surrogate, and a high surrogate directly followed by a low surrogate.
 * Any other code unit sequence is rejected.
 * </p>
 *
 * @param s the string to check. Must be non-null.
 * @return true if the string is well-formed UTF-16, false otherwise.
 * @throws NullPointerError if the string s is null.
 */
export function isWellFormedUtf16(s: string): boolean {
    checkNotNull(s);

    let i = 0;
    while (i < s.length) {
        const codeUnit = s.charCodeAt(i);
        if (!isHighSurrogate(codeUnit) && !isLowSurrogate(codeUnit)) {
            i += 1;
        } else if (
            isHighSurrogate(codeUnit) &&
            i + 1 < s.length &&
            isLowSurrogate(s.charCodeAt(i + 1))
        ) {
            i += 2;
        } else {
            return false;
        }
    }
    return i === s.length;
}

/**
 * Converts a decimal string representation to an {@link ImmutableBigInteger} representation.
 *
 * @param s S, the decimal string representation to convert. Not Null, not empty and all characters must be decimal characters.
 * @return x, the {@link ImmutableBigInteger} representation of the string.
 * @throws NullPointerError if the string is null.
 * @throws IllegalArgumentError if the string s is empty or not a valid decimal representation of an ImmutableBigInteger.
 */
export function stringToInteger(s: string): ImmutableBigInteger {
    checkNotNull(s);
    checkArgument(
        /^\d+$/.exec(s) != null,
        () =>
            `The string to convert ${s} is not a valid non-negative decimal representation of a BigInteger.`,
    );

    // Corresponds to Decimal(S)
    return ImmutableBigInteger.fromString(s, 10);
}

/**
 * Converts a {@link ImmutableBigInteger} representation to a string representation.
 *
 * @param x x, the {@link ImmutableBigInteger} representation to convert. Not Null, non-negative.
 * @return S, the string representation of the {@link ImmutableBigInteger}.
 * @throws NullPointerError if the {@Link ImmutableBigInteger} is null.
 * @throws IllegalArgumentError if the {@Link ImmutableBigInteger} x is negative.
 */
export function integerToString(x: ImmutableBigInteger): string {
    checkNotNull(x);
    checkArgument(x.signum() >= 0);

    // Corresponds to Decimal^-1(x)
    return x.toString(10);
}
