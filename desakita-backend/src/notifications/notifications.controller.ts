import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard';
import { RequestWithUser } from '../common/request';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { DbService } from '../db/db.service';
import { Notification, User } from '../common/types';

@Controller('notifications')
@UseGuards(AuthGuard, RolesGuard)
export class NotificationsController {
  constructor(private db: DbService) {}

  private isMine(notification: Notification, user: User) {
    return (
      notification.audience === user.role &&
      (!notification.userId || notification.userId === user.id)
    );
  }

  @Get()
  findAll(@Req() req: RequestWithUser) {
    return this.db.db.notifications
      .filter((item) => this.isMine(item, req.user))
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  }

  @Patch('read-all')
  async readAll(@Req() req: RequestWithUser) {
    let count = 0;
    for (const item of this.db.db.notifications) {
      if (this.isMine(item, req.user) && !item.read) {
        item.read = true;
        count += 1;
      }
    }
    await this.db.save();
    return { message: `${count} notifikasi ditandai sudah dibaca.` };
  }

  @Patch(':id/read')
  async readOne(@Req() req: RequestWithUser, @Param('id') id: string) {
    const notification = this.db.db.notifications.find((item) => item.id === id);
    if (!notification) throw new NotFoundException('Notifikasi tidak ditemukan.');
    if (!this.isMine(notification, req.user)) {
      throw new ForbiddenException('Notifikasi ini bukan milik Anda.');
    }

    notification.read = true;
    await this.db.save();
    return notification;
  }

  @Post()
  @Roles('admin')
  async create(
    @Body()
    body: {
      audience?: string;
      userId?: string;
      type?: string;
      title?: string;
      body?: string;
      link?: string;
    },
  ) {
    if (!body.audience || !body.title || !body.body) {
      throw new BadRequestException('Audience, judul, dan isi notifikasi wajib diisi.');
    }
    const notification = this.db.addNotification({
      audience: body.audience,
      userId: body.userId,
      type: body.type || 'umum',
      title: body.title,
      body: body.body,
      link: body.link || '/',
    });
    await this.db.save();
    return notification;
  }
}
