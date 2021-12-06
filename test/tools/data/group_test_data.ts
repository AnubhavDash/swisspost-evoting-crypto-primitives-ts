import {GqGroup} from "../../../src/math/gq_group";
import {ImmutableArray} from "../../../src/immutable_array";
import {RandomService} from "../../../src/math/random_service";
import {ImmutableBigInteger} from "../../../src/immutable_big_integer";

const random: RandomService = new RandomService();

const group1: GqGroup = new GqGroup(ImmutableBigInteger.fromString("11"), ImmutableBigInteger.fromString("5"), ImmutableBigInteger.fromString("3"));
const group2: GqGroup = new GqGroup(ImmutableBigInteger.fromString("23"), ImmutableBigInteger.fromString("11"), ImmutableBigInteger.fromString("2"));
const group3: GqGroup = new GqGroup(ImmutableBigInteger.fromString("47"), ImmutableBigInteger.fromString("23"), ImmutableBigInteger.fromString("2"));
const group4: GqGroup = new GqGroup(ImmutableBigInteger.fromString("59"), ImmutableBigInteger.fromString("29"), ImmutableBigInteger.fromString("3"));

const smallTestGroups: ImmutableArray<GqGroup> = ImmutableArray.of(group1, group2, group3, group4);

export const GroupTestData = {

	getGroup(): GqGroup {
		return getRandomGqGroupFrom(smallTestGroups);
	},

	/**
	 * Get a different group from the provided {@code gqGroup}.
	 *
	 * @param gqGroup the group for which to get a different one.
	 * @return a different {@link GqGroup}.
	 */
	getDifferentGqGroup(gqGroup: GqGroup): GqGroup {
		const otherGroups = smallTestGroups.filter(_ => !_.equals(gqGroup));
		return getRandomGqGroupFrom(otherGroups);
	}

}

function getRandomGqGroupFrom(groups: ImmutableArray<GqGroup>): GqGroup {
	return groups.get(random.nextInt(groups.length));
}