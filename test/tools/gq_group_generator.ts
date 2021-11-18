import {BigInteger, RandomGenerator} from "jsbn";
import {GqGroup} from "../../src/math/gq_group";
import {SecureRandomGenerator} from "../../src/generator/secure_random_generator";

export class GqGroupGenerator {
	private groupInternal: GqGroup;
	private readonly randomInternal: RandomGenerator;

	constructor(group: GqGroup) {
		this.groupInternal = group;
		this.randomInternal = new SecureRandomGenerator()
	}

	/**
	 * Generate a BigInteger value that does not belong to the group.
	 */
	public genNonMemberValue(): BigInteger {
		let nonMember: BigInteger;
		do {
			nonMember = this.randomBigInteger(this.groupInternal.p.bitLength());
		} while (nonMember.compareTo(BigInteger.ZERO) <= 0 || nonMember.compareTo(this.groupInternal.p) >= 0 || this.groupInternal.isGroupMember(nonMember));
		return nonMember;
	}

	/**
	 * Generate a BigInteger value that belongs to the group.
	 */
	public genMemberValue(): BigInteger {
		let member: BigInteger;
		do {
			const randomInteger: BigInteger = this.randomBigInteger(this.groupInternal.p.bitLength());
			member = randomInteger.modPow(new BigInteger("2"), this.groupInternal.p);
		} while (member.compareTo(BigInteger.ZERO) <= 0 || member.compareTo(this.groupInternal.p) >= 0);
		return member;
	}

	private randomBigInteger(bitLength: number): BigInteger {
		return new BigInteger(bitLength, this.randomInternal);
	}
}