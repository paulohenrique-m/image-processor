import sharp from "sharp";

export class ImageProcessor {
  constructor() {
    this.supportedFormats = ["jpeg", "jpg", "png"];
  }

  async processImage(job) {
    const { id: jobId, imageData } = job;

    try {
      const imageBuffer = Buffer.from(imageData, "base64");

      const processedImage = await sharp(imageBuffer)
        .resize(800, 600, {
          fit: "inside",
          withoutEnlargement: true,
        })
        .jpeg({
          quality: 80,
          mozjpeg: true,
        })
        .toBuffer();

      const metadata = await sharp(processedImage).metadata();
      const originalSize = imageBuffer.length;
      const processedSize = processedImage.length;
      const compressionRatio = (
        ((originalSize - processedSize) / originalSize) *
        100
      ).toFixed(1);

      return {
        success: true,
        processedImage: processedImage.toString("base64"),
        metadata: {
          originalSize,
          processedSize,
          compressionRatio: `${compressionRatio}%`,
          dimensions: {
            width: metadata.width,
            height: metadata.height,
          },
          format: metadata.format,
          processTime: Date.now() - new Date(job.timestamp).getTime(),
        },
      };
    } catch (error) {
      console.error("Error: ", error);

      return {
        success: false,
        error: error.message,
        metadata: {
          processTime: Date.now() - new Date(job.timestamp).getTime(),
        },
      };
    }
  }
}

export const imageProcessor = new ImageProcessor();
