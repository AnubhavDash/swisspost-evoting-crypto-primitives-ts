import {GroupVector} from "../group_vector";
import {ZqElement} from "../math/zq_element";
import {checkArgument, checkNotNull} from "../validation/preconditions";
import {ZqGroup} from "../math/zq_group";

/**
 * Adds the first vector to the second one element-wise.
 *
 * @param first  the first vector.
 * @param second the second vector.
 * @return a new {@link GroupVector} which is the result of {@code first} + {@code second}.
 */
export function vectorAddition(first: GroupVector<ZqElement, ZqGroup>, second: GroupVector<ZqElement, ZqGroup>): GroupVector<ZqElement, ZqGroup> {
	checkNotNull(first);
	checkNotNull(second);
	checkArgument(first.size === second.size, "The vectors to be added must have the same size.");
	checkArgument(first.group.equals(second.group), "Both vectors must have the same group.");

	let l: number = first.size;

	let result: ZqElement[] = [];
	result.length = l;

	for (let i = 0; i < l; i++) {
		result[i] = first.get(i).add(second.get(i))
	}

	return GroupVector.from(result);
}

/**
 * Multiplies a vector with a scalar.
 *
 * @param scalar the scalar to be multiplied with.
 * @param vector the vector to be multiplied with.
 * @return the vector resulting from the scalar product {@code scalar} * {@code vector}.
 */
export function vectorScalarMultiplication(scalar: ZqElement, vector: GroupVector<ZqElement, ZqGroup>): GroupVector<ZqElement, ZqGroup> {
	checkNotNull(vector);
	checkNotNull(scalar);
	checkArgument(vector.group.equals(scalar.group), "The scalar must be of the same group than the vector.");

	const l = vector.size;

	let result: ZqElement[] = [];
	result.length = l;
	for (let i = 0; i < l; i++) {
		result[i] = scalar.multiply(vector.get(i));
	}

	return GroupVector.from(result);
}