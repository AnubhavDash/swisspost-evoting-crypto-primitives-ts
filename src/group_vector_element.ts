import {MathematicalGroup} from "./math/mathematical_group";
import {Hashable} from "./hashing/hashable";

/**
 * Elements of a GroupVector or GroupMatrix.
 *
 * @param <G> the group type associated.
 */
export interface GroupVectorElement<G extends MathematicalGroup<G>> {
	/**
	 * @return the group this element belongs to.
	 */
	group: G;

	/**
	 * @return the size of this element.
	 */
	size: number;

	toHashableForm(): Hashable;

	equals(o: GroupVectorElement<G>): boolean;
}