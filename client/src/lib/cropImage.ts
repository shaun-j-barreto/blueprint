export type CropPixels = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const canvasToBlob = (
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> =>
  new Promise((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });

/**
 * Render the selected square to a 512px canvas. The server validates and
 * re-encodes the result again; this client pass keeps uploads small and strips
 * metadata before the bytes leave the browser.
 */
export const cropImageToSquare = (
  imageSrc: string,
  crop: CropPixels,
  outputSize = 512,
): Promise<Blob> =>
  new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = outputSize;
      canvas.height = outputSize;

      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Your browser could not prepare that image"));
        return;
      }

      const sourceX = Math.max(
        0,
        Math.min(Math.round(crop.x), image.naturalWidth),
      );
      const sourceY = Math.max(
        0,
        Math.min(Math.round(crop.y), image.naturalHeight),
      );
      const sourceWidth = Math.max(
        1,
        Math.min(Math.round(crop.width), image.naturalWidth - sourceX),
      );
      const sourceHeight = Math.max(
        1,
        Math.min(Math.round(crop.height), image.naturalHeight - sourceY),
      );

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        outputSize,
        outputSize,
      );

      void (async () => {
        try {
          const blob =
            (await canvasToBlob(canvas, "image/webp", 0.9)) ??
            (await canvasToBlob(canvas, "image/jpeg", 0.9));

          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Your browser could not prepare that image"));
          }
        } catch {
          reject(new Error("Your browser could not prepare that image"));
        }
      })();
    };

    image.onerror = () => reject(new Error("That image could not be read"));
    image.src = imageSrc;
  });
