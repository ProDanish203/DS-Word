import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PrismaModule } from "./common/database/prisma.module";
import { StorageModule } from "./common/storage/storage.module";
import { AuthModule } from "./modules/auth/auth.module";
import { HealthModule } from "./modules/health/health.module";
import { CollaboratorsModule } from "./modules/collaborators/collaborators.module";
import { CommentsModule } from "./modules/comments/comments.module";
import { DocumentsModule } from "./modules/documents/documents.module";
import { UsersModule } from "./modules/users/users.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    StorageModule,
    HealthModule,
    AuthModule,
    UsersModule,
    DocumentsModule,
    CollaboratorsModule,
    CommentsModule,
  ],
})
export class AppModule {}
