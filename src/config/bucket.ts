import { Global, Injectable, Module } from '@nestjs/common';
import { Storage, Bucket } from '@google-cloud/storage';
import { BUCKET_NAME } from '@common/constants/config';

@Global()
@Injectable()
export class BucketStorage {
  private bucket: Bucket;

  constructor() {
    const storage = new Storage({
      credentials: JSON.parse(
        Buffer.from(process.env.GCP_CREDENTIALS || '', 'base64').toString(
          'utf-8',
        ),
      ),
    });

    this.bucket = storage.bucket(BUCKET_NAME);
  }

  async uploadFile(data: Express.Multer.File, folder: string): Promise<string> {
    try {
      const fileName = data.originalname + '-' + Date.now();

      const blob = this.bucket.file(`${folder}/${fileName}`);
      const blobStream = blob.createWriteStream({
        resumable: true,
      });

      return new Promise((resolve, reject) => {
        blobStream.on('error', (err) => {
          reject(new Error(err.message));
        });

        blobStream.on('finish', () => {
          const publicUrl = `https://storage.googleapis.com/${BUCKET_NAME}/${blob.name}`;
          resolve(publicUrl);
        });

        blobStream.end(data.buffer);
      });
    } catch (err) {
      throw new Error(`Failed to upload file: ${err}`);
    }
  }

  async deleteFile(fileName: string): Promise<void> {
    try {
      await this.bucket.file(`images/${fileName}`).delete();
    } catch (error) {
      throw new Error(`Fail to delete file: ${error.message}`);
    }
  }
}

@Global()
@Module({
  providers: [BucketStorage],
  exports: [BucketStorage],
})
export class BucketModule {}
