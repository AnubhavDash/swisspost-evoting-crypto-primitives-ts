import { sha_variant_error } from "./common";
import jsSHA3 from "./sha3";

export default class jsSHA {
  private readonly shaObj: jsSHA3;
  /**
   * @param variant The desired SHA variant (SHA3-256, SHAKE256) as a string.
   * @param numRounds The desired number of rounds to be executed. Defaults to 1.
   */
  constructor(variant: "SHA3-256" | "SHAKE256", numRounds?: number) {
    if (
      "SHA3-256" == variant ||
      "SHAKE256" == variant
    ) {
      this.shaObj = new jsSHA3(variant, numRounds);
    } else {
      throw new Error(sha_variant_error);
    }
  }

  /**
   * Takes `input` and hashes as many blocks as possible. Stores the rest for either a future `update` or `getHash` call.
   *
   * @param input The input to be hashed.
   * @returns A reference to the object.
   */
  update(input: Uint8Array): this {
    this.shaObj.update(input);

    return this;
  }

  /**
   * Returns the desired SHA hash of the input fed in via `update` calls.
   *
   * @param options Options in the form of { outputUpper?: boolean; b64Pad?: string; outputLen?: number;  }.
   *   `outputLen` is required for variable length output variants (this option was previously called `shakeLen` which
   *    is now deprecated).
   *   `outputUpper` is only for HEX output (defaults to false) and b64pad is only for B64 output (defaults to "=").
   * @returns The hash in the format specified.
   */
  getHash(options?: { outputLen?: number; shakeLen?: number }): Uint8Array {
    return this.shaObj.getHash(options);
  }
}
