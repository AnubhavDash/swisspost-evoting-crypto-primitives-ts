import jsSHA from "../../src/sha";
import { runHashTests } from "./common";

runHashTests("SHA3-256", jsSHA);
runHashTests("SHAKE256", jsSHA);

describe("Test jsSHA Constructor", () => {
  it("Invalid Variant", () => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore - Deliberate bad variant value
    expect(() => new jsSHA("SHA-TEST")).toThrow("Chosen SHA variant is not supported");
  });
});
