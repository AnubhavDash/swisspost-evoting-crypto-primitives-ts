import {TestGroup} from "./test_group";
import {GroupElement} from "../../../src/math/group_element";
import {ImmutableBigInteger} from "../../../src/immutable_big_integer";

export class TestValuedElement extends GroupElement<TestGroup>{
	constructor(value: ImmutableBigInteger, group: TestGroup) {
		super(value, group);
	}
}