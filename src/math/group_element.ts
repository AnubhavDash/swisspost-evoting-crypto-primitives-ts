import {BigInteger} from "jsbn";
import {MathematicalGroup} from "./mathematical_group";

/**
 * Representation of a mathematical group element.
 *
 * <p>GroupElements are immutable.
 *
 * @param <G> the type of the mathematical group this group element belongs to.
 */
export abstract class GroupElement<G extends MathematicalGroup<G>> {

	protected readonly _value: BigInteger;
	protected readonly _group: G;

	protected constructor(value: BigInteger, group: G) {
		this._value = value;
		this._group = group;
	}

	/**
	 * Returns the element value.
	 *
	 * @return element value.
	 */
	get value(): BigInteger {
		return this._value;
	}

	get group(): G {
		return this._group;
	}

	public equals(o: GroupElement<G>): boolean {
		if (this == o) {
			return true;
		}
		if (o == null || typeof this != typeof o) {
			return false;
		}

		return this.value.equals(o.value) && this.group.equals(o.group);
	}

}