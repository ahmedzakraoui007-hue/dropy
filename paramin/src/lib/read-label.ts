import { labelText } from "./label-text";

export async function readLabel(bitmap: ImageBitmap) {
  const canvas = document.createElement("canvas");
  const scale = Math.min(2, 1500 / Math.max(bitmap.width, bitmap.height));
  canvas.width = bitmap.width * scale;
  canvas.height = bitmap.height * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const { createWorker, OEM, PSM } = await import("tesseract.js");
  const base = location.origin + "/ocr-v1";
  let worker: Awaited<ReturnType<typeof createWorker>> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let done = false;
  async function run() {
    worker = await createWorker("eng", OEM.LSTM_ONLY, {
      workerPath: base + "/worker.min.js",
      corePath: base,
      langPath: base,
      workerBlobURL: false,
      errorHandler: () => {},
    });
    if (done) return worker.terminate().then(() => "");
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
    const { data } = await worker.recognize(canvas);
    return data.confidence >= 35 ? labelText(data.text) : "";
  }
  try {
    return await Promise.race([
      run(),
      new Promise<string>((resolve) => {
        timer = setTimeout(() => resolve(""), 35000);
      }),
    ]);
  } finally {
    done = true;
    clearTimeout(timer);
    await worker?.terminate();
  }
}
