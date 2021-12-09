import {GroupElement} from "./group_element";
import {GqGroup} from "./gq_group";
import {BigIntegerOperations} from "./big_integer_operations";
import {ZqElement} from "./zq_element";
import {checkArgument, checkNotNull} from "../validation/preconditions";
import {HashService} from "../hashing/hash_service";
import {ImmutableBigInteger} from "../immutable_big_integer";


/**
 * Defines a Gq group element, ie elements of the quadratic residue group of order q and mod p.
 *
 * <p>Instances of this class are immutable.
 */
export class GqElement extends GroupElement<GqGroup> {

	// Private constructor without input validation. Used only for operations that provide a mathematical guarantee that the element is within the
	// group (such as multiplying two elements of the same group).
	private constructor(value: ImmutableBigInteger, group: GqGroup) {
		super(value, group);
	}

	/**
	 * Creates a <code>GqElement</code>. The specified value should be an element of the group.
	 *
	 * @param value the value of the element. Must not be null and must be an element of the group.
	 * @param group the {@link GqGroup} to which this element belongs.
	 * @return a new GqElement with the specified value in the given group
	 */
	public static create(value: ImmutableBigInteger, group: GqGroup) {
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
		checkArgument(this.group.equals(other.group));

		const resultValue: ImmutableBigInteger = BigIntegerOperations.modMultiply(this.value, other.value, this.group.p);
		return new GqElement(resultValue, this.group);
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

		const valueExponentiated: ImmutableBigInteger = BigIntegerOperations.modExponentiate(this.value, exponent.value, this.group.p);
		return new GqElement(valueExponentiated, this.group);
	}

	/**
	 * Hashes and squares an {@link ImmutableBigInteger}
	 *
	 * @param x the integer to be hashed and squared
	 * @param group the group in which the output should be
	 * @param hashService the hash service to be used
	 * @return the squared hash as a {@link GqElement}
	 */
	public static hashAndSquare(x: ImmutableBigInteger, group: GqGroup, hashService: HashService): GqElement {
		checkNotNull(x);
		checkNotNull(group);
		checkNotNull(hashService);

		checkArgument(hashService.getHashLength() * 8 < group.q.bitLength(), "The hash length must be smaller than the bit length of this GqGroup's q.")

		const x_h = hashService.recursiveHashToZq(group.q.subtract(ImmutableBigInteger.ONE), x).value.add(ImmutableBigInteger.ONE);

		const x_h_2: ImmutableBigInteger = BigIntegerOperations.modExponentiate(x_h, ImmutableBigInteger.fromNumber(2), group.p);
		return new GqElement(x_h_2, group);
	}

	private isOfSameOrderGroup(exponent: ZqElement): boolean {
		return this.group.hasSameOrderAs(exponent.group);
	}

	public invert(): GqElement {
		const invertedValue: ImmutableBigInteger = BigIntegerOperations.modInvert(this.value, this.group.p);
		return new GqElement(invertedValue, this.group);
	}
}
