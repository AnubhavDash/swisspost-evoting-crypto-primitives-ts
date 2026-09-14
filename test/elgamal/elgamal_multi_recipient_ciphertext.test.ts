/*
 * Copyright 2026 Swiss Post Ltd
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {GqGroup} from "../../src/math/gq_group";
import {ZqGroup} from "../../src/math/zq_group";
import {GqElement} from "../../src/math/gq_element";
import {ZqElement} from "../../src/math/zq_element";
import {Base64Service} from "../../src/math/base64_service";
import {ImmutableArray} from "../../src/immutable_array";
import {byteArrayToInteger} from "../../src/conversions";
import {ElGamalGenerator} from "../tools/generators/elgamal_generator";
import {GqGroupGenerator} from "../tools/gq_group_generator";
import {ZqGroupGenerator} from "../tools/generators/zq_group_generator";
import {NullPointerError} from "../../src/error/null_pointer_error";
import {ImmutableBigInteger} from "../../src/immutable_big_integer";
import {ImmutableUint8Array} from "../../src/immutable_uint8Array";
import {IllegalArgumentError} from "../../src/error/illegal_argument_error";
import {ElGamalMultiRecipientMessage} from "../../src/elgamal/elgamal_multi_recipient_message";
import {ElGamalMultiRecipientPublicKey} from "../../src/elgamal/elgamal_multi_recipient_public_key";
import {ElGamalMultiRecipientCiphertext} from "../../src/elgamal/elgamal_multi_recipient_ciphertext";

import realValuesJson from './get-ciphertext.json';

describe("ElGamalMultiRecipientCiphertext", () => {
    const p = ImmutableBigInteger.fromNumber(23);
    const q = ImmutableBigInteger.fromNumber(11);
    const g = ImmutableBigInteger.fromNumber(2);
    const gqGroup = new GqGroup(p, q, g);
    const zqGroup = ZqGroup.sameOrderAs(gqGroup);
    const gqGroupGenerator = new GqGroupGenerator(gqGroup);
    const zqGroupGenerator = new ZqGroupGenerator(zqGroup);
    const elGamalGenerator = new ElGamalGenerator(gqGroup);

    const otherP = ImmutableBigInteger.fromNumber(47);
    const otherQ = ImmutableBigInteger.fromNumber(23);
    const otherG = ImmutableBigInteger.fromNumber(2);
    const otherGroup = new GqGroup(otherP, otherQ, otherG);
    const otherGqGroupGenerator = new GqGroupGenerator(otherGroup);

    describe("create", () => {
        let gamma: GqElement;
        let phis: GqElement[];

        beforeEach(() => {
            gamma = gqGroupGenerator.genMember();
            phis = [gqGroupGenerator.genMember(), gqGroupGenerator.genMember()];
        });

        test("null parameters throw NullPointerError", () => {
            expect(() => ElGamalMultiRecipientCiphertext.create(null, phis)).toThrow(NullPointerError);
            expect(() => ElGamalMultiRecipientCiphertext.create(gamma, null)).toThrow(NullPointerError);
        });

        test("phis containing null throws IllegalArgumentError", () => {
            const invalidPhis = [GqElement.fromValue(ImmutableBigInteger.ONE, gqGroup), null];
            expect(() => ElGamalMultiRecipientCiphertext.create(gamma, invalidPhis)).toThrow(
                new IllegalArgumentError("Elements must not contain nulls")
            );
        });

        test("empty phis throws IllegalArgumentError", () => {
            expect(() => ElGamalMultiRecipientCiphertext.create(gamma, [])).toThrow(
                new IllegalArgumentError("An ElGamalMultiRecipientCiphertext phis must be non empty.")
            );
        });

        test("phis from different groups throws IllegalArgumentError", () => {
            const differentGroupPhis = [gqGroupGenerator.genMember(), otherGqGroupGenerator.genMember()];
            expect(() => ElGamalMultiRecipientCiphertext.create(gamma, differentGroupPhis)).toThrow(
                new IllegalArgumentError("All elements must belong to the same group.")
            );
		});

        test("gamma from different group throws IllegalArgumentError", () => {
            const otherGroupGamma = otherGqGroupGenerator.genMember();

            expect(() => ElGamalMultiRecipientCiphertext.create(otherGroupGamma, phis)).toThrow(
                new IllegalArgumentError("Gamma and phis must belong to the same GqGroup.")
            );
        });

        test("gamma equal to group generator is accepted", () => {
            const generator = gqGroup.generator;
            const ciphertext = ElGamalMultiRecipientCiphertext.create(generator, phis);

            expect(generator.equals(ciphertext.gamma)).toBe(true);
            expect(phis.every((phi, index) => phi.equals(ciphertext.get(index)))).toBe(true);
        });

        test("get with non-integer index throws IllegalArgumentError", () => {
            const ciphertext = ElGamalMultiRecipientCiphertext.create(gamma, phis);

            expect(() => ciphertext.get(3.5)).toThrow(new IllegalArgumentError("The index must be an integer. [index: 3.5]"));
        });

        test("get with null index throws NullPointerError", () => {
            const ciphertext = ElGamalMultiRecipientCiphertext.create(gamma, phis);

            expect(() => ciphertext.get(null)).toThrow(NullPointerError);
        });

        test("gamma equal to identity is accepted", () => {
            const identity = gqGroup.identity;
            const ciphertext = ElGamalMultiRecipientCiphertext.create(identity, phis);

            expect(identity.equals(ciphertext.gamma)).toBe(true);
            expect(phis.every((phi, index) => phi.equals(ciphertext.get(index)))).toBe(true);
        });

        test("equal objects have equal result from equals", () => {
            const a = ElGamalMultiRecipientCiphertext.create(gamma, phis);
            const b = ElGamalMultiRecipientCiphertext.create(gamma, phis);

            expect(a.equals(b)).toBe(true);
        });

        test("different gamma produces unequal ciphertext", () => {
            let differentGamma: GqElement;
            do {
                differentGamma = gqGroupGenerator.genMember();
            } while (differentGamma.equals(gamma));

            const original = ElGamalMultiRecipientCiphertext.create(gamma, phis);
            const different = ElGamalMultiRecipientCiphertext.create(differentGamma, phis);

            expect(original.equals(different)).toBe(false);
        });

        test("different phis produces unequal ciphertext", () => {
            let differentPhis: GqElement[];
            do {
                differentPhis = [gqGroupGenerator.genMember(), gqGroupGenerator.genMember()];
            } while (differentPhis[0].equals(phis[0]) && differentPhis[1].equals(phis[1]));

            const original = ElGamalMultiRecipientCiphertext.create(gamma, phis);
            const different = ElGamalMultiRecipientCiphertext.create(gamma, differentPhis);

            expect(original.equals(different)).toBe(false);
        });

        test("ciphertext with fewer phis is not equal to one with a longer matching prefix", () => {
            const shorter = ElGamalMultiRecipientCiphertext.create(gamma, phis);
            const longer = ElGamalMultiRecipientCiphertext.create(gamma, [...phis, gqGroupGenerator.genMember()]);

            expect(shorter.equals(longer)).toBe(false);
        });

        test("ciphertext with more phis is not equal to one with a shorter matching prefix", () => {
            const shorter = ElGamalMultiRecipientCiphertext.create(gamma, phis);
            const longer = ElGamalMultiRecipientCiphertext.create(gamma, [...phis, gqGroupGenerator.genMember()]);

            expect(longer.equals(shorter)).toBe(false);
        });

        test("valid parameters preserve gamma and phis", () => {
            const ciphertext = ElGamalMultiRecipientCiphertext.create(gamma, phis);

            expect(gamma.equals(ciphertext.gamma)).toBe(true);
            expect(gqGroup.equals(ciphertext.group)).toBe(true);
            expect(phis.length === ciphertext.size).toBe(true);
            expect(phis.every((phi, index) => phi.equals(ciphertext.get(index)))).toBe(true);
        });
    });

    describe("getCiphertext", () => {
        const NUM_RECIPIENTS = 10;
        const PUBLIC_KEY_SIZE = 10;

        let validMessage: ElGamalMultiRecipientMessage;
        let validExponent: ZqElement;
        let validPublicKey: ElGamalMultiRecipientPublicKey;

        beforeEach(() => {
            validMessage = elGamalGenerator.genRandomMessage(NUM_RECIPIENTS);
            validExponent = zqGroupGenerator.genRandomZqElementMember();
            validPublicKey = elGamalGenerator.genRandomPublicKey(PUBLIC_KEY_SIZE);
        });

        test("null parameters throw NullPointerError", () => {
            expect(() => ElGamalMultiRecipientCiphertext.getCiphertext(null, validExponent, validPublicKey)).toThrow(NullPointerError);
            expect(() => ElGamalMultiRecipientCiphertext.getCiphertext(validMessage, null, validPublicKey)).toThrow(NullPointerError);
            expect(() => ElGamalMultiRecipientCiphertext.getCiphertext(validMessage, validExponent, null)).toThrow(NullPointerError);
        });

        test("exponent from different group throws IllegalArgumentError", () => {
            const otherZqGroup = ZqGroup.sameOrderAs(otherGroup);
            const otherZqGroupGenerator = new ZqGroupGenerator(otherZqGroup);
            const otherGroupExponent = otherZqGroupGenerator.genRandomZqElementMember();

            expect(() => ElGamalMultiRecipientCiphertext.getCiphertext(validMessage, otherGroupExponent, validPublicKey)).toThrow(
                new IllegalArgumentError("Exponent and message groups must be of the same order.")
            );
        });

        test("public key from different group throws IllegalArgumentError", () => {
            const otherElGamalGenerator = new ElGamalGenerator(otherGroup);
            const otherGroupPublicKey = otherElGamalGenerator.genRandomPublicKey(PUBLIC_KEY_SIZE);

            expect(() => ElGamalMultiRecipientCiphertext.getCiphertext(validMessage, validExponent, otherGroupPublicKey)).toThrow(
                new IllegalArgumentError("Message and public key must belong to the same group.")
            );
        });

        test("public key shorter than message throws IllegalArgumentError", () => {
            const tooShortPublicKey = elGamalGenerator.genRandomPublicKey(NUM_RECIPIENTS - 1);

            expect(() => ElGamalMultiRecipientCiphertext.getCiphertext(validMessage, validExponent, tooShortPublicKey)).toThrow(
                new IllegalArgumentError("There cannot be more message elements than public key elements.")
            );
        });

        test("fewer messages than keys uses only the first key elements", () => {
            const nMessages = NUM_RECIPIENTS / 2;
            const oneExponent = ZqElement.create(ImmutableBigInteger.ONE, zqGroup);
            const smallIdentityMessage = new ElGamalMultiRecipientMessage(
                Array.from({length: nMessages}, () => gqGroup.identity)
            );
            const ciphertext = ElGamalMultiRecipientCiphertext.getCiphertext(smallIdentityMessage, oneExponent, validPublicKey);

            const expectedPhis = validPublicKey.stream().slice(0, nMessages);
            const actualPhis = ciphertext.stream().slice(1);
            expect(actualPhis.length).toBe(expectedPhis.length);
            expect(expectedPhis.every((el, index) => el.equals(actualPhis[index]))).toBe(true);
        });

        test("exponent 0 gives gamma = identity and phis = message", () => {
            const zeroExponent = ZqElement.create(ImmutableBigInteger.ZERO, zqGroup);
            const ciphertext = ElGamalMultiRecipientCiphertext.getCiphertext(validMessage, zeroExponent, validPublicKey);

            expect(gqGroup.identity.equals(ciphertext.gamma)).toBe(true);
            const phisElements = ciphertext.stream().slice(1);
            expect(phisElements.length).toBe(validMessage.size);
            expect(validMessage.stream().every((el, index) => el.equals(phisElements[index]))).toBe(true);
        });

        test("exponent 1 and identity message produces gamma = generator and phis = public key", () => {
            const oneExponent = ZqElement.create(ImmutableBigInteger.ONE, zqGroup);
            const identityMessage = new ElGamalMultiRecipientMessage(
                Array.from({length: NUM_RECIPIENTS}, () => gqGroup.identity)
            );
            const ciphertext = ElGamalMultiRecipientCiphertext.getCiphertext(identityMessage, oneExponent, validPublicKey);

            expect(gqGroup.generator.equals(ciphertext.gamma)).toBe(true);
            expect(ciphertext.size).toBe(validPublicKey.size);
            expect(validPublicKey.stream().every((keyElement, index) => keyElement.equals(ciphertext.get(index)))).toBe(true);
        });

        test("identity public key keeps phis equal to plaintext", () => {
            const n = 2;
            const r = ZqElement.create(ImmutableBigInteger.fromNumber(2), zqGroup);
            const pk = gqGroup.identity;
            const publicKey = new ElGamalMultiRecipientPublicKey([pk, pk]);
            const message = elGamalGenerator.genRandomMessage(n);

            const ciphertext = ElGamalMultiRecipientCiphertext.getCiphertext(message, r, publicKey);

            expect(gqGroup.generator.exponentiate(r).equals(ciphertext.gamma)).toBe(true);
            expect(message.get(0).equals(ciphertext.get(0))).toBe(true);
            expect(message.get(1).equals(ciphertext.get(1))).toBe(true);
        });

        test("generator public key produces phis equal gamma times plaintext", () => {
            const n = 2;
            const pkElement = gqGroup.generator;
            const publicKey = new ElGamalMultiRecipientPublicKey([pkElement, pkElement]);
            const r = ZqElement.create(ImmutableBigInteger.fromNumber(2), zqGroup);
            const message = elGamalGenerator.genRandomMessage(n);

            const ciphertext = ElGamalMultiRecipientCiphertext.getCiphertext(message, r, publicKey);

            expect(gqGroup.generator.exponentiate(r).equals(ciphertext.gamma)).toBe(true);
            expect(ciphertext.gamma.multiply(message.get(0)).equals(ciphertext.get(0))).toBe(true);
            expect(ciphertext.gamma.multiply(message.get(1)).equals(ciphertext.get(1))).toBe(true);
        });

        test("inverse-generator public key matches direct encryption formula", () => {
            const n = 2;
            const sk = ZqElement.create(gqGroup.q.subtract(ImmutableBigInteger.ONE), zqGroup);
            const pkElement = gqGroup.generator.exponentiate(sk);
            const publicKey = new ElGamalMultiRecipientPublicKey([pkElement, pkElement]);
            const r = ZqElement.create(ImmutableBigInteger.fromNumber(2), zqGroup);
            const message = elGamalGenerator.genRandomMessage(n);

            const ciphertext = ElGamalMultiRecipientCiphertext.getCiphertext(message, r, publicKey);

            expect(gqGroup.generator.exponentiate(r).equals(ciphertext.gamma)).toBe(true);
            expect(pkElement.exponentiate(r).multiply(message.get(0)).equals(ciphertext.get(0))).toBe(true);
            expect(pkElement.exponentiate(r).multiply(message.get(1)).equals(ciphertext.get(1))).toBe(true);
        });

        test.each([
            // Gq(11,5,3): msg=(4,5), r=2, pk=(5,9) → (gamma=9, phis=[1,9])
            // gamma = 3^2 mod 11 = 9
            // phi_0 = 5^2 * 4 mod 11 = 25*4 mod 11 = 100 mod 11 = 1
            // phi_1 = 9^2 * 5 mod 11 = 81*5 mod 11 = 405 mod 11 = 9
            {
                p: 11,
                q: 5,
                g: 3,
                msg: [4, 5],
                r: 2,
                pk: [5, 9],
                expected: [9, 1, 9],
                description: "Gq(11,5,3): msg=(4,5), r=2, pk=(5,9)"
            },
            // Gq(23,11,2): msg=(4,8), r=3, pk=(8,3) → (gamma=8, phis=[1,9])
            // gamma = 2^3 mod 23 = 8
            // phi_0 = 8^3 * 4 mod 23 = 6*4 mod 23 = 1
            // phi_1 = 3^3 * 8 mod 23 = 4*8 mod 23 = 9
            {
                p: 23,
                q: 11,
                g: 2,
                msg: [4, 8],
                r: 3,
                pk: [8, 3],
                expected: [8, 1, 9],
                description: "Gq(23,11,2): msg=(4,8), r=3, pk=(8,3)"
            },
        ])("golden vector: $description", ({
                                               p,
                                               q,
                                               g,
                                               msg,
                                               r,
                                               pk,
                                               expected
                                           }) => {
            const group = new GqGroup(ImmutableBigInteger.fromNumber(p), ImmutableBigInteger.fromNumber(q), ImmutableBigInteger.fromNumber(g));
            const message = new ElGamalMultiRecipientMessage(
                msg.map(m => GqElement.fromValue(ImmutableBigInteger.fromNumber(m), group))
            );
            const exponent = ZqElement.create(ImmutableBigInteger.fromNumber(r), ZqGroup.sameOrderAs(group));
            const publicKey = new ElGamalMultiRecipientPublicKey(
                pk.map(k => GqElement.fromValue(ImmutableBigInteger.fromNumber(k), group))
            );
            const expectedCiphertext = ElGamalMultiRecipientCiphertext.create(
                GqElement.fromValue(ImmutableBigInteger.fromNumber(expected[0]), group),
                expected.slice(1).map(v => GqElement.fromValue(ImmutableBigInteger.fromNumber(v), group))
            );

            expect(expectedCiphertext.equals(ElGamalMultiRecipientCiphertext.getCiphertext(message, exponent, publicKey))).toBe(true);
        });

        describe("golden vectors from JSON", () => {
            const base64Service = new Base64Service();

            interface JsonFileArgument {
                messageList: GqElement[];
                exponent: ZqElement;
                publicKeyList: GqElement[];
                gammaRes: GqElement;
                phisRes: GqElement[];
                description: string;
            }

            function jsonFileArgumentProvider(): JsonFileArgument[] {
                const parametersList: any[] = JSON.parse(JSON.stringify(realValuesJson));
                const args: JsonFileArgument[] = [];

                parametersList.forEach(testParameters => {
                    const pVal = readValue(testParameters.context.p);
                    const qVal = readValue(testParameters.context.q);
                    const gVal = readValue(testParameters.context.g);
                    const group = new GqGroup(pVal, qVal, gVal);
                    const zGroup = new ZqGroup(qVal);

                    const messageList = readValues(ImmutableArray.from(testParameters.input.bold_m)).map(m => GqElement.fromValue(m, group)).elements();
                    const r = readValue(testParameters.input.r);
                    const exponent = ZqElement.create(r, zGroup);
                    const publicKeyList = readValues(ImmutableArray.from(testParameters.input.bold_pk)).map(pk => GqElement.fromValue(pk, group)).elements();
                    const gammaRes = GqElement.fromValue(readValue(testParameters.output.gamma), group);
                    const phisRes = readValues(ImmutableArray.from(testParameters.output.phis)).map(phi => GqElement.fromValue(phi, group)).elements();

                    args.push({
                        messageList,
                        exponent,
                        publicKeyList,
                        gammaRes,
                        phisRes,
                        description: testParameters.description
                    });
                });

                return args;
            }

            test.each(jsonFileArgumentProvider())("$description", ({
                                                                       messageList,
                                                                       exponent,
                                                                       publicKeyList,
                                                                       gammaRes,
                                                                       phisRes
                                                                   }) => {
                const message = new ElGamalMultiRecipientMessage(messageList);
                const publicKey = new ElGamalMultiRecipientPublicKey(publicKeyList);
                const expectedCiphertext = ElGamalMultiRecipientCiphertext.create(gammaRes, phisRes);

                expect(expectedCiphertext.equals(ElGamalMultiRecipientCiphertext.getCiphertext(message, exponent, publicKey))).toBe(true);
            });

            function readValues(input: ImmutableArray<string>): ImmutableArray<ImmutableBigInteger> {
                const values: ImmutableBigInteger[] = [];
                input.forEach(value => values.push(readValue(value)));
                return ImmutableArray.from(values);
            }

            function readValue(value: string): ImmutableBigInteger {
                const decodedValue = base64Service.base64Decode(value);
                return byteArrayToInteger(ImmutableUint8Array.from(decodedValue));
            }
        });

        test("valid parameters match direct encryption formula", () => {
            const ciphertext = ElGamalMultiRecipientCiphertext.getCiphertext(validMessage, validExponent, validPublicKey);

            expect(gqGroup.generator.exponentiate(validExponent).equals(ciphertext.gamma)).toBe(true);

            expect(ciphertext.size).toBe(validMessage.size);
            for (let i = 0; i < validMessage.size; i++) {
                const expectedPhi = validPublicKey.get(i).exponentiate(validExponent).multiply(validMessage.get(i));
                expect(expectedPhi.equals(ciphertext.get(i))).toBe(true);
            }
        });
    });

    describe("getCiphertextExponentiation", () => {
        test("null parameter throws NullPointerError", () => {
            const c = elGamalGenerator.genRandomCiphertext(2);

            expect(() => c.getCiphertextExponentiation(null)).toThrow(NullPointerError);
        });

        test("exponent from different group throws IllegalArgumentError", () => {
            const c = elGamalGenerator.genRandomCiphertext(5);
            const differentGroup = new ZqGroup(gqGroup.q.add(ImmutableBigInteger.ONE));
            const exponentDifferentGroup = ZqElement.create(1, differentGroup);

            expect(() => c.getCiphertextExponentiation(exponentDifferentGroup)).toThrow(IllegalArgumentError);
        });

        test("exponent 0 returns neutral ciphertext", () => {
            const n = 3;
            const c = elGamalGenerator.genRandomCiphertext(n);
            const zero = ZqElement.create(ImmutableBigInteger.ZERO, zqGroup);

            const result = c.getCiphertextExponentiation(zero);

            expect(gqGroup.identity.equals(result.gamma)).toBe(true);
            for (let i = 0; i < n; i++) {
                expect(gqGroup.identity.equals(result.get(i))).toBe(true);
            }
        });

        test("exponent 1 returns same ciphertext", () => {
            const n = 3;
            const c = elGamalGenerator.genRandomCiphertext(n);
            const one = ZqElement.create(ImmutableBigInteger.ONE, zqGroup);

            expect(c.equals(c.getCiphertextExponentiation(one))).toBe(true);
        });

        test("direct formula: gamma' = gamma^e, phi_i' = phi_i^e", () => {
            const n = 3;
            const c = elGamalGenerator.genRandomCiphertext(n);
            const e = zqGroupGenerator.genRandomZqElementMember();

            const result = c.getCiphertextExponentiation(e);

            expect(c.gamma.exponentiate(e).equals(result.gamma)).toBe(true);
            for (let i = 0; i < n; i++) {
                expect(c.get(i).exponentiate(e).equals(result.get(i))).toBe(true);
            }
        });

        test("c^(a+b) == c^a * c^b (exponentiation distributes over exponent addition)", () => {
            const n = 3;
            const c = elGamalGenerator.genRandomCiphertext(n);
            const a = zqGroupGenerator.genRandomZqElementMember();
            const b = zqGroupGenerator.genRandomZqElementMember();

            const cExpAplusB = c.getCiphertextExponentiation(a.add(b));

            // Manually compute c^a * c^b component-wise
            const cExpA = c.getCiphertextExponentiation(a);
            const cExpB = c.getCiphertextExponentiation(b);
            const productGamma = cExpA.gamma.multiply(cExpB.gamma);
            const productPhis: GqElement[] = [];
            for (let i = 0; i < n; i++) {
                productPhis.push(cExpA.get(i).multiply(cExpB.get(i)));
            }
            const cExpATimesCExpB = ElGamalMultiRecipientCiphertext.create(productGamma, productPhis);

            expect(cExpAplusB.equals(cExpATimesCExpB)).toBe(true);
        });

        test("golden vector: (3,[4,9])^2 = (9,[5,4]) in Gq(11,5,3)", () => {
            const group = new GqGroup(ImmutableBigInteger.fromNumber(11), ImmutableBigInteger.fromNumber(5), ImmutableBigInteger.fromNumber(3));
            const zq = new ZqGroup(ImmutableBigInteger.fromNumber(5));
            const exp = ZqElement.create(ImmutableBigInteger.fromNumber(2), zq);
            const c = ElGamalMultiRecipientCiphertext.create(
                GqElement.fromValue(ImmutableBigInteger.fromNumber(3), group),
                [GqElement.fromValue(ImmutableBigInteger.fromNumber(4), group),
                    GqElement.fromValue(ImmutableBigInteger.fromNumber(9), group)]
            );
            const expected = ElGamalMultiRecipientCiphertext.create(
                GqElement.fromValue(ImmutableBigInteger.fromNumber(9), group),
                [GqElement.fromValue(ImmutableBigInteger.fromNumber(5), group),
                    GqElement.fromValue(ImmutableBigInteger.fromNumber(4), group)]
            );

            expect(c.getCiphertextExponentiation(exp).equals(expected)).toBe(true);
        });

        test("golden vector: (4,[5])^3 = (9,[4]) in Gq(11,5,3)", () => {
            const group = new GqGroup(ImmutableBigInteger.fromNumber(11), ImmutableBigInteger.fromNumber(5), ImmutableBigInteger.fromNumber(3));
            const zq = new ZqGroup(ImmutableBigInteger.fromNumber(5));
            const exp = ZqElement.create(ImmutableBigInteger.fromNumber(3), zq);
            const c = ElGamalMultiRecipientCiphertext.create(
                GqElement.fromValue(ImmutableBigInteger.fromNumber(4), group),
                [GqElement.fromValue(ImmutableBigInteger.fromNumber(5), group)]
            );
            const expected = ElGamalMultiRecipientCiphertext.create(
                GqElement.fromValue(ImmutableBigInteger.fromNumber(9), group),
                [GqElement.fromValue(ImmutableBigInteger.fromNumber(4), group)]
            );

            expect(c.getCiphertextExponentiation(exp).equals(expected)).toBe(true);
        });
    });
});
