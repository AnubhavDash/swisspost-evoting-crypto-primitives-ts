import {MathematicalGroup} from "./mathematical_group";
import {GroupVectorElement} from "../group_vector_element";
import {ImmutableBigInteger} from "../immutable_big_integer";

/**
 * Representation of a mathematical group element.
 *
 * <p>GroupElements are immutable.
 *
 * @param <G> the type of the mathematical group this group element belongs to.
 */
export abstract class GroupElement<G extends MathematicalGroup<G>> implements GroupVectorElement<G> {

	protected readonly valueInternal: ImmutableBigInteger;
	protected readonly groupInternal: G;

	protected constructor(value: ImmutableBigInteger, group: G) {
		this.valueInternal = value;
		this.groupInternal = group;
	}

	/**
	 * Returns the element value.
	 *
	 * @return element value.
	 */
	get value(): ImmutableBigInteger {
		return this.valueInternal;
	}

	get group(): G {
		return this.groupInternal;
	}

	get size(): number {
		return 1;
	}

	public toHashableForm(): ImmutableBigInteger {
		return this.valueInternal;
	}

	public equals(o: GroupElement<G>): boolean {
		if (this === o) {
			return true;
		}
		if (o == null || typeof this !== typeof o) {
			return false;
		}

		return this.valueInternal.equals(o.valueInternal) && this.group.equals(o.group);
	}

}