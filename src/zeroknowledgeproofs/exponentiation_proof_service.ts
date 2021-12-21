import {ZqElement} from "../math/zq_element";
import {GqGroup} from "../math/gq_group";
import {GqElement} from "../math/gq_element";
import {checkArgument, checkNotNull} from "../validation/preconditions";
import {GroupVector} from "../group_vector";
import {ExponentiationProof} from "./exponentiation_proof";
import {ImmutableArray} from "../immutable_array";
import {ZqGroup} from "../math/zq_group";
import {ImmutableBigInteger} from "../immutable_big_integer";
import {RandomService} from "../math/random_service";
import {HashService} from "../hashing/hash_service";
import {Hashable} from "../hashing/hashable";
import {byteArrayToInteger} from "../conversions";
import {BYTE_SIZE} from "../constants";

export class ExponentiationProofService {

	private static readonly EXPONENTIATION_PROOF = "ExponentiationProof";

	private randomServiceInternal: RandomService;
	private hashServiceInternal: HashService;

	public constructor(randomService: RandomService, hashService: HashService) {
		this.randomServiceInternal = checkNotNull(randomService);
		this.hashServiceInternal = checkNotNull(hashService);
	}

	/**
	 * Computes an image of a phi-function for exponentiation given a preimage and bases g<sub>0</sub>, ..., g<sub>n-1</sub>.
	 *
	 * @param preimage x ∈ Z<sub>q</sub>. Not null.
	 * @param bases    (g<sub>0</sub>, ..., g<sub>n-1</sub>) ∈ G<sub>q</sub><sup>n</sup>. Not null and not empty.
	 * @return an image (y<sub>0</sub>, ..., y<sub>n-1</sub>) ∈ G<sub>q</sub><sup>n</sup>
	 * @throws NullPointerError    if any of the parameters are null
	 * @throws IllegalArgumentError if
	 *                                  <ul>
	 *                                      <li>the bases are empty</li>
	 *                                      <li>the preimage does not have the same group order as the bases</li>
	 *                                  </ul>
	 */
	static computePhiExponentiation(preimage: ZqElement, bases: GroupVector<GqElement, GqGroup>): GroupVector<GqElement, GqGroup> {
		checkNotNull(preimage);
		checkNotNull(bases);

		checkArgument(bases.size !== 0, "The vector of bases must contain at least 1 element.");
		checkArgument(preimage.group.hasSameOrderAs(bases.group), "The preimage and the bases must have the same group order.");

		const x: ZqElement = preimage;
		const g: GroupVector<GqElement, GqGroup> = bases;

		return GroupVector.from(g.elements.map(_ => _.exponentiate(x)));
	}

	/**
	 * Generates a proof of validity for the provided exponentiations.
	 *
	 * @param bases                <b>g</b> ∈ G<sub>q</sub><sup>n</sup>. Not null and not empty.
	 * @param exponent             x ∈ Z<sub>q</sub>, a secret exponent. Not null.
	 * @param exponentiations      <b>y</b> ∈ G<sub>q</sub><sup>n</sup>. Not null and not empty.
	 * @param auxiliaryInformation i<sub>aux</sub>, auxiliary information to be used for the hash. Must be non null and not contain nulls. Can be
	 *                             empty.
	 * @return an exponentiation proof
	 * @throws NullPointerError     if any of the parameters are null.
	 * @throws IllegalArgumentError if
	 *                                  <ul>
	 *                                  	 <li>the bases and the exponentiations do not have the same group</li>
	 *                                  	 <li>the bases and the exponentiations do not have the same size</li>
	 *                                  	 <li>the exponent does not have the same group order as the exponentiations</li>
	 *                                  </ul>
	 */
	genExponentiationProof(bases: GroupVector<GqElement, GqGroup>, exponent: ZqElement, exponentiations: GroupVector<GqElement, GqGroup>,
						   auxiliaryInformation: string[]): ExponentiationProof {

		checkNotNull(bases);
		checkNotNull(exponent);
		checkNotNull(exponentiations);
		checkNotNull(auxiliaryInformation);
		checkArgument(auxiliaryInformation.every(auxInfo => auxInfo != null), "The auxiliary information must not contain null objects.");

		const i_aux = ImmutableArray.from(auxiliaryInformation);
		const g: GroupVector<GqElement, GqGroup> = bases;
		const x: ZqElement = exponent;
		const y: GroupVector<GqElement, GqGroup> = exponentiations;
		const zqGroup: ZqGroup = x.group;

		// Cross-dimension checks
		checkArgument(g.size !== 0, "The bases must contain at least 1 element.");
		checkArgument(g.size === y.size, "Bases and exponentiations must have the same size.");

		// Cross-group checks
		checkArgument(g.group.equals(y.group), "Bases and exponentiations must have the same group.");
		checkArgument(x.group.hasSameOrderAs(y.group),
			"The exponent and the exponentiations must have the same group order.");

		checkArgument(y.equals(ExponentiationProofService.computePhiExponentiation(x, g)),
			"The exponentiations must correspond to the exponent's and bases' phi exponentiation.");

		// Context
		const p: ImmutableBigInteger = g.group.p;
		const q: ImmutableBigInteger = g.group.q;
		checkArgument(this.hashServiceInternal.getHashLength() * BYTE_SIZE < q.bitLength(),
			"The hash service's bit length must be smaller than the bit length of q.");

		// Operations.
		const bValue: ImmutableBigInteger = this.randomServiceInternal.genRandomInteger(q);
		const b = ZqElement.create(bValue, zqGroup);
		const c: GroupVector<GqElement, GqGroup> = ExponentiationProofService.computePhiExponentiation(b, g);
		const f: ImmutableArray<Hashable> = ImmutableArray.of<Hashable>(p, q, g.toHashableForm());

		let h_aux: ImmutableArray<Hashable>;
		if (i_aux.length != 0) {
			h_aux = ImmutableArray.of<Hashable>(ExponentiationProofService.EXPONENTIATION_PROOF, i_aux);
		} else {
			h_aux = ImmutableArray.of<Hashable>(ExponentiationProofService.EXPONENTIATION_PROOF);
		}

		const eValue = byteArrayToInteger(this.hashServiceInternal.recursiveHash(f, y.toHashableForm(), c.toHashableForm(), h_aux));
		const e = ZqElement.create(eValue, zqGroup);
		const z = b.add(e.multiply(x));

		return new ExponentiationProof(e, z);
	}


}