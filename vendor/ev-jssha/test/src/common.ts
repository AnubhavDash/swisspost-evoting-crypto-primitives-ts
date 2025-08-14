import hashData from "../hash_data.js";

export function runHashTests(
  variant:
    | "SHA3-256"
    | "SHAKE256",
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  jsSHA: any
): void {
  describe(`Test jsSHA(${variant}) Using NIST Tests`, () => {
    hashData[variant].forEach((test) => {
      test.outputs.forEach((output) => {
        it(test.name, () => {
          const hashObj = new jsSHA(variant, test.input.rounds || 1);
          hashObj.update(test.input.value);
          expect(hashObj.getHash({ outputLen: output.outputLen || 8 })).toEqual(output.value);
        });
      });
    });
  });
}
