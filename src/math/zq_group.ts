import {BigInteger} from "jsbn";
import {MathematicalGroup} from "./mathematical_group";
import {ZqElement} from "./zq_element";
import {GqGroup} from "./gq_group";
import {checkArgument, checkNotNull} from "../validation/preconditions";

/**
 * Group of integers modulo q.
 *
 * <p> Instances of this class are immutable.</p>
 */
export class ZqGroup implements MathematicalGroup<ZqGroup> {
	private readonly qInternal: BigInteger;
	private readonly identityInternal: ZqElement;

	constructor(q: BigInteger) {
		checkNotNull(q);
		checkArgument(q.compareTo(new BigInteger("2")) >= 0);

		this.qInternal = q;
		this.identityInternal = ZqElement.create(BigInteger.ZERO, this);
	}

	/**
	 * Creates a ZqGroup with the same order as the given {@link GqGroup};
	 */
	public static sameOrderAs(gqGroup: GqGroup): ZqGroup {
		checkNotNull(gqGroup);
		return new ZqGroup(gqGroup.q);
	}

	get q(): BigInteger {
		return this.qInternal;
	}

	get identity(): ZqElement {
		return this.identityInternal;
	}

	public isGroupMember(value: BigInteger): boolean {
		return value != null && value.compareTo(BigInteger.ZERO) >= 0 && value.compareTo(this.qInternal) < 0;
	}

	public hasSameOrderAs(other: MathematicalGroup<any>): boolean {
		return this.q.equals(other.q);
	}

	public equals(o: ZqGroup): boolean {
		if (this == o) {
			return true;
		}
		if (o == null || typeof this != typeof o) {
			return false;
		}
		return this.qInternal.equals(o.qInternal);
	}
}