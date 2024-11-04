import { getOutputLength, packedLEConcat, jsSHABase } from "../../src/common";
import {
  packedValue,
} from "../../src/custom_types";

describe("Test packedLEConcat", () => {
  it("For 2 0-byte Values", () => {
    expect(packedLEConcat({ value: [], binLen: 0 }, { value: [], binLen: 0 })).toEqual({ value: [], binLen: 0 });
  });

  it("For 2 3-byte Values", () => {
    expect(packedLEConcat({ value: [0x00112233], binLen: 24 }, { value: [0x00aabbcc], binLen: 24 })).toEqual({
      value: [0xcc112233 | 0, 0x0000aabb],
      binLen: 48,
    });
  });

  it("For 2 4-byte Values", () => {
    expect(packedLEConcat({ value: [0x11223344], binLen: 32 }, { value: [0xaabbccdd], binLen: 32 })).toEqual({
      value: [0x11223344, 0xaabbccdd],
      binLen: 64,
    });
  });

  it("For 1 1-byte and 1 3-byte Value", () => {
    expect(packedLEConcat({ value: [0x00000011], binLen: 8 }, { value: [0x00aabbcc], binLen: 24 })).toEqual({
      value: [0xaabbcc11 | 0],
      binLen: 32,
    });
  });
});

describe("Test getOutputOpts", () => {
  it("Empty Input", () => {
    expect(getOutputLength()).toBe(-1);
  });

  it("outputLen Specified", () => {
    expect(getOutputLength({ outputLen: 16, shakeLen: 8 })).toBe(16);
  });

  it("shakeLen Specified", () => {
    expect(getOutputLength({ shakeLen: 8 })).toBe(8);
  });

  it("Invalid shakeLen", () => {
    expect(() => {
      getOutputLength({ shakeLen: 1 });
    }).toThrow("Output length must be a multiple of 8");
  });

  it("Invalid outputLen", () => {
    expect(() => {
      getOutputLength({ outputLen: 1 });
    }).toThrow("Output length must be a multiple of 8");
  });
});

