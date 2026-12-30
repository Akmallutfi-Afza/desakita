import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { DbService } from '../db/db.service';

@Controller('public')
export class PublicController {
  constructor(private db: DbService) {}

  @Get('village')
  getVillage() {
    return this.db.db.village;
  }

  @Get('letter-types')
  getLetterTypes() {
    return this.db.db.letterTypes.filter((item) => item.active);
  }

  // Data awal untuk halaman publik (dipakai frontend saat belum login)
  @Get('bootstrap')
  getBootstrap() {
    const db = this.db.db;
    return {
      village: db.village,
      letterTypes: db.letterTypes.filter((item) => item.active),
      news: db.news.filter((item) => item.status === 'Terbit'),
      agendas: db.agendas,
      businesses: db.businesses.filter((item) => item.status === 'Terverifikasi'),
      catalogProducts: db.catalogProducts,
      budgets: db.budgets.filter((item) => item.status === 'Dipublikasikan'),
      requests: [],
      reports: [],
      products: [],
      orders: [],
      chats: [],
      residents: [],
      notifications: [],
    };
  }

  @Get('news')
  getNews(@Query('category') category?: string, @Query('search') search?: string) {
    let list = this.db.db.news.filter((item) => item.status === 'Terbit');

    if (category) {
      list = list.filter((item) => item.category === category);
    }
    if (search) {
      const keyword = search.toLowerCase();
      list = list.filter((item) => item.title.toLowerCase().includes(keyword));
    }

    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  @Get('news/:slug')
  async getNewsDetail(@Param('slug') slug: string) {
    const article = this.db.db.news.find(
      (item) => item.slug === slug && item.status === 'Terbit',
    );
    if (!article) throw new NotFoundException('Berita tidak ditemukan.');

    article.views += 1;
    await this.db.save();
    return article;
  }

  @Get('agendas')
  getAgendas() {
    return [...this.db.db.agendas].sort((a, b) => a.date.localeCompare(b.date));
  }

  @Get('catalog')
  getCatalog(
    @Query('category') category?: string,
    @Query('businessId') businessId?: string,
    @Query('search') search?: string,
  ) {
    // Hanya tampilkan produk dari usaha yang sudah terverifikasi
    const verifiedIds = this.db.db.businesses
      .filter((item) => item.status === 'Terverifikasi')
      .map((item) => item.id);

    let list = this.db.db.catalogProducts.filter((item) =>
      verifiedIds.includes(item.businessId),
    );

    if (category) {
      list = list.filter((item) => item.category === category);
    }
    if (businessId) {
      list = list.filter((item) => item.businessId === businessId);
    }
    if (search) {
      const keyword = search.toLowerCase();
      list = list.filter((item) => item.name.toLowerCase().includes(keyword));
    }

    return list.map((product) => {
      const business = this.db.db.businesses.find((item) => item.id === product.businessId);
      return {
        ...product,
        businessName: business?.name || '',
        businessSlug: business?.slug || '',
      };
    });
  }

  @Get('businesses')
  getBusinesses(@Query('category') category?: string, @Query('search') search?: string) {
    let list = this.db.db.businesses.filter((item) => item.status === 'Terverifikasi');

    if (category) {
      list = list.filter((item) => item.category === category);
    }
    if (search) {
      const keyword = search.toLowerCase();
      list = list.filter((item) => item.name.toLowerCase().includes(keyword));
    }

    return list;
  }

  @Get('businesses/:slug')
  getBusinessDetail(@Param('slug') slug: string) {
    const business = this.db.db.businesses.find(
      (item) => item.slug === slug && item.status === 'Terverifikasi',
    );
    if (!business) throw new NotFoundException('UMKM tidak ditemukan.');

    const products = this.db.db.products.filter(
      (item) => item.businessId === business.id && item.active,
    );
    return { ...business, products };
  }

  @Get('budgets')
  getBudgets() {
    return this.db.db.budgets
      .filter((item) => item.status === 'Dipublikasikan')
      .sort((a, b) => b.period.localeCompare(a.period));
  }

  @Get('summary')
  getSummary() {
    const db = this.db.db;
    const news = db.news
      .filter((item) => item.status === 'Terbit')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);
    const agendas = [...db.agendas].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);

    return {
      village: db.village,
      statistik: {
        penduduk: db.residents.length,
        umkm: db.businesses.filter((item) => item.status === 'Terverifikasi').length,
        berita: db.news.filter((item) => item.status === 'Terbit').length,
        agenda: db.agendas.length,
      },
      beritaTerbaru: news,
      agendaTerdekat: agendas,
    };
  }
}
