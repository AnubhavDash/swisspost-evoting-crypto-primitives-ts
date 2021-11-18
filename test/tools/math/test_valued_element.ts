import {BigInteger} from "jsbn";
import {TestGroup} from "./test_group";
import {GroupElement} from "../../../src/math/group_element";

export class TestValuedElement extends GroupElement<TestGroup>{
	constructor(value: BigInteger, group: TestGroup) {
		super(value, group);
	}
}