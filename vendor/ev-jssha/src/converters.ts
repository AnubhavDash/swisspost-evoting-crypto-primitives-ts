import { packedValue } from "./custom_types";
/**
 * Return type for all the *2packed functions
 */
const uint8array_error = "UINT8ARRAY not supported by this environment";

/**
 * Convert an Uint8Array to an array of words.
 *
 * @param arr Uint8Array to be converted to binary representation.
 * @param existingPacked A packed int array of bytes to append the results to.
 * @param existingPackedLen The number of bits in `existingPacked` array.
 * @param bigEndianMod Modifier for whether hash function is big or small endian.
 * @returns Hashmap of the packed values.
 */
function uint8array2packed(
  arr: Uint8Array,
  existingPacked: number[] | undefined,
  existingPackedLen: number | undefined,
  bigEndianMod: -1 | 1
): packedValue {
  let i, intOffset, byteOffset;

  existingPackedLen = existingPackedLen || 0;
  const packed = existingPacked || [0],
    existingByteLen = existingPackedLen >>> 3,
    shiftModifier = bigEndianMod === -1 ? 3 : 0;

  for (i = 0; i < arr.length; i += 1) {
    byteOffset = i + existingByteLen;
    intOffset = byteOffset >>> 2;
    if (packed.length <= intOffset) {
      packed.push(0);
    }
    packed[intOffset] |= arr[i] << (8 * (shiftModifier + bigEndianMod * (byteOffset % 4)));
  }

  return { value: packed, binLen: arr.length * 8 + existingPackedLen };
}

/**
 * Function that takes an input format and UTF encoding and returns the appropriate function used to convert the input.
 *
 * @returns Function that will convert an input to a packed int array.
 */
export function getStrConverter(
    bigEndianMod: -1 | 1
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
): (input: any, existingBin?: number[], existingBinLen?: number) => packedValue {

  try {
    new Uint8Array(0);
  } catch (ignore) {
    throw new Error(uint8array_error);
  }

  /**
   * @param arr Uint8Array to be converted to binary representation.
   * @param existingPacked A packed int array of bytes to append the results to.
   * @param existingPackedLen The number of bits in `existingPacked` array.
   * @returns Hashmap of the packed values.
   */
  return function (arr: Uint8Array, existingBin?: number[], existingBinLen?: number): packedValue {
    return uint8array2packed(arr, existingBin, existingBinLen, bigEndianMod);
  };
}

/**
 * Convert an array of words to an Uint8Array.
 *
 * @param packed Array of integers to be converted.
 * @param outputLength Length of output in bits.
 * @param bigEndianMod Modifier for whether hash function is big or small endian.
 * @returns An Uint8Array containing bytes from `packed.
 */
export function packed2uint8array(packed: number[], outputLength: number, bigEndianMod: -1 | 1): Uint8Array {
  let i;
  const length = outputLength / 8,
    shiftModifier = bigEndianMod === -1 ? 3 : 0,
    retVal = new Uint8Array(length);

  for (i = 0; i < length; i += 1) {
    retVal[i] = (packed[i >>> 2] >>> (8 * (shiftModifier + bigEndianMod * (i % 4)))) & 0xff;
  }

  return retVal;
}

/**
 * Function that takes an output format and associated parameters and returns a function that converts packed integers
 * to that format.
 *
 * @param bigEndianMod Modifier for whether hash function is big or small endian.
 * @param outputBinLen Output length in bits.
 * @returns Function that will convert a packed integer array to desired format.
 */
export function getOutputConverter(
  outputBinLen: number,
  bigEndianMod: -1 | 1
): (binarray: number[]) => Uint8Array {
      try {
        /* Need to test Uint8Array support */
        new Uint8Array(0);
      } catch (ignore) {
        throw new Error(uint8array_error);
      }
      return function (binarray: number[]): Uint8Array {
        return packed2uint8array(binarray, outputBinLen, bigEndianMod);
      };
}
