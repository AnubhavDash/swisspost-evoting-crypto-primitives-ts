import {IllegalArgumentError} from "../error/illegal_argument_error";
import {NullPointerError} from "../error/null_pointer_error";


export function checkArgument(b: boolean, message?: string): void {
	if (!b) {
		throw new IllegalArgumentError(message);
	}
}

export function checkNotNull<T>(reference: T, message?: string): T {
	if (reference == null) {
		throw new NullPointerError(message);
	} else {
		return reference;
	}
}