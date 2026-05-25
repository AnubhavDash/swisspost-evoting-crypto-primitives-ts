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
import * as UTF8 from "ev-utf8";
import {ImmutableBigInteger} from "./immutable_big_integer";
import {ImmutableUint8Array} from "./immutable_uint8Array";
import {IllegalArgumentError} from "./error/illegal_argument_error";
import {checkArgument, checkNotNull} from "./validation/preconditions";


/**
 * Converts a byte array to its {@link ImmutableBigInteger} equivalent.
 *
 * @param bytes B, the byte array to convert. Must be non-null.
 * @return an ImmutableBigInteger corresponding to the provided byte array representation.
 * @throws NullPointerError if the byte array is null.
 */
export function byteArrayToInteger(bytes: ImmutableUint8Array): ImmutableBigInteger {
    checkNotNull(bytes);

    let x = ImmutableBigInteger.ZERO;
    for (let i = 0; i < bytes.length; i++) {
        x = ImmutableBigInteger.BYTE_BASE.multiply(x).add(ImmutableBigInteger.fromNumber(bytes.get(i)));
    }

    return x;
}

/**
 * Converts an {@link ImmutableBigInteger} to a byte array representation.
 * <p>
 * Uses BigInteger's byte representation and removes the optional leading sign byte.
 * This is equivalent to the pseudocode but avoids repeated division/modulo operations.
 * </p>
 *
 * @param x the non-negative BigInteger to convert. Must be non-null.
 * @return the byte array representation of this BigInteger as {@link ImmutableUint8Array}.
 * @throws NullPointerError if x is null.
 * @throws IllegalArgumentError if x is negative.
 */
export function integerToByteArray(x: ImmutableBigInteger): ImmutableUint8Array {
    checkNotNull(x);
    checkArgument(x.signum() >= 0);

    if (x.equals(ImmutableBigInteger.ZERO)) {
        return ImmutableUint8Array.from([]);
    }

    const bytes = x.toByteArray();
    return ImmutableUint8Array.from(
        bytes.length > 1 && bytes[0] === 0 ? bytes.slice(1) : bytes
    );
}

/**
 * Converts a string to a byte array representation as {@link ImmutableUint8Array}.
 *
 * @param s S, the string to convert.
 * @return the byte array representation of the string.
 * @throws NullPointerError if the string s is null.
 * @throws IllegalArgumentError if the string s does not correspond to a valid sequence of UTF-8 encoding.
 */
export function stringToByteArray(s: string): ImmutableUint8Array {
    checkNotNull(s);

    try {
        UTF8.encode(s);
    } catch (e) {
        throw new IllegalArgumentError("The string does not correspond to a valid sequence of UTF-8 encoding.", {cause: e});
    }

    // Corresponds to UTF-8(S)
    return ImmutableUint8Array.from(new TextEncoder().encode(s));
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
    checkArgument(/^\d+$/.exec(s) != null,
        `The string to convert ${s} is not a valid non-negative decimal representation of a BigInteger.`);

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
