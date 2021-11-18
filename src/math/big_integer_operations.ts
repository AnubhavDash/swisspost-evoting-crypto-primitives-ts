import {BigInteger} from "jsbn";
import {checkArgument, checkNotNull} from "../validation/preconditions";

export class BigIntegerOperations {

	private static MODULUS_CHECK_MESSAGE: string = "The modulus must be greater than 1";

	/**
	 * Multiplies two {@link BigInteger}s and take the modulus.
	 *
	 * @param n1      the multiplier
	 * @param n2      the multiplicand
	 * @param modulus the modulus &gt; 1
	 * @return the product n1 &times; n2 mod modulus
	 */
	static modMultiply(n1: BigInteger, n2: BigInteger, modulus: BigInteger): BigInteger {
		checkNotNull(n1);
		checkNotNull(n2);
		checkNotNull(modulus);
		checkArgument(modulus.compareTo(BigInteger.ONE) > 0, BigIntegerOperations.MODULUS_CHECK_MESSAGE);

		return n1.multiply(n2).mod(modulus);
	}

	/**
	 * Exponentiates a {@link BigInteger} by another and take the modulus. If the exponent is negative, base and modulus must be relatively prime.
	 *
	 * @param base     the base
	 * @param exponent the exponent
	 * @param modulus  the modulus &gt; 1
	 * @return the power base<sup>exponent</sup> mod modulus
	 */
	static modExponentiate(base: BigInteger, exponent: BigInteger, modulus: BigInteger) {
		checkNotNull(base);
		checkNotNull(exponent);
		checkNotNull(modulus);
		checkArgument(exponent.compareTo(BigInteger.ZERO) >= 0 || base.gcd(modulus).equals(BigInteger.ONE),
			"When the exponent is negative, base and modulus must be relatively prime");
		checkArgument(modulus.compareTo(BigInteger.ONE) > 0, BigIntegerOperations.MODULUS_CHECK_MESSAGE);

		// Handle negative base and base >= modulus
		let b: BigInteger;
		b = base.signum() < 0 || base.compareTo(modulus) >= 0 ? base.mod(modulus) : base;

		// Handle negative exponent
		let e: BigInteger;
		if (exponent.signum() < 0) {
			e = exponent.negate();
			b = b.modInverse(modulus);
		} else {
			e = exponent;
		}

		return b.modPow(e, modulus);
	}

	/**
	 * Exponentiates the elements of a list of {@link BigInteger}s by the elements of a second list and multiply the resulting terms. If an exponent
	 * is negative, then the corresponding base must be relatively prime to the modulus. This operation needs both lists to be of equal size.
	 *
	 * @param bases     the list of base values
	 * @param exponents the list of exponent values
	 * @param modulus   the modulus &gt; 1
	 * @return the product of the powers b[0]^e[0] * b[1]^e[1] * ... * b[n-1]^e[n-1] mod modulus
	 */
	public static multiModExp(bases: BigInteger[], exponents: BigInteger[], modulus: BigInteger): BigInteger {
		checkNotNull(bases);
		checkArgument(bases.every((e) => e != null), "Elements must not contain nulls");
		const basesCopy: BigInteger[] = [...bases];
		checkArgument(basesCopy.length > 0, "Bases must be non empty.");

		checkNotNull(exponents);
		checkArgument(exponents.every((e) => e != null), "Elements must not contain nulls");
		const exponentsCopy: BigInteger[] = [...exponents];

		// The next check assures also that exponentsCopy is not empty
		checkArgument(basesCopy.length == exponentsCopy.length, "Bases and exponents must have the same size");
		checkNotNull(modulus);
		checkArgument(modulus.compareTo(BigInteger.ONE) > 0, BigIntegerOperations.MODULUS_CHECK_MESSAGE);

		const modExps: BigInteger[] = [];
		for (let i = 0; i < basesCopy.length; i++) {
			modExps[i] = BigIntegerOperations.modExponentiate(basesCopy[i], exponents[i], modulus)
		}
		const reducer = (accumulator: BigInteger, currentValue: BigInteger) => BigIntegerOperations.modMultiply(accumulator, currentValue, modulus);
		return modExps.reduce(reducer, BigInteger.ONE);
	}

	/**
	 * Inverts an element with respect to a modulus.
	 *
	 * @param n       the number to be inverted
	 * @param modulus the modulus &gt; 1
	 * @return n<sup>-1</sup> mod modulus
	 */
	public static modInvert(n: BigInteger, modulus: BigInteger): BigInteger {
		checkNotNull(n);
		checkNotNull(modulus);
		checkArgument(modulus.compareTo(BigInteger.ONE) > 0, BigIntegerOperations.MODULUS_CHECK_MESSAGE);
		checkArgument(n.gcd(modulus).equals(BigInteger.ONE), "The number to be inverted must be relatively prime to the modulus.")

		return n.modInverse(modulus);
	}
}