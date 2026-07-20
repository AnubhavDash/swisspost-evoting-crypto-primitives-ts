/*
 * Copyright 2026 Swiss Post Ltd
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {GqGroup} from "../math/gq_group";
import {Hashable} from "../hashing/hashable";
import {GqElement} from "../math/gq_element";
import {GroupVector} from "../group_vector";
import {checkArgument, checkIsInteger} from "../validation/preconditions";
import {GroupVectorElement} from "../group_vector_element";

/**
 * Represents an ElGamal multi-recipient plaintext message composed of one or more Gq group elements (m<sub>0</sub>, ..., m<sub>l−1</sub>).
 * Each element corresponds to a different recipient and will be encrypted with the respective public key element during encryption.
 *
 * <p>Instances of this class are immutable.
 */
export class ElGamalMultiRecipientMessage implements GroupVectorElement<GqGroup> {

	private readonly messageElements: GroupVector<GqElement, GqGroup>;

	/**
	 * @param messageElements the array of Gq group message elements. Must be non-null and non-empty.
	 */
	constructor(messageElements: GqElement[]) {
		this.messageElements = GroupVector.from(messageElements);
		checkArgument(this.messageElements.elementSize > 0, "An ElGamal message must not be empty.")
	}

	get group(): GqGroup {
		return this.messageElements.group;
	}

	get size(): number {
		return this.messageElements.elements.length;
	}

	/**
	 * @return the ith message element.
	 * @throws NullPointerError     if the index is null.
	 * @throws IllegalArgumentError if the index is not an integer.
	 */
	get(i: number): GqElement {
		checkIsInteger(i, "index");
		return this.messageElements.get(i);
	}

	stream(): GqElement[] {
		return this.messageElements.elements;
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
		return this.messageElements.equals(o.messageElements);
	}


}
