/*
 * Copyright 2023 Post CH Ltd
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
import {checkArgument, checkNotNull} from "../validation/preconditions";

export class Base16Service {

	private static readonly BASE16_REGEX: RegExp = /^([A-F0-9]{2}){0,299}$/;

	public base16Encode(byteArray: Uint8Array): string {
		checkNotNull(byteArray);
		const B: Uint8Array = Uint8Array.from(byteArray);
		return Buffer.from(B).toString('hex').toUpperCase();
	}

	/**
	 *
	 * @param string value to be decoded. Must be non-null, base16 encoded and of max length 600.
	 * @Throws IllegalArgument if input is not base16 encoded or has length greater than 600 chars.
	 */
	public base16Decode(string: string): Uint8Array {
		const S: string = checkNotNull(string);
		checkArgument(this.isBase16(S), "The given string is not a valid Base16 string.");
		return Uint8Array.from(Buffer.from(S, 'hex'))
	}

	private isBase16(string: string): boolean {
		return Base16Service.BASE16_REGEX.test(string);
	}

}