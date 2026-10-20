# Changelog

## Release 1.6.2

Release 1.6.2 is a minor maintenance patch containing the following changes:

* Fixed the equality of GroupVector and ElGamal multi-recipient ciphertexts, messages and public keys when comparing operands of different sizes.
* Improved performance by converting byte arrays to integers in linear time.
* Improved performance by converting hexadecimal and decimal strings in linear time.
* Improved performance by encoding strings to UTF-8 only once.
* Improved performance by omitting the redundant gcd check when inverting Gq elements.
* Removed the ev-utf8 third-party library, reducing the number of third-party libraries in the cryptographic core (feedback from Rolf Haenni, Reto Koenig, Philipp Locher) and in line with measure A.10 of the Federal Chancellery.
* Improved and extended unit tests.
* Minor code improvements.
* Updated dependencies and third-party libraries.

## Release 1.6.1

Release 1.6.1 is a minor maintenance patch containing the following changes:

* Enforced integer validation on numeric parameters.
* Used lazy message interpolation in checkArgument to avoid unnecessary string computation.
* Configured Prettier for consistent TypeScript formatting.
* Minor code improvements.
* Updated dependencies and third-party libraries.

## Release 1.6.0

Release 1.6.0 includes some feedback from the Federal Chancellery's mandated experts and other experts of the community.
We want to thank the experts for their high-quality, constructive remarks:

* Thomas Edmund Haines (Australian National University), Olivier Pereira (Université catholique Louvain), Vanessa Teague (Thinking Cybersecurity)
* Aleksander Essex (Western University Canada)
* Rolf Haenni, Reto Koenig, Philipp Locher, Eric Dubuis (Bern University of Applied Sciences)

Release 1.6.0 includes the following functionalities and improvements:

* Added the getSymmetricCiphertextParts method (feedback from Rolf Haenni, Reto Koenig, Philipp Locher).
* Added the getMergedString method.
* Injected RandomService into Argon2Service and SymmetricAuthenticatedEncryptionService, replacing direct use of SecureRandomGenerator (feedback from Rolf Haenni, Reto Koenig, Philipp Locher).
* Simplified the implementation of various conversion methods.
* Moved byteLength from RandomService to the arrays module
* Aligned the return value of byteLength(0) to the specification.
* Aligned byteArrayToInteger to specification by accepting empty byte arrays.
* Aligned handling empty byte arrays in RecursiveHash and RecursiveHashOfLength algorithms to specification.
* Aligned cutToBitLength method to specification.
* Renamed integerToByteArray to integerToFixedLengthByteArray and introduced a new integerToByteArray that infers the required byte length automatically.
* Improved genRandomString to validate that the supplied alphabet is non-empty and contains at least two characters.
* Aligned genRandomInteger to specification to correctly return zero when the upper bound m equals one.
* Replaced window.crypto.subtle with self.crypto.subtle to ensure compatibility with WebWorker environments.
* Improved and extended unit tests.
* Improved TypeScript formatting.
* Various small code improvements and alignments.
* Updated dependencies and third-party libraries.

## Release 1.5.3

Release 1.5.3 is a minor maintenance patch containing the following changes:

* Updated dependencies and third-party libraries.

## Release 1.5.2.1

Release 1.5.2.1 is a minor maintenance patch containing the following changes:

* Updated dependencies and third-party libraries.

## Release 1.5.2

Release 1.5.2 is a minor maintenance patch containing the following changes:

* Isolated improvements to build reproducibility.
* Updated dependencies and third-party libraries.

## Release 1.5.1

Release 1.5.1 is a minor maintenance patch containing the following changes:

* Updated dependencies and third-party libraries.

## Release 1.5.0

Release 1.5.0 includes some feedback from the Federal Chancellery's mandated experts and other experts of the community (see above) and other experts of the community.

The following functionalities and improvements are included in release 1.5.0:

