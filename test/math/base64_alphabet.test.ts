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

import {BASE64_ALPHABET} from "../../src/math/base64-alphabet";


describe('A Base64Alphabet calling', () => {

  test('get with a valid index behaves as expected', () => {
    const expected: string = String.fromCharCode(parseInt('0x0043', 16)); // C (U+0043) -> 021
    const index: number = 2;
    const result: string = BASE64_ALPHABET.get(index);

    expect(result).toEqual(expected);
  });

  test('length behaves as expected', () => {
    const expected: number = 64;
    const result: number = BASE64_ALPHABET.length;

    expect(result).toEqual(expected);
  });

});

describe('Base64Alphabet', () => {

  interface NonPartCharacter {
    input: string,
    expectedOutput: boolean
  }

  function getNonPartCharacters(): NonPartCharacter[] {
    return [
      {input: "@", expectedOutput: false},
      {input: "?", expectedOutput: false},
      {input: ".", expectedOutput: false},
      {input: "*", expectedOutput: false}
    ];
  }

  test.each(getNonPartCharacters())("does not contain non-part alphabet character like $input", ({input, expectedOutput}) => {
    const result: boolean = BASE64_ALPHABET.includes(input);

    expect(result).toEqual(expectedOutput);
  });

});
