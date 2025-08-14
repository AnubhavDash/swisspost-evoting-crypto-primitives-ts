#!/usr/bin/env python3
import binascii
import hashlib


def main():
    hash_funcs = [
        ("SHA3-256", hashlib.sha3_256),
    ]

    for (sha_type, sha_func) in hash_funcs:
        digest = sha_func("abc".encode()).digest()

        # Only loop 4 times since an iteration was done above
        for _ in range(0, 4):
            digest = sha_func(digest).digest()
        print("{:>8} with  5 Rounds: {}".format(sha_type, binascii.hexlify(digest).decode()))

        # Loop another 5 times to get to 10
        for _ in range(0, 5):
            digest = sha_func(digest).digest()
        print("{:>8} with 10 Rounds: {}".format(sha_type, binascii.hexlify(digest).decode()))

    hash_funcs = [("SHAKE256", hashlib.shake_128)]

    for (sha_type, sha_func) in hash_funcs:
        digest = sha_func("abc".encode()).digest(31)

        # Only loop 4 times since an iteration was done above
        for _ in range(0, 4):
            digest = sha_func(digest).digest(31)
        print("{:>8} with  5 Rounds: {}".format(sha_type, binascii.hexlify(digest).decode()))

        # Loop another 5 times to get to 10
        for _ in range(0, 5):
            digest = sha_func(digest).digest(31)
        print("{:>8} with 10 Rounds: {}".format(sha_type, binascii.hexlify(digest).decode()))


if "__main__" == __name__:
    main()
