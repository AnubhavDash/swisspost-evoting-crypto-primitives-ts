# Steps to update and build the Verificatum library
1. Open https://github.com/verificatum/verificatum-vts-ba
2. Copy-paste vts-ba-\*-a30.ts, vts-ba-\*-a30.d.ts and vts-ba-\*-a30.d.ts.map
3. Update versions in [package.json](./package.json)
4. Remove files in [vendor/vts/cjs](./cjs) and [vendor/vts/esm](./esm)
5. Run `npm run build` in [vendor/vts](.) folder. This will create new files in [vendor/vts/cjs](./cjs) and [vendor/vts/esm](./esm)