/* globals describe, it, assert, hashData, jsSHA, module */

/* The below if block allows this to work with preloaded globals (karma testing) and in node */
if (typeof exports === "object" && typeof module !== "undefined") {
  var jsSHA = require("../../dist/sha.js");
  var hashData = require("../hash_data.js");
}

function testVariant(variant) {
  let success = true;

  try {
    describe(`Test UMD jsSHA(${variant}) Using NIST Tests`, () => {
      hashData[variant].forEach((test) => {
        test.outputs.forEach((output) => {
          const hashObj = new jsSHA(variant, test.input.rounds || 1);
          it(test.name, () => {
            hashObj.update(test.input.value);
            expect(hashObj.getHash({ outputLen: output.outputLen || 8 })).toEqual(output.value);
          });
        });
      });
    });
  } catch (e) {
    if (e.message !== "Chosen SHA variant is not supported") {
      throw e;
    }
    success = false;
  }

  return success;
}

[
  [
    "SHA3-256",
    "SHAKE256",
  ],
].forEach((shaFamily) => {
  let successes = 0;
  shaFamily.forEach((shaVariant) => {
    successes += testVariant(shaVariant) === true ? 1 : 0;
  });

  /* This should never happen but this catches the edge case of a jsSHA file having incomplete support for something
   * it is supposed to do.  For example, SHA-1 will be broken on all of SHA-224/256 (which is fine) but it would be a
   * problem if SHA-224 was supported but not SHA-256
   */
  if (successes !== 0 && successes !== shaFamily.length) {
    throw new Error("SHA family has incomplete variant support");
  }
});
