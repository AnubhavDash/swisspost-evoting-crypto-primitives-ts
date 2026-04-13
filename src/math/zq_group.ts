/*
 * Copyright 2025 Swiss Post Ltd
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {GqGroup} from "./gq_group";
import {ZqElement} from "./zq_element";
import {MathematicalGroup} from "./mathematical_group";
import {ImmutableBigInteger} from "../immutable_big_integer";
import {checkArgument, checkNotNull} from "../validation/preconditions";

/**
 * Group of integers modulo q.
 *
 * <p> Instances of this class are immutable.</p>
 */
export class ZqGroup implements MathematicalGroup<ZqGroup> {
	readonly q: ImmutableBigInteger;
	readonly identity: ZqElement;

	public constructor(q: ImmutableBigInteger) {
		checkNotNull(q);
		checkArgument(q.compareTo(ImmutableBigInteger.fromNumber(2)) >= 0);

		this.q = q;
		this.identity = ZqElement.create(ImmutableBigInteger.ZERO, this);
	}

	/**
	 * Creates a ZqGroup with the same order as the given {@link GqGroup};
	 */
	public static sameOrderAs(gqGroup: GqGroup): ZqGroup {
		checkNotNull(gqGroup);
		return new ZqGroup(gqGroup.q);
	}

	public isGroupMember(value: ImmutableBigInteger): boolean {
		return value != null && value.signum() >= 0 && value.compareTo(this.q) < 0;
	}

	public hasSameOrderAs(other: MathematicalGroup<any>): boolean {
		return this.q.equals(other.q);
	}

	public equals(o: ZqGroup): boolean {
		if (this === o) {
			return true;
		}
		if (o == null || typeof this !== typeof o) {
			return false;
		}
		return this.q.equals(o.q);
	}

	public toString(): string {
		return "ZqGroup{" + "q=" + this.q.toString() + '}';
	}
}
