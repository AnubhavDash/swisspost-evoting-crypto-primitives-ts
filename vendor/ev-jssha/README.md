# ev-jsSHA

This module has been copied from the great work made on [this repository](https://github.com/Caligatio/jsSHA).

We removed all the unused algorithms and adapted the code to build it on our environment.

# jsSHA

A pure TypeScript/JavaScript streaming implementation of SHA3-256 and SHAKE256.

[![npm](https://img.shields.io/npm/v/jssha)](https://www.npmjs.com/package/jssha)
![main workflow](https://github.com/Caligatio/jsSHA/actions/workflows/main.yml/badge.svg)
[![NPM](https://img.shields.io/npm/l/jssha)](https://opensource.org/licenses/BSD-3-Clause)

## Usage

More complete documentation can be found on the
[jsSHA Wiki](https://github.com/Caligatio/jsSHA/wiki) but below are common
use-cases.

### Installation

#### Browser

Include the desired JavaScript file (sha.js or sha3.js) in your header:

```html
<script type="text/javascript" src="/path/to/sha.js"></script>
```

#### Node.js

To use the module, first require it using:

```javascript
const jsSHA = require("jssha");
/* The limited variant file is also exported (sha3)
 * using conditional subpath exports in Node.js v13+ or using --experimental-modules
 * in v12 */
const jsSHA3 = require("jssha/sha3");
/* For Node.js versions that don't support subpath exports, you can do the
 * following instead: */
const jsSHA3 = require("jssha/dist/sha3");
/* Alternatively, you can load it as an ESM (Node.js v13+ or using
 * --experimental-modules in v12) */
import jsSHA from "jssha";
```

### Hashing

Instantiate a new `jsSHA` object with the desired hash variant, input format,
and options as parameters. The hash variant can be one of SHA3-256 or SHAKE256. 
The input format must be UINT8ARRAY. You can then stream in input using the `update` object function,
calling it multiple times if needed. Finally, simply call `getHash` with the
output type as a parameter (UINT8ARRAY).
Example to calculate the SHA3-256 of "This is a test":

```javascript
const shaObj = new jsSHA("SHA3-256", "TEXT", { encoding: "UTF8" });
/* .update() can be chained */
shaObj.update("This is").update(" a ");
shaObj.update("test");
const hash = shaObj.getHash();
```

The constructor takes a hashmap as a optional third argument with defaults
`{"encoding" : "UTF8", "numRounds" : 1}`. `numRounds` controls the number of
hashing iterations/rounds performed and `encoding` specifies the encoding used
to encode TEXT-type inputs. Valid `encoding` values are "UTF8", "UTF16BE", and
"UTF16LE".

`getHash` also takes a hashmap as an optional second argument with defaults
`{"outputUpper" : false, "b64Pad" : "="}`. `outputUpper` is only used for "HEX"
outputs and `b64Pad` only for "B64" outputs.

**_Important_**: SHAKE256 requires `outputLen` to be in the hashmap
where `outputLen` is the desired output length of the SHAKE algorithm in a
multiple of 8 bits.

## Files

- **dist/sha.js** - The minified ECMAScript 3 (ES3) compatible [Universal Module
  Definition (UMD)][umd] version of the library with support for all hash
  variants. Its accompanying source map can be found in dist/sha.js.map and its
  TypeScript declarations in dist/sha.d.ts.
- **dist/sha.mjs** - The minified ECMAScript 2015 (ES6) compatible ESM version
  of the library with support for all hash variants. Its accompanying source map
  can be found in dist/sha.mjs.map and its TypeScript declarations in
  dist/sha.d.ts.
- **dist/sha3.{js,mjs}** - The minified UMD and ESM versions of the library with
  support for only the SHA3-256 and SHAKE256, hash variants. Its accompanying 
  TypeScript declarations can be found in dist/sha3.d.ts.
