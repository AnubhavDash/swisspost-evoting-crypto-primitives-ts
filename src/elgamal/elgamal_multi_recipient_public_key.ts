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
 * Encapsulates an ElGamal multi recipient public key with k elements, each corresponding to a different recipient. The order of the elements must
 * match that of the elements of the associated private key.
 *
 * <p>A recipient ElGamal public key is related to its associated ElGamal private key by the following
 * operation: <code>publicKey = g<sup>privateKey</sup> mod p</code>, where g is the generator and p the modulo of the Gq group to which the public
 * key belongs, and privateKey is a member of Zq (notice that Gq and Zq are of the same order). </p>
 *
 * <p>Instances of this class are immutable. </p>
 */
export class ElGamalMultiRecipientPublicKey implements GroupVectorElement<GqGroup> {

	private readonly publicKeyElements: GroupVector<GqElement, GqGroup>;

	/**
	 * Creates an {@link ElGamalMultiRecipientPublicKey} object.
	 *
	 * @param keyElements <p>the list of public key Gq group publicKeyElements. Must respect the following:
	 *                    <ul>
	 *                    	<li>the list must be non-null.</li>
	 *                    	<li>the list must be non-empty.</li>
	 *                    	<li>the list must contain only non-null elements.</li>
	 *                    	<li>all elements from the list must be from the same mathematical group.</li>
	 *                    </ul>
	 */
	constructor(keyElements: GqElement[]) {
		this.publicKeyElements = GroupVector.from(keyElements);
		checkArgument(this.publicKeyElements.elementSize > 0, "An ElGamal public key must not be empty.")
	}

	get group(): GqGroup {
		return this.publicKeyElements.group;
	}

	get size(): number {
		return this.publicKeyElements.elements.length;
	}

	/**
	 * @return the ith public key element.
	 * @throws NullPointerError     if the index is null.
	 * @throws IllegalArgumentError if the index is not an integer.
	 */
	get(i: number): GqElement {
		checkIsInteger(i, "index");
		return this.publicKeyElements.get(i);
	}

	stream(): GqElement[] {
		return this.publicKeyElements.elements;
	}

	toHashableForm(): Hashable {
		return this.publicKeyElements.toHashableForm();
	}

	equals(o: ElGamalMultiRecipientPublicKey): boolean {
		if (this === o) {
			return true;
		}
		if (o == null || typeof this !== typeof o) {
			return false;
		}
		return this.publicKeyElements.equals(o.publicKeyElements);
	}

}
