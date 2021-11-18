import {BigInteger} from "jsbn";
import {MathematicalGroup} from "./mathematical_group";
import {GqElement} from "./gq_element";
import {CertaintyLevel} from "./certainty_level";
import {BigIntegerOperations} from "./big_integer_operations";
import {checkArgument, checkNotNull} from "../validation/preconditions";


/**
 * Quadratic residues group of integers modulo p, such that p is a safe prime, i.e. p = 2q + 1. In this case q is the order of the group (ie the
 * number of elements of the group).
 *
 * <p>A group can have multiple generators, which can generate all members of the group through exponentiation.
 *
 * <p>Instances of this class are immutable.
 */
export class GqGroup implements MathematicalGroup<GqGroup> {
	private readonly pInternal: BigInteger;
	private readonly qInternal: BigInteger;
	private readonly generatorInternal: GqElement;
	private readonly identityInternal: GqElement;

	/**
	 * @param p The modulus.
	 * @param q The order of the group.
	 * @param g A generator of the group.
	 *
	 * <p> Preconditions
	 *             <ul>
	 *           		<li>all arguments are non null</li>
	 * 					<li>p is prime</li>
	 *     				<li>q is prime</li>
	 * 					<li>p = 2q + 1</li>
	 * 					<li>q is in the range [1, p)</li>
	 * 					<li>g is in the range [2, p)</li>
	 * 					<li>g is a member of the group</li>
	 * 				</ul>
	 */
	constructor(p: BigInteger, q: BigInteger, g: BigInteger) {
		checkNotNull(p, "Group Gq parameter p should not be null");
		checkNotNull(q, "Group Gq parameter q should not be null");
		checkNotNull(g, "Group Gq parameter g should not be null");

		// Validate p
		checkArgument(p.isProbablePrime(CertaintyLevel.getCertaintyLevel(p.bitLength())), "Group Gq parameter p must be prime");
		this.pInternal = p;

		// Validate q
		checkArgument(q.isProbablePrime(CertaintyLevel.getCertaintyLevel(p.bitLength())), "Group Gq parameter q must be prime");
		checkArgument(q.compareTo(BigInteger.ZERO) > 0);
		checkArgument(q.compareTo(p) < 0);
		const computedP: BigInteger = q.multiply(new BigInteger("2")).add(BigInteger.ONE);
		checkArgument(computedP.equals(p), "Group Gq parameter p must be equal to 2q + 1");
		this.qInternal = q;

		// Validate g
		checkArgument(g.compareTo(BigInteger.ONE) > 0);
		checkArgument(g.compareTo(p) < 0);
		checkArgument(this.isGroupMember(g), `Group Gq generator g ${g} must be a member of the group`);
		this.generatorInternal = GqElement.create(g, this);

		this.identityInternal = GqElement.create(BigInteger.ONE, this);
	}

	get p(): BigInteger {
		return this.pInternal;
	}

	get q(): BigInteger {
		return this.qInternal;
	}

	get generator(): GqElement {
		return this.generatorInternal;
	}

	get identity(): GqElement {
		return this.identityInternal;
	}

	public isGroupMember(value: BigInteger): boolean {
		return value != null && value.compareTo(BigInteger.ZERO) > 0 && value.compareTo(this.pInternal) < 0 &&
			BigIntegerOperations.modExponentiate(value, this.qInternal, this.pInternal).compareTo(BigInteger.ONE) == 0;
	}

	public equals(o: GqGroup): boolean {
		if (this == o) {
			return true;
		}
		if (o == null || typeof this != typeof o) {
			return false;
		}

		return this.pInternal.equals(o.pInternal) && this.qInternal.equals(o.qInternal) && this.generatorInternal.value.equals(o.generatorInternal.value);
	}

	public hasSameOrderAs(other: MathematicalGroup<any>): boolean {
		return this.q.equals(other.q);
	}

}