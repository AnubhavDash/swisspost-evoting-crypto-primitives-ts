import {ZqGroup} from "../../../src/math/zq_group";
import {ZqElement} from "../../../src/math/zq_element";
import {RandomService} from "../../../src/math/random_service";
import {GroupVector} from "../../../src/group_vector";
import {ImmutableBigInteger} from "../../../src/immutable_big_integer";

export class ZqGroupGenerator {

	private readonly groupInternal: ZqGroup;
	private readonly randomServiceInternal: RandomService;

	constructor(group: ZqGroup) {
		this.groupInternal = group;
		this.randomServiceInternal = new RandomService()
	}

	public genRandomZqElementMember(): ZqElement {
		let value: ImmutableBigInteger = this.randomServiceInternal.genRandomInteger(this.groupInternal.q);
		return ZqElement.create(value, this.groupInternal);
	}

	/**
	 * Generate a random {@link GroupVector} of {@link ZqElement} in this {@code group}.
	 *
	 * @param numElements the number of elements to generate.
	 * @return a vector of {@code numElements} random {@link ZqElement}.
	 */
	public genRandomZqElementVector(numElements: number): GroupVector<ZqElement, ZqGroup> {
		const vector: ZqElement[] = [];
		vector.length = numElements;

		for (let i = 0; i < numElements; i++) {
			vector[i] = this.genRandomZqElementMember();
		}

		return GroupVector.from(vector);
	}

	public otherElement(element: ZqElement): ZqElement {
		let member: ZqElement;
		do {
			member = this.genRandomZqElementMember();
		} while (member.equals(element));

		return member;
	}

}