/*
 * Copyright 2022 Post CH Ltd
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
import {benchmarkSuite} from "jest-bench";
import {FixModPowTable, VerificatumBigInteger} from "../src/verificatum_big_integer";
import {SecureRandomGenerator} from "../src/generator/secure_random_generator";

let b: VerificatumBigInteger, e: VerificatumBigInteger, p: VerificatumBigInteger;
let generator: SecureRandomGenerator;

let fixedTable: FixModPowTable;

benchmarkSuite("Verificatum - 3072 bits", {
    setupSuite() {
        p = new VerificatumBigInteger(
            "B7E151628AED2A6ABF7158809CF4F3C762E7160F38B4DA56A784D9045190CFEF" +
            "324E7738926CFBE5F4BF8D8D8C31D763DA06C80ABB1185EB4F7C7B5757F59584" +
            "90CFD47D7C19BB42158D9554F7B46BCED55C4D79FD5F24D6613C31C3839A2DDF" +
            "8A9A276BCFBFA1C877C56284DAB79CD4C2B3293D20E9E5EAF02AC60ACC93ED87" +
            "4422A52ECB238FEEE5AB6ADD835FD1A0753D0A8F78E537D2B95BB79D8DCAEC64" +
            "2C1E9F23B829B5C2780BF38737DF8BB300D01334A0D0BD8645CBFA73A6160FFE" +
            "393C48CBBBCA060F0FF8EC6D31BEB5CCEED7F2F0BB088017163BC60DF45A0ECB" +
            "1BCD289B06CBBFEA21AD08E1847F3F7378D56CED94640D6EF0D3D37BE67008E1" +
            "86D1BF275B9B241DEB64749A47DFDFB96632C3EB061B6472BBF84C26144E49C2" +
            "D04C324EF10DE513D3F5114B8B5D374D93CB8879C7D52FFD72BA0AAE7277DA7B" +
            "A1B4AF1488D8E836AF14865E6C37AB6876FE690B571121382AF341AFE94F77BC" +
            "F06C83B8FF5675F0979074AD9A787BC5B9BD4B0C5937D3EDE4C3A79396419CD7");
        generator = new SecureRandomGenerator();
        e = new VerificatumBigInteger(p.bitLength() - 1, generator);
        b = new VerificatumBigInteger(p.bitLength() - 1, generator);
        fixedTable = VerificatumBigInteger.fixedTable(b, p, 100);
    },

    ["ModPow"]: () => {
        b.modPow(e, p);
    },

    ["FixedModPow"]: () => {
        fixedTable.modPow(e);
    },

    ["equals"]: () => {
        b.equals(e);
    },

    ["add"]: () => {
        b.add(e);
    },

    ["modAdd"]: () => {
        b.modAdd(e, p);
    },

    ["modInv"]: () => {
        b.modInverse(p);
    },

    ["modMul"]: () => {
        b.modMul(e, p);
    },

    ["baillie"]: () => {
        p.enhancedBailliePsw();
    },

    ["product of ModPow"]: () => {
        let length = 10;
        let result = VerificatumBigInteger.ONE;

        for (let i = 0; i < length; i++) {
            let base = new VerificatumBigInteger(p.bitLength() - 1, generator);
            let exponent = new VerificatumBigInteger(p.bitLength() - 1, generator);

            result = result.modMul(base.modPow(exponent, p), p);
        }
    },

    ["ModPowProd"]: () => {
        let length = 10;
        let bases: VerificatumBigInteger[] = Array(10)
        let exponents: VerificatumBigInteger[] = Array(10)

        for (let i = 0; i < length; i++) {
            bases[i] = new VerificatumBigInteger(p.bitLength() - 1, generator);
            exponents[i] = new VerificatumBigInteger(p.bitLength() - 1, generator);
        }

        VerificatumBigInteger.modPowProd(bases, exponents, p);
    },

});

// noinspection DuplicatedCode
benchmarkSuite("Verificatum - 2048 bits", {
    setupSuite() {
        p = new VerificatumBigInteger(
            "B7E151628AED2A6ABF7158809CF4F3C762E7160F38B4DA56A784D9045190CFEF" +
            "324E7738926CFBE5F4BF8D8D8C31D763DA06C80ABB1185EB4F7C7B5757F59584" +
            "90CFD47D7C19BB42158D9554F7B46BCED55C4D79FD5F24D6613C31C3839A2DDF" +
            "8A9A276BCFBFA1C877C56284DAB79CD4C2B3293D20E9E5EAF02AC60ACC93ED87" +
            "4422A52ECB238FEEE5AB6ADD835FD1A0753D0A8F78E537D2B95BB79D8DCAEC64" +
            "2C1E9F23B829B5C2780BF38737DF8BB300D01334A0D0BD8645CBFA73A6160FFE" +
            "393C48CBBBCA060F0FF8EC6D31BEB5CCEED7F2F0BB088017163BC60DF45A0ECB" +
            "1BCD289B06CBBFEA21AD08E1847F3F7378D56CED94640D6EF0D3D37BE69D0063");
        generator = new SecureRandomGenerator();
        e = new VerificatumBigInteger(p.bitLength() - 1, generator);
        b = new VerificatumBigInteger(p.bitLength() - 1, generator);
        fixedTable = VerificatumBigInteger.fixedTable(b, p, 100);
    },

    ["ModPow"]: () => {
        b.modPow(e, p);
    },

    ["FixedModPow"]: () => {
        fixedTable.modPow(e);
    },

    ["add"]: () => {
        b.add(e);
    },

    ["modAdd"]: () => {
        b.modAdd(e, p);
    },

    ["equals"]: () => {
        b.equals(e);
    },

    ["modInv"]: () => {
        b.modInverse(p);
    },

    ["modMul"]: () => {
        b.modMul(e, p);
    },

    ["baillie"]: () => {
        p.enhancedBailliePsw();
    },


    ["product of ModPow"]: () => {
        let length = 10;
        let result = VerificatumBigInteger.ONE;

        for (let i = 0; i < length; i++) {
            let base = new VerificatumBigInteger(p.bitLength() - 1, generator);
            let exponent = new VerificatumBigInteger(p.bitLength() - 1, generator);

            result = result.modMul(base.modPow(exponent, p), p)
        }
    },

    ["ModPowProd"]: () => {
        let length = 10;
        let bases: VerificatumBigInteger[] = Array(10)
        let exponents: VerificatumBigInteger[] = Array(10)

        for (let i = 0; i < length; i++) {
            bases[i] = new VerificatumBigInteger(p.bitLength() - 1, generator);
            exponents[i] = new VerificatumBigInteger(p.bitLength() - 1, generator);
        }

        VerificatumBigInteger.modPowProd(bases, exponents, p);
    },

});
