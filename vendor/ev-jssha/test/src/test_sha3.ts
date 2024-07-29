import { runHashTests } from "./common";
import { Int_64 } from "../../src/primitives_64";
import {
  newState,
  NISTSHA3Round1In,
  NISTSHA3Round1Out,
} from "./sha3_test_consts";

import jsSHA from "../../src/sha3";

const sha3 = new jsSHA("SHA3-256");
const getNewState = sha3.newStateFunc;

describe("Test getNewState", () => {
  it("For All Variants", () => {
    expect(getNewState("SHA3-256")).toEqual(newState);
  });
});

describe("Test cloneSHA3State", () => {
  const cloneSHA3State = sha3.stateCloneFunc;

  const state = [
    [new Int_64(0, 1), new Int_64(0, 2), new Int_64(0, 3), new Int_64(0, 4), new Int_64(0, 5)],
    [new Int_64(0, 6), new Int_64(0, 7), new Int_64(0, 8), new Int_64(0, 9), new Int_64(0, 0xa)],
    [new Int_64(0, 0xb), new Int_64(0, 0xc), new Int_64(0, 0xd), new Int_64(0, 0xb), new Int_64(0, 0xf)],
    [new Int_64(0, 0x10), new Int_64(0, 0x11), new Int_64(0, 0x12), new Int_64(0, 0x3), new Int_64(0, 0x14)],
    [new Int_64(0, 0x15), new Int_64(0, 0x16), new Int_64(0, 0x17), new Int_64(0, 0x18), new Int_64(0, 0x19)],
  ];

  it("For All Variants", () => {
    expect(cloneSHA3State(state) === state).toBe(false);
    expect(cloneSHA3State(state)).toEqual(state);
  });
});

describe("Test roundSHA3", () => {
  it("With NIST Test Inputs", () => {
    expect(sha3.roundFunc(NISTSHA3Round1In.slice(), newState)).toEqual(NISTSHA3Round1Out);
  });
});

describe("Test jsSHA(SHA3)", () => {
  class jsSHAATest extends jsSHA {
    constructor(variant: "SHA3-256" | "SHAKE256", numRounds?: number) {
      super(variant, numRounds);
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

  [
    {
      variant: "SHA3-256",
      outputBinLen: 256,
      variantBlockSize: 1088,
      delimiter: 0x06,
      isVariableLen: false,
    },
    {
      variant: "SHAKE256",
      outputBinLen: -1,
      variantBlockSize: 1088,
      delimiter: 0x1f,
      isVariableLen: true,
    },
  ].forEach((test) => {
    it(`${test.variant} State Initialization`, () => {
      /*
       * Check a few basic things:
       *   1. All the variant parameters are correct
       *   2. Calling stateClone function returns a *copy* of the state
       *   3. Calling roundFunc, newStateFunc, and finalizeFunc call the expected functions
       */
      const roundFuncSpy = jest.fn(() => {});
      const newStateFuncSpy = jest.fn(() => {});
      // @ts-ignore
      const finalizeFuncFuncSpy = jest.fn((a, b, c, d, e, f, g) => {
        return 1;
      });
      const finalizeFuncSpy = jest.fn((a, b, c, d, e) => {
        return finalizeFuncFuncSpy(a, b, c, d, test.variantBlockSize, test.delimiter, e)
      });
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const hash = new jsSHAATest(test.variant);

      // Check #1
      expect(hash.getter("bigEndianMod")).toBe(1);
      expect(hash.getter("variantBlockSize")).toBe(test.variantBlockSize);
      expect(hash.getter("outputBinLen")).toBe(test.outputBinLen);
      expect(hash.getter("isVariableLen")).toBe(test.isVariableLen);

      // Check #2
      const state = [[0xdeadbeef], [0xdeadbeef], [0xdeadbeef], [0xdeadbeef], [0xdeadbeef]];
      const clonedState = hash.getter("stateCloneFunc")(state);
      expect(state === clonedState).toBe(false);
      expect(state).toEqual(clonedState);

      // Check #3
      hash.setter("roundFunc", roundFuncSpy);
      hash.getter("roundFunc")([0xdeadbeef], [[0xfacefeed]]);
      expect(roundFuncSpy).toHaveBeenLastCalledWith([0xdeadbeef], [[0xfacefeed]]);

      hash.setter("newStateFunc", newStateFuncSpy);
      hash.getter("newStateFunc")(test.variant);
      expect(newStateFuncSpy).toHaveBeenCalledWith(test.variant);

      hash.setter("finalizeFunc", finalizeFuncSpy);
      hash.getter("finalizeFunc")([0xdeadbeef], 32, 0, [[0xfacefeed]], test.outputBinLen);
      expect(finalizeFuncFuncSpy).toHaveBeenCalledWith(
          [0xdeadbeef],
          32,
          0,
          [[0xfacefeed]],
          test.variantBlockSize,
          test.delimiter,
          test.outputBinLen
      );
    });
  });

  it("With Invalid Variant", () => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore - Deliberate bad variant value to test exceptions
    expect(() => new jsSHA("SHA-TEST")).toThrow("Chosen SHA variant is not supported");
  });
});

runHashTests("SHA3-256", jsSHA);
runHashTests("SHAKE256", jsSHA);
