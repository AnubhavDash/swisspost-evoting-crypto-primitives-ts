import {BigInteger, RandomGenerator} from "jsbn";
import {GqGroup} from "../../src/math/gq_group";
import {SecureRandomGenerator} from "../../src/generator/secure_random_generator";

export class GqGroupGenerator {
	private _group: GqGroup;
	private readonly _random: RandomGenerator;

	constructor(group: GqGroup) {
		this._group = group;
		this._random = new SecureRandomGenerator()
	}

	/**
	 * Generate a BigInteger value that does not belong to the group.
	 */
	public genNonMemberValue(): BigInteger {
		let nonMember: BigInteger;
		do {
			nonMember = this.randomBigInteger(this._group.p.bitLength());
		} while (nonMember.compareTo(BigInteger.ZERO) <= 0 || nonMember.compareTo(this._group.p) >= 0 || this._group.isGroupMember(nonMember));
		return nonMember;
	}

	/**
	 * Generate a BigInteger value that belongs to the group.
	 */
	public genMemberValue(): BigInteger {
		let member: BigInteger;
		do {
			const randomInteger: BigInteger = this.randomBigInteger(this._group.p.bitLength());
			member = randomInteger.modPow(new BigInteger("2"), this._group.p);
		} while (member.compareTo(BigInteger.ZERO) <= 0 || member.compareTo(this._group.p) >= 0);
		return member;
	}

	private randomBigInteger(bitLength: number): BigInteger {
		return new BigInteger(bitLength, this._random);
	}
}