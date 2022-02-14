export class UnsupportedOperationError extends Error {
	constructor(m?: string) {
		super(m);

		// Set the prototype explicitly.
		Object.setPrototypeOf(this, UnsupportedOperationError.prototype);
	}
}