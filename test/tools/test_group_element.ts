import {GroupVectorElement} from "../../src/group_vector_element";
import {TestGroup} from "./math/test_group";

export class TestGroupElement implements GroupVectorElement<TestGroup> {
	private readonly groupInternal: TestGroup;

	constructor (group: TestGroup) {
		this.groupInternal = group;
	}

	get group(): TestGroup {
		return this.groupInternal;
	}

	get size(): number {
		return 1;
	}
}