import {ElGamalMultiRecipientObject} from "./elgamal_multi_recipient_object";
import {GqElement} from "../math/gq_element";
import {GqGroup} from "../math/gq_group";
import {GroupVector} from "../group_vector";
import {checkArgument} from "../validation/preconditions";
import {Hashable} from "../hashing/hashable";

export class ElGamalMultiRecipientMessage implements ElGamalMultiRecipientObject<GqElement, GqGroup> {

	private readonly messageElementsInternal: GroupVector<GqElement, GqGroup>;

	constructor(messageElements: GqElement[]) {
		this.messageElementsInternal = GroupVector.from(messageElements);
		checkArgument(this.messageElementsInternal.elementSize > 0, "An ElGamal message must not be empty.")
	}

	get group(): GqGroup {
		return this.messageElementsInternal.group;
	}

	get size(): number {
		return this.messageElementsInternal.elements.length;
	}

	get(i: number): GqElement {
		return this.messageElementsInternal.get(i);
	}

	stream(): GqElement[] {
		return this.messageElementsInternal.elements;
	}

	toHashableForm(): Hashable {
		return undefined;
	}

	equals(o: ElGamalMultiRecipientMessage): boolean {
		if (this === o) {
			return true;
		}
		if (o == null || typeof this !== typeof o) {
			return false;
		}
		return this.messageElementsInternal.equals(o.messageElementsInternal);
	}


}