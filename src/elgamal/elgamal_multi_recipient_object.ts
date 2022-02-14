import {GroupElement} from "../math/group_element";
import {MathematicalGroup} from "../math/mathematical_group";
import {GroupVectorElement} from "../group_vector_element";

/**
 * Defines a common API for El Gamal multi-recipient objects.
 */

export interface ElGamalMultiRecipientObject<E extends GroupElement<G>, G extends MathematicalGroup<G>> extends GroupVectorElement<G> {

	/**
	 * @param i the index of the element to return
	 * @return the ith element of this actor.
	 */
	get(i: number): E;

	/**
	 * @return an array of this object's elements.
	 */
	stream(): E[];
}