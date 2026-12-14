import { mkdir, copyFile } from "node:fs/promises";
import { basename } from "node:path";

const dest = "public/ocr-v1";
await mkdir(dest, { recursive: true });
for (const file of [
  "tesseract.js/dist/worker.min.js",
  "tesseract.js-core/tesseract-core-lstm.wasm.js",
  "tesseract.js-core/tesseract-core-simd-lstm.wasm.js",
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
  "tesseract.js/LICENSE.md",
  "tesseract.js-core/LICENSE",
])
  await copyFile("node_modules/" + file, dest + "/" + basename(file));
