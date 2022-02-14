import {GroupVectorElement} from "../../src/group_vector_element";
import {TestGroup} from "./math/test_group";
import {Hashable} from "../../src/hashing/hashable";

export class TestGroupElement implements GroupVectorElement<TestGroup> {
	private readonly groupInternal: TestGroup;

	constructor(group: TestGroup) {
		this.groupInternal = group;
	}

	get group(): TestGroup {
		return this.groupInternal;
	}

	get size(): number {
		return 1;
	}

	equals(o: GroupVectorElement<TestGroup>): boolean {
		if (this === o) {
			return true;
		}
		if (o == null || typeof this !== typeof o) {
			return false;
		}

		return this.groupInternal.equals(o.group);
	}

	toHashableForm(): Hashable {
		return "hashableForm";
	}
}