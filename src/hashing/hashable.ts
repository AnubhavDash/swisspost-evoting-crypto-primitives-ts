import {BigInteger} from "jsbn";
import {ImmutableArray} from "../immutable_array";
import {ImmutableUint8Array} from "../immutable_uint8Array";

/**
 * Recursive union type representing the type of input that can be passed to the {@link HashService#recursiveHash} algorithm.
 */
export type Hashable = ImmutableUint8Array | string | BigInteger | ImmutableArray<Hashable>;