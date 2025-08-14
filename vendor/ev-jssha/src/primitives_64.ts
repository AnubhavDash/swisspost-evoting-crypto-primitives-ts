/*
 * Note 1: All the functions in this file guarantee only that the bottom 32-bits of the returned Int_64 are correct.
 * JavaScript is flakey when it comes to bit operations and a '1' in the highest order bit of a 32-bit number causes
 * it to be interpreted as a negative number per two's complement.
 *
 * Note 2: Per the ECMAScript spec, all JavaScript operations mask the shift amount by 0x1F.  This results in weird
 * cases like 1 << 32 == 1 and 1 << 33 === 1 << 1 === 2
 */

/**
 * Int_64 is an object for 2 32-bit numbers emulating a 64-bit number.
 */
export class Int_64 {
  /**
   * @param msint_32 The most significant 32-bits of a 64-bit number.
   * @param lsint_32 The least significant 32-bits of a 64-bit number.
   */
  readonly highOrder: number;
  readonly lowOrder: number;
  constructor(msint_32: number, lsint_32: number) {
    this.highOrder = msint_32;
    this.lowOrder = lsint_32;
  }
}

/**
 * The 64-bit implementation of circular rotate left.
 *
 * This does not work for n >= 64 or n == 32 but those are never done.
 *
 * @param x The 64-bit integer argument.
 * @param n The number of bits to shift.
 * @returns `x` shifted left circularly by `n` bits.
 */
export function rotl_64(x: Int_64, n: number): Int_64 {
  let tmp;
  if (n > 32) {
    tmp = 64 - n;
    return new Int_64((x.lowOrder << n) | (x.highOrder >>> tmp), (x.highOrder << n) | (x.lowOrder >>> tmp));
  } else if (0 !== n) {
    tmp = 32 - n;
    return new Int_64((x.highOrder << n) | (x.lowOrder >>> tmp), (x.lowOrder << n) | (x.highOrder >>> tmp));
  } else {
    return x;
  }
}

/**
 * XORs two given arguments.
 *
 * @param a The first argument to be XORed.
 * @param b The second argument to be XORed.
 * @returns The The XOR `a` and `b`
 */
export function xor_64_2(a: Int_64, b: Int_64): Int_64 {
  return new Int_64(a.highOrder ^ b.highOrder, a.lowOrder ^ b.lowOrder);
}

/**
 * XORs five given arguments.
 *
 * @param a The first argument to be XORed.
 * @param b The second argument to be XORed.
 * @param c The third argument to be XORed.
 * @param d The fourth argument to be XORed.
 * @param e The fifth argument to be XORed.
 * @returns The XOR of `a`, `b`, `c`, `d`, and `e`.
 */
export function xor_64_5(a: Int_64, b: Int_64, c: Int_64, d: Int_64, e: Int_64): Int_64 {
  return new Int_64(
    a.highOrder ^ b.highOrder ^ c.highOrder ^ d.highOrder ^ e.highOrder,
    a.lowOrder ^ b.lowOrder ^ c.lowOrder ^ d.lowOrder ^ e.lowOrder
  );
}
