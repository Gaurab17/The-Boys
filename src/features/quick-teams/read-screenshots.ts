import { pickNameLines, type OcrLine } from "./ocr-cleanup";
import { isPollHeading } from "./parse-names";

const TARGET_MIN_WIDTH = 1400;

/**
 * Prepares a screenshot for OCR: grayscale, dark mode inverted to dark text on
 * light, and small images enlarged so short names are readable.
 */
async function prepareImage(file: Blob): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const scale = bitmap.width < TARGET_MIN_WIDTH ? 2 : 1;
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width * scale;
  canvas.height = bitmap.height * scale;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas is not supported in this browser.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = image.data;
  let total = 0;
  for (let index = 0; index < pixels.length; index += 4) {
    const gray =
      0.299 * (pixels[index] ?? 0) +
      0.587 * (pixels[index + 1] ?? 0) +
      0.114 * (pixels[index + 2] ?? 0);
    pixels[index] = gray;
    total += gray;
  }
  const isDark = total / (pixels.length / 4) < 128;
  for (let index = 0; index < pixels.length; index += 4) {
    const gray = pixels[index] ?? 0;
    const value = isDark ? 255 - gray : gray;
    pixels[index] = value;
    pixels[index + 1] = value;
    pixels[index + 2] = value;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/**
 * Reads names from poll screenshots on the device with Tesseract. The OCR
 * engine (~10 MB) is only downloaded the first time this runs.
 */
export async function readScreenshots(
  files: readonly Blob[],
  onProgress: (done: number, total: number) => void,
): Promise<string> {
  const { createWorker, PSM } = await import("tesseract.js");
  const worker = await createWorker("eng");
  try {
    // Sparse text finds every short line (names next to avatars) in order.
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
    const texts: string[] = [];
    for (const [index, file] of files.entries()) {
      onProgress(index, files.length);
      const image = await prepareImage(file);
      const { data } = await worker.recognize(image, {}, { blocks: true });
      const lines: OcrLine[] = (data.blocks ?? []).flatMap((block) =>
        block.paragraphs.flatMap((paragraph) =>
          paragraph.lines.map((line) => ({
            text: line.text,
            y0: line.bbox.y0,
            words: line.words.map((word) => ({
              text: word.text,
              x0: word.bbox.x0,
            })),
          })),
        ),
      );
      // ~2% of the width absorbs OCR jitter in where a name starts.
      texts.push(pickNameLines(lines, isPollHeading, image.width * 0.02));
    }
    onProgress(files.length, files.length);
    return texts.filter(Boolean).join("\n");
  } finally {
    await worker.terminate();
  }
}
