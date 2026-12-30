import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from './common/auth.guard';
import { DbService } from './db/db.service';

@Controller()
export class AppController {
  constructor(private db: DbService) {}

  @Get('health')
  health() {
    return {
      status: 'ok',
      aplikasi: 'DesaKita Backend',
      waktu: new Date().toISOString(),
    };
  }

  // Reset semua data kembali ke data contoh (seed).
  // Akun yang sudah terdaftar tidak ikut terhapus.
  @Post('admin/reset')
  @UseGuards(AuthGuard)
  async reset() {
    await this.db.reset();
    return { message: 'Data berhasil dikembalikan ke data contoh.' };
  }
}
