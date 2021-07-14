import {checkArgument, checkNotNull} from "../../src/validation/preconditions";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {NullPointerError} from "../../src/error/null_pointer_error";


describe('Check argument precondition', () => {
	test("Given true as condition then not throws error", () => {
		expect(() => checkArgument(true)).not.toThrow();
	});

	test("Given false as argument then throws IllegalArgumentError", () => {
		expect(() => checkArgument(false)).toThrow(IllegalArgumentError);
	});

	test("Given false as argument and message then throws IllegalArgumentError with message", () => {
		const throwError = () => checkArgument(false, "checkArgument error message");
		expect(throwError).toThrow(IllegalArgumentError);
		expect(throwError).toThrow("checkArgument error message");
	});
});


describe('Check not null precondition', () => {
	test("Given not null then not throws error", () => {
		expect(() => checkNotNull("")).not.toThrow();
	});

	test("Given not null then throws IllegalArgumentError", () => {
		expect(() => checkNotNull(null)).toThrow(NullPointerError);
	});

	test("Given not null then throws IllegalArgumentError", () => {
		const throwError = () => checkNotNull(null, "checkNotNull error message");
		expect(throwError).toThrow(NullPointerError);
		expect(throwError).toThrow("checkNotNull error message");
	});
});