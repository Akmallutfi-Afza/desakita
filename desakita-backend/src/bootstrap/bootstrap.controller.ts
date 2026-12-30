import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard';
import { RequestWithUser } from '../common/request';
import { DbService } from '../db/db.service';

const STAFF_ROLES = ['staf', 'kades', 'admin'];

@Controller('bootstrap')
@UseGuards(AuthGuard)
export class BootstrapController {
  constructor(private db: DbService) {}

  // Kirim semua data yang dibutuhkan frontend sesuai role user yang login
  @Get()
  getBootstrap(@Req() req: RequestWithUser) {
    const user = req.user;
    const db = this.db.db;

    const publicNews = db.news.filter((item) => item.status === 'Terbit');
    const publicBudgets = db.budgets.filter((item) => item.status === 'Dipublikasikan');
    const publicBusinesses = db.businesses.filter((item) => item.status === 'Terverifikasi');
    const myNotifications = db.notifications
      .filter(
        (item) =>
          item.audience === user.role && (!item.userId || item.userId === user.id),
      )
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

    const base = {
      village: db.village,
      letterTypes: db.letterTypes,
      news: publicNews,
      agendas: db.agendas,
      businesses: publicBusinesses,
      catalogProducts: db.catalogProducts,
      budgets: publicBudgets,
      requests: [],
      reports: [],
      products: [],
      orders: [],
      chats: [],
      residents: [],
      notifications: myNotifications,
    };

    // Petugas desa butuh semua data
    if (STAFF_ROLES.includes(user.role)) {
      return {
        ...base,
        news: db.news,
        businesses: db.businesses,
        budgets: db.budgets,
        requests: db.requests,
        reports: db.reports,
        products: db.products,
        orders: db.orders,
        chats: db.chats,
        residents: db.residents,
      };
    }

    // UMKM: data publik + usaha miliknya sendiri
    if (user.role === 'umkm') {
      const business = db.businesses.find((item) => item.ownerId === user.id);
      const businessIds = business ? [business.id] : [];
      return {
        ...base,
        businesses: business
          ? [business, ...publicBusinesses.filter((item) => item.id !== business.id)]
          : publicBusinesses,
        products: db.products.filter((item) => businessIds.includes(item.businessId)),
        orders: db.orders.filter((item) => businessIds.includes(item.businessId)),
        chats: db.chats.filter((item) => businessIds.includes(item.businessId)),
        requests: db.requests.filter((item) => item.applicantId === user.id),
        reports: db.reports.filter((item) => item.applicantId === user.id),
      };
    }

    // Warga: data publik + pengajuan dan laporan miliknya
    return {
      ...base,
      requests: db.requests.filter((item) => item.applicantId === user.id),
      reports: db.reports.filter((item) => item.applicantId === user.id),
    };
  }
}