describe("Test jsSHABase", () => {
  const stubbedStrConverter = jest.fn((str: Uint8Array, remainder: number[], remainderLen: number) => {
    if (str.at(0) === 65 && remainder.length === 0 && remainderLen === 0) {
      return { value: [dummyVals[0]], binLen: 32 };
    } else {
      return { value: [dummyVals[0], dummyVals[0]], binLen: 64 };
    }
      }),
    stubbedRound = jest.fn(() => { return [dummyVals[1], dummyVals[2]] }),
    stubbedNewState = jest.fn(() => { return [1, 2] }),
    stubbedFinalize = jest.fn(() => { return [dummyVals[0], dummyVals[1]] }),
    stubbedStateClone = jest.fn(() => { return [dummyVals[2], dummyVals[3]] }),
    dummyValsUInt8 = Uint8Array.of(0x11, 0x22, 0x33, 0x44, 0xaa, 0xbb, 0xcc, 0xdd,
        0xde, 0xad, 0xbe, 0xef, 0xfa, 0xce, 0xfe, 0xed, 0xba, 0xdd, 0xca, 0xfe, 0xde, 0xad, 0xca, 0xfe,
        0xde, 0xad, 0x2b, 0xad, 0xde, 0xad, 0xde, 0xad, 0xca, 0xfe, 0xd0, 0x0d, 0xde, 0xca, 0xfb, 0xad,
        0xfe, 0xe1, 0xde, 0xad, 0xde, 0xad, 0xfa, 0x11),
    dummyVals = [
      0x11223344, 0xaabbccdd, 0xdeadbeef, 0xfacefeed, 0xbaddcafe, 0xdeadcafe, 0xdead2bad, 0xdeaddead, 0xcafed00d,
      0xdecafbad, 0xfee1dead, 0xdeadfa11,
    ];

  class jsSHAATest extends jsSHABase<number[], "SHA-TEST"> {
    intermediateState: number[];
    variantBlockSize: number;
    bigEndianMod: -1 | 1;
    outputBinLen: number;
    isVariableLen: boolean;

    /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
    converterFunc: (input: any, existingBin: number[], existingBinLen: number) => packedValue;
    roundFunc: (block: number[], H: number[]) => number[];
    finalizeFunc: (remainder: number[], remainderBinLen: number, processedBinLen: number, H: number[]) => number[];
    stateCloneFunc: (state: number[]) => number[];
    newStateFunc: (variant: "SHA-TEST") => number[];

    constructor(variant: "SHA-TEST", numRounds?: number) {
      super(variant, numRounds);

      this.bigEndianMod = -1;
      this.converterFunc = stubbedStrConverter;
      this.roundFunc = stubbedRound;
      this.stateCloneFunc = stubbedStateClone;
      this.newStateFunc = stubbedNewState as unknown as (variant: "SHA-TEST") => number[];
      this.finalizeFunc = stubbedFinalize;

      this.intermediateState = [0, 0];
      this.variantBlockSize = 64;
      this.outputBinLen = 64;
      this.isVariableLen = false;
    }

    /*
     * Dirty hack function to expose the protected members of jsSHABase
     */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    getter(propName: string): any {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore - Override "any" ban as this is only used in testing
      return this[propName];
    }

    /*
     * Dirty hack function to expose the protected members of jsSHABase
     */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setter(propName: string, value: any): void {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore - Override "any" ban as this is only used in testing
      this[propName] = value;
    }
  }

  it("Test Constructor with Empty Options", () => {
    const stubbedJsSHA = new jsSHAATest("SHA-TEST");

    expect(stubbedJsSHA.getter("shaVariant")).toBe("SHA-TEST");
    expect(stubbedJsSHA.getter("numRounds")).toBe(1);
    expect(stubbedJsSHA.getter("remainderLen")).toBe(0);
    expect(stubbedJsSHA.getter("processedLen")).toBe(0);
    expect(stubbedJsSHA.getter("updateCalled")).toBe(false);
    expect(stubbedJsSHA.getter("remainder")).toEqual([]);
    expect(stubbedJsSHA.getter("keyWithIPad")).toEqual([]);
    expect(stubbedJsSHA.getter("keyWithOPad")).toEqual([]);
  });

  it("Test Constructor with Bad numRounds", () => {
    expect(() => {
      new jsSHAATest("SHA-TEST", 1.2);
    }).toThrow("numRounds must a integer >= 1");

    expect(() => {
      new jsSHAATest("SHA-TEST", -1);
    }).toThrow("numRounds must a integer >= 1");
  });

  it("Test update", () => {
    /*
     * This is rather difficult to test, so we want to check a few basic things:
     *   1. It returns a reference to the jsSHA object
     *   2. It passed the input to the string conversion function correctly
     *   3. It did *not* call the round function when the input was smaller than the block size
     *   4. Intermediate state was untouched but remainder variables are updated
     *   5. It *did* call the round function when the input was greater than or equal to than the block size
     *   6. Intermediate state and associated variables are set correctly
     */
    const stubbedJsSHA = new jsSHAATest("SHA-TEST"),
      inputStr = Uint8Array.of(65, 66, 67, 68);

    stubbedStrConverter.mockClear();
    stubbedRound.mockClear();
    stubbedNewState.mockClear();
    stubbedFinalize.mockClear();
    stubbedStateClone.mockClear();

    // Check #1
    expect(stubbedJsSHA).toBe(stubbedJsSHA.update(inputStr));
    // Check #2
    expect(stubbedStrConverter).toHaveBeenCalledWith(inputStr, [], 0);
    expect(stubbedStrConverter).toHaveBeenCalledTimes(1)
    // Check #3
    expect(stubbedRound).toHaveBeenCalledTimes(0);
    // Check #4
    expect(stubbedJsSHA.getter("intermediateState")).toEqual([0, 0]);
    expect(stubbedJsSHA.getter("remainder")).toEqual([dummyVals[0]]);
    expect(stubbedJsSHA.getter("remainderLen")).toBe(32);
    expect(stubbedJsSHA.getter("processedLen")).toBe(0);
    expect(stubbedJsSHA.getter("updateCalled")).toBe(true);

    stubbedJsSHA.update(inputStr);
    // Check #2 again to make sure state is being passed correctly
    expect(stubbedStrConverter).toHaveBeenCalledTimes(2);
    expect(stubbedStrConverter).toHaveBeenNthCalledWith(2, inputStr, [dummyVals[0]], 32);
    // Check #5
    expect(stubbedRound).toHaveBeenCalledWith([dummyVals[0], dummyVals[0]], [0, 0]);
    expect(stubbedRound).toHaveBeenCalledTimes(1);

    // Check #6
    expect(stubbedJsSHA.getter("intermediateState")).toEqual([dummyVals[1], dummyVals[2]]);
    expect(stubbedJsSHA.getter("remainder")).toEqual([]);
    expect(stubbedJsSHA.getter("remainderLen")).toBe(0);
    expect(stubbedJsSHA.getter("processedLen")).toBe(64);
  });

  it("Test getHash Without Needed outputLen ", () => {
    const stubbedJsSHA = new jsSHAATest("SHA-TEST");

    stubbedJsSHA.setter("isVariableLen", true);
    expect(() => {
      stubbedJsSHA.getHash({});
    }).toThrow("Output length must be specified in options");
  });

  it("Test getHash", () => {
    /*
     * Check a few basic things:
     *   1. The output of getHash should equal the first outputBinLen bits of the output of finalizeFunc
     *   2. intermediateState and remainder should not be changed by calling getHash
     *   3. finalize should be called once with the correct inputs
     */
    const stubbedJsSHA = new jsSHAATest("SHA-TEST");

    stubbedJsSHA.setter("intermediateState", [dummyVals[4]]);
    const intermediateState = stubbedJsSHA.getter("intermediateState");
    stubbedJsSHA.setter("remainder", [dummyVals[5]]);
    const remainder = stubbedJsSHA.getter("remainder");
    stubbedJsSHA.setter("remainderLen", 32);
    stubbedJsSHA.setter("processedLen", 64);

    stubbedFinalize.mockClear();

    // Check #1
    expect(stubbedJsSHA.getHash()).toEqual(dummyValsUInt8.subarray(0, 8));

    // Check #2, note deliberate use of equal vs deepEqual
    expect(intermediateState).toBe(stubbedJsSHA.getter("intermediateState"));
    expect(remainder).toBe(stubbedJsSHA.getter("remainder"));

    // Check #3
    expect(stubbedFinalize).toHaveBeenCalledWith(
        [dummyVals[5]],
        32,
        64,
        [dummyVals[2], dummyVals[3]],
        stubbedJsSHA.getter("outputBinLen")
      );
    expect(stubbedFinalize).toHaveBeenCalledTimes(1)
  });

  it("Test getHash for SHAKE", () => {
    /*
     * Check a few basic things:
     *   1. The output of getHash should equal the first outputLen bits of the output of finalizeFunc
     *   2. finalize should be called once with the correct inputs
     */
    const stubbedJsSHA = new jsSHAATest("SHA-TEST");
    stubbedJsSHA.setter("isVariableLen", true);
    stubbedJsSHA.setter("intermediateState", [dummyVals[4]]);
    stubbedJsSHA.setter("remainder", [dummyVals[5]]);
    stubbedJsSHA.setter("remainderLen", 32);
    stubbedJsSHA.setter("processedLen", 64);

    stubbedFinalize.mockClear();

    // Check #1
    expect(stubbedJsSHA.getHash({ outputLen: 32 })).toEqual(dummyValsUInt8.subarray(0, 4));

    // Check #2
    expect(stubbedFinalize).toHaveBeenCalledWith([dummyVals[5]], 32, 64, [dummyVals[2], dummyVals[3]], 32);
  });

  it("Test getHash for numRounds=3", () => {
    /*
     * Check a few basic things:
     *   1. The output of getHash should equal the output of last finalizeFunc call
     *   2. finalizeFunc should be called numRound times
     */
    const stubbedJsSHA = new jsSHAATest("SHA-TEST", 3);

    stubbedFinalize.mockClear();
    stubbedFinalize.mockReturnValueOnce([dummyVals[0], dummyVals[1]])
        .mockReturnValueOnce([dummyVals[0], dummyVals[1]])
        .mockReturnValue([dummyVals[2], dummyVals[3]]);

    // Check #1
    expect(stubbedJsSHA.getHash()).toEqual(dummyValsUInt8.subarray(8, 16));

    // Check #2
    expect(stubbedFinalize).toHaveBeenCalledTimes(3);
  });

  it("Test getHash for SHAKE numRounds=3", () => {
    /*
     * Check a few basic things:
     *   1. The output of getHash should equal the output of last finalizeFunc call
     *   2. finalizeFunc should be called numRound times
     *   3. The last numRound-1 calls of finalizeFunc should have the last 32-outputLen bits 0ed out
     */
    const stubbedJsSHA = new jsSHAATest("SHA-TEST", 3);
    stubbedJsSHA.setter("isVariableLen", true);

    stubbedFinalize.mockClear();
    stubbedFinalize.mockReturnValueOnce([dummyVals[0], dummyVals[1]])
        .mockReturnValueOnce([dummyVals[0], dummyVals[1]])
        .mockReturnValue([dummyVals[2], dummyVals[3]]);

    // Check #1
    expect(stubbedJsSHA.getHash({ outputLen: 24 })).toEqual(dummyValsUInt8.subarray(8, 11));

    // Check #2
    expect(stubbedFinalize).toHaveBeenCalledTimes(3);

    // Check #3
    expect(stubbedFinalize).toHaveBeenNthCalledWith(2, [dummyVals[0], dummyVals[1] & 0x00ffffff], 24, 0, [1,2], 24);
    expect(stubbedFinalize).toHaveBeenNthCalledWith(3, [dummyVals[0], dummyVals[1] & 0x00ffffff], 24, 0, [1,2], 24);
  });
});
