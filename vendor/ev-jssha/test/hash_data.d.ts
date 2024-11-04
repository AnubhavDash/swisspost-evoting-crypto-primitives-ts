/* This file was manually created so there may be more efficient ways of defining this */

export as namespace hashData;

interface testInput {
  value: string;
  rounds?: number;
}

interface testOutput {
  value: string;
  outputLen?: number;
}

interface test {
  name: string;
  input: testInput;
  outputs: testOutput[];
}

declare const hash_data: {
  "SHA3-256": test[];
  SHAKE256: test[];
};

export = hash_data;
