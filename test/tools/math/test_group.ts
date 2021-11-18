import {MathematicalGroup} from "../../../src/math/mathematical_group";
import {GroupElement} from "../../../src/math/group_element";
import {UnsupportedOperationError} from "../../../src/error/unsupported_operation_error";
import {BigInteger} from "jsbn";


export class TestGroup implements MathematicalGroup<TestGroup> {

	public isGroupMember(value: BigInteger): boolean {
		console.log(value);
		throw new UnsupportedOperationError(`Unsupported operation error`);
	}

	get identity(): GroupElement<TestGroup> {
		throw new UnsupportedOperationError();
	}

	get q(): BigInteger {
		throw new UnsupportedOperationError();
	}

	public equals(o: TestGroup): boolean {
		if (o == null || typeof this != typeof o) {
			return false;
		}
		return this == o;
	}

	public hasSameOrderAs(other: MathematicalGroup<any>): boolean {
		console.log(other);
		throw new UnsupportedOperationError();
	}
}