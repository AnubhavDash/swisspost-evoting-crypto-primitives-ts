import {BigInteger} from "jsbn";
import {GroupElement} from "./group_element";
import {GqGroup} from "./gq_group";
import {BigIntegerOperations} from "./big_integer_operations";
import {ZqElement} from "./zq_element";
import {checkArgument, checkNotNull} from "../validation/preconditions";
import {ZqGroup} from "./zq_group";


/**
 * Defines a Gq group element, ie elements of the quadratic residue group of order q and mod p.
 *
 * <p>Instances of this class are immutable.
 */
export class GqElement extends GroupElement<GqGroup> {

	// Private constructor without input validation. Used only for operations that provide a mathematical guarantee that the element is within the
	// group (such as multiplying two elements of the same group).
	private constructor(value: BigInteger, group: GqGroup) {
		super(value, group);
	}

	/**
	 * Creates a <code>GqElement</code>. The specified value should be an element of the group.
	 *
	 * @param value the value of the element. Must not be null and must be an element of the group.
	 * @param group the {@link GqGroup} to which this element belongs.
	 * @return a new GqElement with the specified value in the given group
	 */
	public static create(value: BigInteger, group: GqGroup) {
		checkNotNull(value);
		checkNotNull(group);
		checkArgument(
			group.isGroupMember(value),
			`Cannot create a GroupElement with value ${value} as it is not an element of group ${group}`
		);

		return new GqElement(value, group);
	}

	/**
	 * Returns a <code>GqElement</code> whose value is <code>(this * element)</code>.
	 *
	 * @param other The element to be multiplied by this. It must be from the same group and non null.
	 * @return (this * element).
	 */
	public multiply(other: GqElement): GqElement {
		checkNotNull(other);
		checkArgument(this._group.equals(other._group));

		const resultValue: BigInteger = BigIntegerOperations.modMultiply(this._value, other._value, this._group.p);
		return new GqElement(resultValue, this._group);
	}

	/**
	 * Returns a <code>GqElement</code> whose value is (this<sup>exponent</sup>).
	 *
	 * @param exponent the exponent to which this <code>SameGroupElement</code> is to be raised. It must be a member of a group of the same order and be
	 *                 non null.
	 * @return this<sup>exponent</sup>.
	 */
	public exponentiate(exponent: ZqElement): GqElement {
		checkNotNull(exponent);
		checkArgument(this.isOfSameOrderGroup(exponent));

		const valueExponentiated: BigInteger = BigIntegerOperations.modExponentiate(this._value, exponent.value, this._group.p);
		return new GqElement(valueExponentiated, this._group);
	}

	/**
	 * Returns a {@link GqElement} whose value is the inverse of {@code this}.
	 * <p>
	 * The inverse of an element x in G<sub>q</sub> is x<sup>q-1</sup>.
	 *
	 * @return this<sup>q-1</sup>
	 */
	public inverse(): GqElement {
		const minusOne: BigInteger = this.group.q.subtract(BigInteger.ONE);
		const zqGroup: ZqGroup = ZqGroup.sameOrderAs(this.group);
		return this.exponentiate(ZqElement.create(minusOne, zqGroup));
	}

	private isOfSameOrderGroup(exponent: ZqElement): boolean {
		return this.group.hasSameOrderAs(exponent.group);
	}

	public invert(): GqElement {
		const invertedValue: BigInteger = this.value.modInverse(this.group.p);
		return new GqElement(invertedValue, this.group);
	}
}
