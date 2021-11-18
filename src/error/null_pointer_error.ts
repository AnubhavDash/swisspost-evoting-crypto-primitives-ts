export class NullPointerError extends Error {
	constructor(m?: string) {
		super(m);

		// Set the prototype explicitly.
		Object.setPrototypeOf(this, NullPointerError.prototype);
	}
}