# Changelog

## Release 1.1

Release 1.1 includes some feedback from the Federal Chancellery's mandated experts. We want to thank the experts for their high-quality, constructive remarks:

* Vanessa Teague (Thinking Cybersecurity), Olivier Pereira (Université catholique Louvain), Thomas Edmund Haines (Australian National University)
* Aleksander Essex (Western University Canada)
* Rolf Haenni, Reto Koenig, Philipp Locher, Eric Dubuis (Bern University of Applied Sciences)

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
* Improved the RecursiveHash's collision-resistance for nested objects (refers to #YWH-PGM2323-69 mentionned in [GitLab issue #37](https://gitlab.com/swisspost-evoting/e-voting/e-voting-documentation/-/issues/37)).
* Ensured the injective encoding of the associated data in the GenCiphertextSymmetric method (refers to #YWH-PGM2323-70 mentionned in [GitLab issue #37](https://gitlab.com/swisspost-evoting/e-voting/e-voting-documentation/-/issues/37)).
* Switched the underlying cryptographic library to the [Verificatum TypeScript Big Integer library](https://github.com/verificatum/verificatum-vts-ba), implemented by Douglas Wikström.

---

## Release 0.15

Release 0.15 includes the following improvements:

* Implemented the methods GenCiphertextSymmetric and GetMessageSymmetric
* Renamed the methods multiply and exponentiate to GetCiphertextProduct and GetCiphertextExponentiation

---

## Release 0.14

Release 0.14 includes the following improvement:

* Fixed a minor mistake in the IntegerToString implementation.
