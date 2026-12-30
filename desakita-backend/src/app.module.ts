import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { BootstrapController } from './bootstrap/bootstrap.controller';
import { CommonModule } from './common/common.module';
import { DbModule } from './db/db.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PemerintahModule } from './pemerintah/pemerintah.module';
import { PublicModule } from './public/public.module';
import { ReportsModule } from './reports/reports.module';
import { RequestsModule } from './requests/requests.module';
import { UmkmModule } from './umkm/umkm.module';

@Module({
  imports: [
    DbModule,
    CommonModule,
    AuthModule,
    PublicModule,
    RequestsModule,
    ReportsModule,
    UmkmModule,
    PemerintahModule,
    NotificationsModule,
  ],
  controllers: [AppController, BootstrapController],
})
export class AppModule {}
