import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/services/prisma.service";

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check() {
    const userCount = await this.prisma.client.user.count();
    return {
      success: true,
      message: "ds-word-api is healthy",
      data: { status: "ok", userCount },
    };
  }
}