* Internalize the dependencies jsSHA and utf8. Thereby, the crypto-primitives-ts repository no longer has any external dependencies (in line with measure A.10 of the Federal Chancellery's catalogue of measures).
* Ensure immutability for map and set objects.
* Minor improvements.
* Updated development dependencies.

## Release 1.4.5

Release 1.4.5 is a minor maintenance patch containing the following changes:

* Updated dependencies and third-party libraries.

## Release 1.4.4

Release 1.4.4 is a minor maintenance patch containing the following changes:

* Updated dependencies and third-party libraries.

## Release 1.4.3

Release 1.4.3 is a minor maintenance patch containing the following changes:

* Small adjustments to ByteLength and ByteArrayToInteger (feedback from Rolf Haenni, Reto Koenig, Philipp Locher).
* Updated dependencies and third-party libraries.

## Release 1.4.2

Release 1.4.2 is a minor maintenance patch containing the following changes:

* Updated dependencies and third-party libraries.

## Release 1.4.1

Release 1.4.1 is a minor maintenance patch containing the following changes:

* Updated dependencies and third-party libraries.

## Release 1.4.0

Release 1.4.0 includes some feedback from the Federal Chancellery's mandated experts (see above) and other experts of the community.

The following functionalities and improvements are included in release 1.4.0:
* Legacy security level removed, extended security level renamed to standard.
* Removed a significant amount of third-party code by integrating the Argon2 Hash-WASM library (feedback from Rolf Haenni, Reto Koenig, Philipp Locher, and Eric Dubuis).
* Improved object-oriented design of the GqElement class (feedback from Rolf Haenni, Reto Koenig, Philipp Locher, and Eric Dubuis).
* Removed the confusing Argon2 profiles (feedback from Rolf Haenni, Reto Koenig, Philipp Locher, and Eric Dubuis).
* Added the generation and verification of Schnorr proofs to TypeScript.
* Fixed minor errors and inconsistencies.
* Updated dependencies and third-party libraries.

## Release 1.3.3

Release 1.3.3 is a minor maintenance patch containing the following changes:

* Updated dependencies and third-party libraries.

## Release 1.3.2

Release 1.3.2 is a minor maintenance patch containing the following changes:

* Updated dependencies and third-party libraries.

## Release 1.3.1

Release 1.3.1 includes some feedback from the Federal Chancellery's mandated experts (see above) and other experts of the community.

The following functionalities and improvements are included in release 1.3.1:

* Adapted algorithms RecurisveHashToZq and HashAndSquare (feedback from Thomas Haines, Olivier Pereira, and Vanessa Teague).
* Optimized the GenExponentiationProof algorithm by omitting the costly input check on the input elements. Included a justification.
* VerifyExponentiation - merged lines to be consistent with the proof generation (feedback from Rolf Haenni, Reto Koenig, Philipp Locher, and Eric Dubuis).
* Updated dependencies and third-party libraries.

## Release 1.3.0

Release 1.3.0 includes some feedback from the Federal Chancellery's mandated experts (see above) and other experts of the community.

The following functionalities and improvements are included in release 1.3.0:

* Added a validation in the StringToByteArray method that the input is a valid UTF-8 string (feedback from Vanessa Teague, Olivier Pereira, and Thomas Haines and reported in GitLab Issue [46 / #YWH-PGM232-122](https://gitlab.com/swisspost-evoting/e-voting/e-voting-documentation/-/issues/46)).
* Improved the performance of the verification of the zero-knowledge proofs.
* Centralized the Argon2id parameters.
* Implemented the Base16 encode and decode methods.
* Updated dependencies and third-party libraries.

---

## Release 1.2.1

Release 1.2.1 includes some feedback from the Federal Chancellery's mandated experts (see above)

The following functionalities and improvements are included in release 1.2.1:

* Improved the RecursiveHashToZq algorithm to ensure that it is collision resistant.
* Updated dependencies and third-party libraries.

---

## Release 1.2

Release 1.2 includes some feedback from the Federal Chancellery's mandated experts (see above)

The following functionalities and improvements are included in release 1.2:

* Improved the secure random generator when invoked inside a WebWorker (feedback from Rolf Haenni, Reto Koenig, Philipp Locher, and Eric Dubuis).
* Improved the alignment of the GenRandomInteger algorithm and implemented the byteLength method (feedback from Rolf Haenni, Reto Koenig, Philipp
  Locher, and Eric Dubuis).
* Simplified the VerifyPlaintext algorithm (feedback from Rolf Haenni, Reto Koenig, Philipp Locher, and Eric Dubuis).
* Introduced a divide method for GqElements (feedback from Rolf Haenni, Reto Koenig, Philipp Locher, and Eric Dubuis).
* Implemented the Schnorr proofs.
* Updated dependencies, notably the Verificatum typescript library.

---

## Release 1.1

Release 1.1 includes some feedback from the Federal Chancellery's mandated experts (see above)

The following functionalities and improvements are included in release 1.1:

* Implemented the Base16Encode and Base16Decode wrapper methods (feedback from Rolf Haenni, Reto Koenig, Philipp Locher, and Eric Dubuis).
* Improved the immutability of objects (feedback from Rolf Haenni, Reto Koenig, Philipp Locher, and Eric Dubuis).
* Implemented the prime-gq-element objects.
* Improved the alignment of the method GenRandomInteger (feedback from Rolf Haenni, Reto Koenig, Philipp Locher, and Eric Dubuis).
* Removed the probabilistic primality tests (feedback from Rolf Haenni, Reto Koenig, Philipp Locher, and Eric Dubuis).

---

## Release 1.0

Release 1.0 includes the following improvements:

* Split the algorithm Argon2id into two separate algorithm GenArgon2id and GetArgon2id.
* Improved the RecursiveHash's collision-resistance for nested objects (refers to #YWH-PGM2323-69 mentionned
  in [GitLab issue #37](https://gitlab.com/swisspost-evoting/e-voting/e-voting-documentation/-/issues/37)).
* Ensured the injective encoding of the associated data in the GenCiphertextSymmetric method (refers to #YWH-PGM2323-70 mentionned
  in [GitLab issue #37](https://gitlab.com/swisspost-evoting/e-voting/e-voting-documentation/-/issues/37)).
* Switched the underlying cryptographic library to
  the [Verificatum TypeScript Big Integer library](https://github.com/verificatum/verificatum-vts-ba), implemented by Douglas Wikström.

---

## Release 0.15

Release 0.15 includes the following improvements:

* Implemented the methods GenCiphertextSymmetric and GetMessageSymmetric
* Renamed the methods multiply and exponentiate to GetCiphertextProduct and GetCiphertextExponentiation

---

## Release 0.14

Release 0.14 includes the following improvement:

* Fixed a minor mistake in the IntegerToString implementation.
