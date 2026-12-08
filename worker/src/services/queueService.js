import { rabbitMQ } from "../config/rabbitmq.js";
import { imageProcessor } from "../processors/imageProcessor.js";

export class WorkerQueueService {
  constructor() {
    this.rabbitMQ = rabbitMQ;
    this.isProcessing = false;
  }

  async startImageProcessing() {
    await this.rabbitMQ.consume("image_queue", async (job, channelMessage) => {
      try {
        this.isProcessing = true;

        const result = await imageProcessor.processImage(job);

        if (result.success) {
          await this.publishStatusUpdate({
            jobId: job.id,
            status: "completed",
            progress: 100,
            timestamp: new Date().toISOString(),
            metadata: {
              ...result.metadata,
              processedImage: result.processedImage,
              processedMimeType: "image/jpeg",
            },
          });
        } else {
          await this.publishStatusUpdate({
            jobId: job.id,
            status: "failed",
            progress: 0,
            timestamp: new Date().toISOString(),
            metadata: {
              error: result.error,
              ...result.metadata,
            },
          });
        }

        this.rabbitMQ.ack(channelMessage);
      } catch (error) {
        console.error(`Error processing job ${job.id}:`, error);

        await this.publishStatusUpdate({
          jobId: job.id,
          status: "failed",
          progress: 0,
          timestamp: new Date().toISOString(),
          metadata: {
            error: error.message,
          },
        });

        this.rabbitMQ.nack(channelMessage, false);
      } finally {
        this.isProcessing = false;
      }
    });
  }

  async publishStatusUpdate(update) {
    try {
      await this.rabbitMQ.publishToQueue("status_queue", update);
    } catch (error) {
      console.error(`Error publishing status update:`, error);
    }
  }

  async stop() {
    this.isProcessing = false;
    await this.rabbitMQ.close();
  }
}

export const workerQueueService = new WorkerQueueService();
