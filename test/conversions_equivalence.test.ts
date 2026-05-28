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
import {integerToFixedLengthByteArray} from "../src/conversions";
import {ImmutableBigInteger} from "../src/immutable_big_integer";
import {ImmutableUint8Array} from "../src/immutable_uint8Array";
import {TestRandomService} from "./tools/math/test_random_service";

const testRandomService = new TestRandomService();

describe("Conversions implementations are equivalent with specification for", () => {
	test("integerToFixedLengthByteArray", () => {
		for (let i = 0; i < 1000; i++) {
			const bigInteger = testRandomService.genRandomIntegerOfLength(3072);
			const m = Math.max(Math.ceil(bigInteger.bitLength() / 8), 1) + Math.floor(Math.random() * 384);

			expect(integerToFixedLengthByteArray(bigInteger, m)).toEqual(integerToFixedLengthByteArraySpec(bigInteger, m));
		}
	});

	function integerToFixedLengthByteArraySpec(x: ImmutableBigInteger, m: number): ImmutableUint8Array {
		const TWOHUNDRED_FIFTY_SIX: ImmutableBigInteger = ImmutableBigInteger.BYTE_BASE;
		const B: Uint8Array = new Uint8Array(m);
		for (let i = 0; i < m; i++) {
			B[m - i - 1] = x.mod(TWOHUNDRED_FIFTY_SIX).intValue();
			x = x.divide(TWOHUNDRED_FIFTY_SIX);
		}
		return ImmutableUint8Array.from(B);
	}
});
