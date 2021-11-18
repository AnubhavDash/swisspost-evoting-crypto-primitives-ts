import {MathematicalGroup} from "./math/mathematical_group";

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
}