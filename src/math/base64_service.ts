/*
 * Copyright 2022 Post CH Ltd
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

export class Base64Service {

	private static readonly BASE64_REGEX: RegExp = /^([A-Za-z0-9+\/]{4}){0,149}(([A-Za-z0-9+\/]{4})?|[A-Za-z0-9+\/]{3}=|[A-Za-z0-9+\/]{2}==)$/;

	public base64Encode(byteArray: Uint8Array): string {
		checkNotNull(byteArray);
		const B: Uint8Array = Uint8Array.from(byteArray);
		return Buffer.from(B).toString('base64');
	}

	/**
	 *
	 * @param string value to be decoded. Must be non-null, base64 encoded and of max length 600.
	 * @Throws IllegalArgument if input is not base64 encoded or has length greater than 600 chars.
	 */
	public base64Decode(string: string): Uint8Array {
		const S: string = checkNotNull(string);
		checkArgument(this.isBase64(S), "The given string is not a valid Base64 string.");
		return Uint8Array.from(Buffer.from(S, 'base64'))
	}

	private isBase64(string: string): boolean {
		return Base64Service.BASE64_REGEX.test(string);
	}

}