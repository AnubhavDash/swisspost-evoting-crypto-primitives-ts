/**
 * Wraps a simple array to provide immutability.
 */
export class ImmutableArray<T> {

	private readonly elementsInternal: T[]

	/**
	 * Constructs an immutable array with the provided elements.
	 *
	 * @param elements the array backing the immutable array.
	 */
	constructor(...elements: T[]) {
		this.elementsInternal = [...elements];
	}

	get length() {
		return this.elementsInternal.length;
	}

	/**
	 * Returns the element at index.
	 *
	 * @param index the index at which to retrieve an element of the array.
	 */
	public get(index: number): T {
		return this.elementsInternal[index];
	}

	/**
	 * Delegates the map function to the backing array. This does not modify the array.
	 */
	public map<U>(callbackfn: (value: T, index: number, array: T[]) => U, thisArg?: any): U[] {
		return this.elementsInternal.map(callbackfn, thisArg);
	}

}