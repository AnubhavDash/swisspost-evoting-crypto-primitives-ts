import {ImmutableUint8Array} from "./immutable_uint8Array";
import {checkArgument} from "./validation/preconditions";

export function concat(...arrays: ImmutableUint8Array[]): ImmutableUint8Array {
	checkArgument(arrays.every(e => e != null), "Arrays must not contain nulls")
	return ImmutableUint8Array.from([].concat(...arrays.map(a => a.toArray())));
}
