import {checkArgument, checkNotNull} from "./validation/preconditions";

/**
 * Wraps a Uint8Array to provide immutability.
 */
export class ImmutableUint8Array {
	public static readonly BYTE_SIZE = 8;

	private readonly arrayInternal: Uint8Array;

	private constructor(array: Uint8Array) {
		this.arrayInternal = array;
	}

	/**
	 * Creates an ImmutableUint8Array from the provided ArrayLike.
	 *
	 * @param arrayLike the array from which to construct an immutable array.
	 * @throws NullPointerError if arrayLike is null.
	 * @throws IllegalArgumentError if arrayLike contains nulls.
	 */
	public static from(arrayLike: ArrayLike<number>): ImmutableUint8Array {
		checkNotNull(arrayLike);
		checkArgument(Object.values(arrayLike).every(e => e != null), "The array must not contain nulls");

		return new ImmutableUint8Array(Uint8Array.from(arrayLike));
	}

	get length() {
		return this.arrayInternal.length;
	}

	get bitLength() {
		return this.arrayInternal.length * ImmutableUint8Array.BYTE_SIZE;
	}


	/**
	 * Returns the element at index.
	 *
	 * @param index the index at which to retrieve an element of the array.
	 */
	public get(index: number) {
		return this.arrayInternal[index];
	}

	/**
	 * Use with caution, using this by-passes the immutability of this class.
	 */
	public value() {
		return Uint8Array.from(this.arrayInternal);
	}

	/**
	 * Converts this to a plain Array.
	 * Use with caution, using this by-passes the immutability of this class.
	 */
	public toArray(): Array<number> {
		return Array.from(this.arrayInternal);
	}

}