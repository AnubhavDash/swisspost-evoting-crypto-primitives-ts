/*
 * Copyright 2026 Swiss Post Ltd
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
import {GroupElement} from "../../../src/math/group_element";
import {MathematicalGroup} from "../../../src/math/mathematical_group";
import {ImmutableBigInteger} from "../../../src/immutable_big_integer";
import {UnsupportedOperationError} from "../../../src/error/unsupported_operation_error";


export class TestGroup implements MathematicalGroup<TestGroup> {

	public isGroupMember(value: ImmutableBigInteger): boolean {
		console.log(value);
		throw new UnsupportedOperationError(`Unsupported operation error`);
	}

	get identity(): GroupElement<TestGroup> {
		throw new UnsupportedOperationError();
	}

	get q(): ImmutableBigInteger {
		throw new UnsupportedOperationError();
	}

	public equals(o: TestGroup): boolean {
		if (o == null || typeof this !== typeof o) {
			return false;
		}
		return this === o;
	}

	public hasSameOrderAs(other: MathematicalGroup<any>): boolean {
		console.log(other);
		throw new UnsupportedOperationError();
	}
}
