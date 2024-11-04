import { packedValue } from "../../src/custom_types";
import {getOutputConverter, getStrConverter, packed2uint8array} from "../../src/converters";
import * as converters from "../../src/converters"

const toPackedTests = [
  {
    name: "4-byte Input",
    inputs: {
      uint8Array: Uint8Array.from([0x41, 0x42, 0x43, 0x44]),
      existingMod: [0x00000045],
      lengthExisting: 8,
    },
    outputs: {
      originalMod: [0x44434241],
      existingMod: [0x43424145, 0x00000044],
      length: 32,
    },
  },
];

function toPackedTestsBuilder(
  funcToTest: (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    input: any,
    existingBin: number[] | undefined,
    existingBinLen: number | undefined,
  ) => packedValue,
  inputType: "uint8Array"
): void {
  toPackedTests.forEach((test) => {
    it(`${test.name} - No Existing Input with Endian Modifier`, () => {
      expect(funcToTest(test.inputs[inputType], undefined, undefined)).toEqual({
        value: test.outputs.originalMod,
        binLen: test.outputs.length,
      });
    });
    it(`${test.name} - Existing Input with Endian Modifier`, () => {
      expect(
        funcToTest(test.inputs[inputType], test.inputs.existingMod.slice(), test.inputs.lengthExisting)).toEqual(
        {
          value: test.outputs.existingMod,
          binLen: test.outputs.length + test.inputs.lengthExisting,
        }
      );
    });
  });
}

describe("Test uint8array2packed", () => {
  const uint8array2packed = getStrConverter(1);

  toPackedTestsBuilder(uint8array2packed, "uint8Array");
});

// Input value to be reused across all the packed2* tests
const packedToInput = [0x00112233, 0xaabbccdd];

describe("Test packed2uint8array", () => {
  it("16-bit Input", () => {
    expect(packed2uint8array(packedToInput, 16, -1)).toEqual(Uint8Array.from([0, 0x11]));
  });
  it("64-bit Input", () => {
    expect(
      packed2uint8array(packedToInput, 64, -1)).toEqual(
      Uint8Array.from([0, 0x11, 0x22, 0x33, 0xaa, 0xbb, 0xcc, 0xdd])
    );
  });
  it("16-bit Input with Endian Modifier", () => {
    expect(packed2uint8array(packedToInput, 16, 1)).toEqual(Uint8Array.from([0x33, 0x22]));
  });
  it("64-bit with Endian Modifier", () => {
    expect(
      packed2uint8array(packedToInput, 64, 1)).toEqual(
      Uint8Array.from([0x33, 0x22, 0x11, 0, 0xdd, 0xcc, 0xbb, 0xaa])
    );
  });
});

describe("Test getStrConverter", () => {
  let strConverter;

  it('uint8array2packed Mapping', () => {
    const spy = jest.spyOn(converters, 'getStrConverter');
    strConverter = getStrConverter(-1);
    strConverter("00", [], 0);
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockClear();
  });

  // it("uint8array2packed Unsupported", () => {
  //   expect(() => {
  //     getStrConverter(1);
  //   }).toThrow("UINT8ARRAY not supported by this environment");
  // });
});

describe("Test getOutputConverter", () => {
  let spy, outputConverter;

  const funcNameToInputValueMappings = [
      { funcName: "packed2uint8array", needsOptions: false },
    ];

  funcNameToInputValueMappings.forEach((mapping) => {
    it(`${mapping.funcName} Mapping`, () => {
      spy = jest.spyOn(converters, 'getOutputConverter')
      outputConverter = getOutputConverter(0, -1);
      outputConverter([0]);
      expect(spy).toHaveBeenCalledTimes(1);
      spy.mockClear();
    });
  });

  // it("uint8array2packed Unsupported", () => {
  //   expect(() => {
  //       getOutputConverter(0, -1);
  //     }).toThrow("UINT8ARRAY not supported by this environment");
  // });
});
