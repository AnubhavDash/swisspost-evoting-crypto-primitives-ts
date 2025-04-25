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

import {BASE16_ALPHABET} from "../../src/math/base16-alphabet";


describe('A Base16Alphabet calling', () => {

  test('get with a valid index behaves as expected', () => {
    const expected: string = String.fromCharCode(parseInt('0032', 16)); // 2 (U+0032) -> 011
    const index: number = 2;
    const result: string = BASE16_ALPHABET.get(index);

    expect(result).toEqual(expected);
  });

  test('length behaves as expected', () => {
    const expected: number = 16;
    const result: number = BASE16_ALPHABET.length;

    expect(result).toEqual(expected);
  });

});

describe('Base16Alphabet', () => {

  interface NonPartCharacter {
    input: string,
    expectedOutput: boolean
  }

  function getNonPartCharacters(): NonPartCharacter[] {
    return [
      {input: "@", expectedOutput: false},
      {input: "?", expectedOutput: false},
      {input: "G", expectedOutput: false},
      {input: "Z", expectedOutput: false}
    ];
  }

  test.each(getNonPartCharacters())("does not contain non-part alphabet character like $input", ({input, expectedOutput}) => {
    const result: boolean = BASE16_ALPHABET.includes(input);

    expect(result).toEqual(expectedOutput);
  });

});
