import {
  Int_64,
  rotl_64,
  xor_64_2,
  xor_64_5,
} from "../../src/primitives_64";

describe("Test Int_64", () => {
  const int64 = new Int_64(0xdeadbeef, 0xfacefeed);

  it("Stored Values", () => {
    expect(int64).toEqual({ highOrder: 0xdeadbeef, lowOrder: 0xfacefeed });
  });
});

describe("Test rotl_64", () => {
  const int64 = new Int_64(0x11223344, 0x55667788);

  it("Rotate by 0", () => {
    expect(rotl_64(int64, 0)).toEqual(int64);
  });

  it("Rotate by 16", () => {
    expect(rotl_64(int64, 16)).toEqual({ highOrder: 0x33445566, lowOrder: 0x77881122 });
  });

  it("Rotate by 48", () => {
    expect(rotl_64(int64, 48)).toEqual({ highOrder: 0x77881122, lowOrder: 0x33445566 });
  });
});

describe("Test xor_64_2", () => {
  it("With Valid Inputs", () => {
    expect(
      xor_64_2(new Int_64(0x00000000, 0x55555555), new Int_64(0x11111111, 0xaaaaaaaa))).toEqual(
      new Int_64(0x11111111, 0xffffffff | 0)
    );
  });
});

describe("Test xor_64_5", () => {
  it("With Valid Inputs", () => {
    expect(
      xor_64_5(
        new Int_64(0x00000000, 0x55555555),
        new Int_64(0x11111111, 0xaaaaaaaa),
        new Int_64(0x88888888, 0x11111111),
        new Int_64(0x33333333, 0x88888888),
        new Int_64(0x44444444, 0x22222222)
      )).toEqual(
      new Int_64(0xeeeeeeee | 0, 0x44444444)
    );
  });
});
