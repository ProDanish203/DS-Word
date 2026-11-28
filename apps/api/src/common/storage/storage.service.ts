import { HttpStatus, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  CloudFrontClient,
  CreateInvalidationCommand,
} from "@aws-sdk/client-cloudfront";
import type { MulterFile } from "../types/index.types";
import { getRandomFileName, throwError } from "../utils/helpers.utils";

const PROFILE_UPLOAD_PREFIX = "uploads/profiles";

@Injectable()
export class StorageService {
  private s3Client: S3Client | null = null;
  private cloudFrontClient: CloudFrontClient | null = null;

  constructor(private readonly configService: ConfigService) {}

  async uploadProfilePicture(file: MulterFile) {
    const { s3, bucketName } = this.requireS3();
    const filename = `${PROFILE_UPLOAD_PREFIX}/${getRandomFileName()}-${file.originalname}`;
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: filename,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    await s3.send(command);
    return { filename };
  }

  async removeFile(filename: string) {
    const { s3, bucketName } = this.requireS3();
    const command = new DeleteObjectCommand({
      Bucket: bucketName,
      Key: filename,
    });

    await s3.send(command);
    await this.invalidateCloudFrontCache(filename);
  }

  getImageUrl(filename: string): string | null {
    const cloudFrontUrl = this.configService.get<string>("CLOUDFRONT_URL");
    if (!cloudFrontUrl) return null;
    return `${cloudFrontUrl.replace(/\/$/, "")}/${filename}`;
  }

  private requireS3() {
    const bucketName = this.configService.get<string>("BUCKET_NAME");
    const bucketRegion = this.configService.get<string>("BUCKET_REGION");
    const accessKeyId = this.configService.get<string>(
      "AWS_BUCKET_ACCESS_KEY_ID",
    );
    const secretAccessKey = this.configService.get<string>(
      "AWS_BUCKET_SECRET_ACCESS_KEY",
    );

    if (
      !bucketName?.trim() ||
      !bucketRegion?.trim() ||
      !accessKeyId?.trim() ||
      !secretAccessKey?.trim()
    ) {
      throwError(
        "Object storage is not configured",
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    if (!this.s3Client) {
      const credentials = {
        accessKeyId: accessKeyId as string,
        secretAccessKey: secretAccessKey as string,
      };
      this.s3Client = new S3Client({
        region: bucketRegion as string,
        credentials,
      });
      this.cloudFrontClient = new CloudFrontClient({
        region: bucketRegion as string,
        credentials,
      });
    }

    return { s3: this.s3Client, bucketName };
  }

  private async invalidateCloudFrontCache(filename: string) {
    const distributionId = this.configService.get<string>(
      "CLOUDFRONT_DISTRIBUTION_ID",
    );
    if (!distributionId || !this.cloudFrontClient) {
      return;
    }

    const invalidationCommand = new CreateInvalidationCommand({
      DistributionId: distributionId,
      InvalidationBatch: {
        CallerReference: Date.now().toString(),
        Paths: {
          Quantity: 1,
          Items: [`/${filename}`],
        },
      },
    });

    await this.cloudFrontClient.send(invalidationCommand);
  }
}
