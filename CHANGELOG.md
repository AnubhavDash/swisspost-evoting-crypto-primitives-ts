# Changelog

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
