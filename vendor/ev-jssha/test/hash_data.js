/* globals module, define, self */
(function (global, factory) {
  typeof exports === "object" && typeof module !== "undefined"
    ? (module.exports = factory())
    : typeof define === "function" && define.amd
    ? define(factory)
    : ((global = global || self), (global.hashData = factory()));
})(this, function () {
  "use strict";

  const fromHexString = (hexString) =>
      Uint8Array.from(hexString.match(/.{1,2}/g).map((byte) => parseInt(byte, 16)));

  const fromString = (stringInput) => Uint8Array.from(stringInput.split("").map(x => x.charCodeAt(0)))

  /* This is used often so make a global copy that everything can reference */
  const millionaAscii = fromString("a".repeat(1000000));


  const hash_data = {
    "SHA3-256": [
      {
        name: "Short",
        input: { value: fromString("abc") },
        outputs: [{ value: fromHexString("3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532") }],
      },
      {
        name: "Medium",
        input: { value: fromString("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq") },
        outputs: [{ value: fromHexString("41c0dba2a9d6240849100376a8235e2c82e1b9998a999e21db32dd97496d3376") }],
      },
      {
        name: "Long",
        input: { value: millionaAscii },
        outputs: [{ value: fromHexString("5c8875ae474a3634ba4fd55ec85bffd661f32aca75c6d699d0cdcb6c115891c1") }],
      },
      {
        name: "Short with 5 Rounds",
        input: { value: fromString("abc"), rounds: 5 },
        outputs: [
          { rounds: 5, value: fromHexString("fd5ad48a1abf3fd8211ecd2a6a0b0503e745d953def260541fa5db7dc1b3b84f") },
        ],
      },
      {
        name: "Short with 10 Rounds",
        input: { value: fromString("abc"), rounds: 10 },
        outputs: [
          { rounds: 10, value: fromHexString("5b814fc96d03918994939bccb796945d9683fa90a22f99350d6a964de78a7980") },
        ],
      },
    ],
    SHAKE256: [
      {
        name: "Short",
        input: { value: fromString("abc") },
        outputs: [
          { value: fromHexString("483366601360a8771c6863080cc4114d8db44530f8f1e1ee4f94ea37e78b57"), outputLen: 248 },
          {
            value:
              fromHexString("483366601360a8771c6863080cc4114d8db44530f8f1e1ee4f94ea37e78b5739d5a15bef186a5386c75744c0527e1faa9f8726e462a12a4feb06bd8801e751"),
            outputLen: 504,
          },
          {
            value:
              fromHexString("483366601360a8771c6863080cc4114d8db44530f8f1e1ee4f94ea37e78b5739d5a15bef186a5386c75744c0527e1faa9f8726e462a12a4feb06bd8801e751e41385141204f329979fd3047a13c5657724ada64d2470157b3cdc288620944d78dbcddbd912993f0913f164fb2ce95131a2d09a3e6d51cbfc622720d7a75c6334e8a2d7ec71a7cc29cf0ea610eeff1a588290a53000faa79932becec0bd3cd0b33a7e5d397fed1ada9442b99903f4dcfd8559ed3950faf40fe6f3b5d710ed3b677513771af6bfe11934817e8762d9896ba579d88d84ba7aa3cdc7055f6796f195bd9ae788f2f5bb96100d6bbaff7fbc6eea24d4449a2477d172a5507dcc931412"),
            outputLen: 2048,
          },
        ],
      },
      {
        name: "Medium",
        input: {
          value:
            fromString("abcdefghbcdefghicdefghijdefghijkefghijklfghijklmghijklmnhijklmnoijklmnopjklmnopqklmnopqrlmnopqrsmnopqrstnopqrstu")
        },
        outputs: [
          { value: fromHexString("98be04516c04cc73593fef3ed0352ea9f6443942d6950e29a372a681c3deaf"), outputLen: 248 },
          {
            value:
              fromHexString("98be04516c04cc73593fef3ed0352ea9f6443942d6950e29a372a681c3deaf4535423709b02843948684e029010badcc0acd8303fc85fdad3eabf4f78cae16"),
            outputLen: 504,
          },
          {
            value:
              fromHexString("98be04516c04cc73593fef3ed0352ea9f6443942d6950e29a372a681c3deaf4535423709b02843948684e029010badcc0acd8303fc85fdad3eabf4f78cae165635f57afd28810fc22abf63df55c5ead450fdfb64209010e982102aa0b5f0a4b4753b53eb4b5319c06986f5aac5cc247256d06b05a273d7ef8d31864777d488d541451ed82a38926582deb65d40ddb959b79dbe933635f9f3e2ae57f7c6aefc4d5bd7f230070fc2e9e2357d4eb39cee4bd064c4a33f35d5f652774fe941300cce4e800b127d54ba3548986db411d08dee19a295c1e9219e8c76a292bae5cfecf54785b37044bac9deef0f129c666b99719164d5f62ccef52b2ae53e4e8e971646"),
            outputLen: 2048,
          },
        ],
      },
      {
        name: "Long",
        input: { value: millionaAscii },
        outputs: [
          { value: fromHexString("3578a7a4ca9137569cdf76ed617d31bb994fca9c1bbf8b184013de8234dfd1"), outputLen: 248 },
          {
            value:
              fromHexString("3578a7a4ca9137569cdf76ed617d31bb994fca9c1bbf8b184013de8234dfd13a3fd124d4df76c0a539ee7dd2f6e1ec346124c815d9410e145eb561bcd97b18"),
            outputLen: 504,
          },
          {
            value:
              fromHexString("3578a7a4ca9137569cdf76ed617d31bb994fca9c1bbf8b184013de8234dfd13a3fd124d4df76c0a539ee7dd2f6e1ec346124c815d9410e145eb561bcd97b18ab6ce8d5553e0eab3d1f7dfb8f9deefe16847e2192f6f61fb82fb90dde60b19063c56a4c55cdd7b672b75bf515adbfe204903c8c0036de54a2999a920de90f66d7ff6ec8e4c93d24ae346fdcb3a5a5bd5739ec15a6eddb5ce5b02da53039fac63e19555faa2eddc693b1f0c2a6fcbe7c0a0a091d0ee700d7322e4b0ff09590de166422f9ead5da4c993d605fe4d9c634843aa178b17672c6568c8a2e62abebea2c21c302bd366ad698959e1f6e434af155568b2734d8379fcd3ffe6489baffa6d7"),
            outputLen: 2048,
          },
        ],
      },
      {
        name: "Short with 5 Rounds",
        input: { value: fromString("abc"), rounds: 5 },
        outputs: [
          {
            rounds: 5,
            value: fromHexString("70368c73548e76dd6405ea6c1b4358eb0aeb4c0efe73526c7c6e1d9a9e4e0a"),
            outputLen: 248,
          },
        ],
      },
      {
        name: "Short with 10 Rounds",
        input: { value: fromString("abc"), rounds: 10 },
        outputs: [
          {
            rounds: 10,
            value: fromHexString("d706c35b6642f39a27635c61c85ab13e76827de8fde4557e25bfc96b445f10"),
            outputLen: 248,
          },
        ],
      },
    ]
  };

  return hash_data;
});
