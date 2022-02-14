import {IllegalArgumentError} from "../error/illegal_argument_error";

export class CertaintyLevel {

	public static getCertaintyLevel(bitLength: number): number {
		if (bitLength >= 3072) {
			return 128;
		} else if (bitLength >= 2048) {
			return 112;
		} else if (bitLength >= 0) {
			return 80;
		} else {
			throw new IllegalArgumentError("The bit length cannot be negative.");
		}
	}
}