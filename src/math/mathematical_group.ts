import {GroupElement} from "./group_element";
import {ImmutableBigInteger} from "../immutable_big_integer";

/**
 * Representation of a mathematical group.
 *
 * <p>MathematicalGroups are immutable.
 *
 * @param <G> self type.
 */
export interface MathematicalGroup<G extends MathematicalGroup<G>> {

	/**
	 * Checks whether a given value is a member of this <code>>MathematicalGroup</code>.
	 *
	 * @param value group element to check.
	 * @return true if the value is a member of the group and false otherwise.
	 */
	isGroupMember(value: ImmutableBigInteger): boolean;

	/**
	 * Returns the identity element of the group.
	 */
	identity: GroupElement<G>;

	/**
	 * Returns the q parameter, which is the order of the group.
	 */
	q: ImmutableBigInteger;

	/**
	 * Compares mathematical groups based on their order.
	 *
	 * @param other mathematical group
	 * @return true if both mathematical groups are of the same order, false otherwise.
	 */
	hasSameOrderAs(other: MathematicalGroup<G>): boolean;

	equals(group: G): boolean;
}