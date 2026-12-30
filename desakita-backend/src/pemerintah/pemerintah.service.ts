import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DbService } from '../db/db.service';
import {
  Agenda,
  Budget,
  BudgetCategory,
  News,
  Resident,
  User,
} from '../common/types';
import { slugify } from '../common/util';

const NEWS_STATUSES = ['Draf', 'Terbit', 'Arsip'];

export interface BudgetInput {
  period?: string;
  pendapatan?: BudgetCategory[];
  belanja?: BudgetCategory[];
}

export interface NewsInput {
  title?: string;
  excerpt?: string;
  category?: string;
  date?: string;
  author?: string;
  image?: string;
  readTime?: string;
  views?: number;
  featured?: boolean;
  status?: string;
  content?: string;
}

export interface AgendaInput {
  date?: string;
  time?: string;
  endTime?: string;
  title?: string;
  category?: string;
  location?: string;
  description?: string;
}

export interface ResidentInput {
  nik?: string;
  name?: string;
  gender?: string;
  birthPlace?: string;
  birthDate?: string;
  address?: string;
  familyCard?: string;
  status?: string;
  phone?: string;
  occupation?: string;
}

@Injectable()
export class PemerintahService {
  constructor(private db: DbService) {}

  // ===== Anggaran (APBDes) =====

  listBudgets() {
    return [...this.db.db.budgets].sort((a, b) => b.period.localeCompare(a.period));
  }

  private findBudget(period: string) {
    const budget = this.db.db.budgets.find((item) => item.period === period);
    if (!budget) throw new NotFoundException(`APBDes periode ${period} tidak ditemukan.`);
    return budget;
  }

  private sumCategories(list: BudgetCategory[], key: 'anggaran' | 'realisasi') {
    return list.reduce((total, item) => total + Number(item[key] || 0), 0);
  }

  private recalculate(budget: Budget) {
    budget.totalPendapatan = this.sumCategories(budget.pendapatan, 'anggaran');
    budget.totalBelanja = this.sumCategories(budget.belanja, 'anggaran');
    budget.realisasiPendapatan = this.sumCategories(budget.pendapatan, 'realisasi');
    budget.realisasiBelanja = this.sumCategories(budget.belanja, 'realisasi');
  }

  async createBudget(user: User, body: BudgetInput) {
    if (!body.period) {
      throw new BadRequestException('Periode (tahun) wajib diisi.');
    }
    const period = String(body.period);
    if (this.db.db.budgets.some((item) => item.period === period)) {
      throw new BadRequestException(`APBDes periode ${period} sudah ada.`);
    }

    const now = new Date().toISOString();
    const budget: Budget = {
      id: `b-${period}`,
      period,
      status: 'Draf',
      updatedAt: now,
      publishedAt: null,
      totalPendapatan: 0,
      totalBelanja: 0,
      realisasiPendapatan: 0,
      realisasiBelanja: 0,
      pendapatan: body.pendapatan || [],
      belanja: body.belanja || [],
      logs: [{ at: now, by: user.name, text: `Draf APBDes ${period} dibuat.` }],
    };
    this.recalculate(budget);

    this.db.db.budgets.unshift(budget);
    await this.db.save();
    return budget;
  }

  async saveBudget(user: User, period: string, body: BudgetInput) {
    const budget = this.findBudget(period);
    if (budget.status === 'Dipublikasikan') {
      throw new BadRequestException('APBDes yang sudah dipublikasikan tidak bisa diubah.');
    }

    if (body.pendapatan) budget.pendapatan = body.pendapatan;
    if (body.belanja) budget.belanja = body.belanja;
    this.recalculate(budget);

    budget.updatedAt = new Date().toISOString();
    budget.logs.push({
      at: budget.updatedAt,
      by: user.name,
      text: `Draf APBDes ${period} diperbarui.`,
    });
    await this.db.save();

    return budget;
  }

  async submitBudget(user: User, period: string) {
    const budget = this.findBudget(period);
    if (budget.status !== 'Draf') {
      throw new BadRequestException('Hanya APBDes berstatus Draf yang bisa diajukan.');
    }

    budget.status = 'Menunggu Persetujuan';
    budget.updatedAt = new Date().toISOString();
    budget.logs.push({
      at: budget.updatedAt,
      by: user.name,
      text: `APBDes ${period} diajukan kepada Kepala Desa untuk dipublikasikan.`,
    });

    this.db.addNotification({
      audience: 'kades',
      type: 'anggaran',
      title: `APBDes ${period} menunggu persetujuan`,
      body: 'Admin Website mengajukan publikasi APBDes untuk ditinjau.',
      link: '/pemerintah/anggaran',
    });
    await this.db.save();

    return budget;
  }

  async decideBudget(user: User, period: string, body: { approve?: boolean; note?: string }) {
    const budget = this.findBudget(period);
    if (budget.status !== 'Menunggu Persetujuan') {
      throw new BadRequestException('APBDes ini tidak sedang menunggu persetujuan.');
    }

    const approve = Boolean(body?.approve);
    const note = body?.note?.trim() || '';
    const now = new Date().toISOString();

    budget.status = approve ? 'Dipublikasikan' : 'Draf';
    budget.publishedAt = approve ? now : null;
    budget.updatedAt = now;
    budget.logs.push({
      at: now,
      by: user.name,
      text: approve
        ? `APBDes ${period} disetujui dan dipublikasikan.`
        : `APBDes ${period} dikembalikan ke draf. Catatan: ${note || '-'}`,
    });

    this.db.addNotification({
      audience: 'admin',
      type: 'anggaran',
      title: approve
        ? `APBDes ${period} dipublikasikan`
        : `APBDes ${period} dikembalikan ke draf`,
      body: approve
        ? 'Data APBDes sekarang tampil di halaman transparansi publik.'
        : `Kepala Desa meminta revisi: ${note || 'lihat catatan pada menu anggaran.'}`,
      link: '/pemerintah/anggaran',
    });
    await this.db.save();

    return budget;
  }

  // ===== Berita =====

  listNews(status?: string) {
    let list = this.db.db.news;
    if (status) list = list.filter((item) => item.status === status);
    return [...list].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }

  private findNews(id: string) {
    const article = this.db.db.news.find((item) => item.id === id);
    if (!article) throw new NotFoundException('Berita tidak ditemukan.');
    return article;
  }

  async createNews(user: User, body: NewsInput) {
    if (!body.title || !body.content) {
      throw new BadRequestException('Judul dan isi berita wajib diisi.');
    }
    const status = body.status || 'Draf';
    if (!NEWS_STATUSES.includes(status)) {
      throw new BadRequestException('Status berita harus Draf, Terbit, atau Arsip.');
    }

    const now = new Date().toISOString();
    const article: News = {
      id: `n-${Date.now()}`,
      slug: slugify(body.title),
      title: body.title.trim(),
      excerpt: body.excerpt || '',
      category: body.category || 'Umum',
      date: body.date || now,
      author: body.author || user.name,
      image: body.image || '/images/news-village.jpg',
      readTime: body.readTime || '2 menit',
      views: 0,
      featured: Boolean(body.featured),
      status,
      content: body.content,
    };

    this.db.db.news.unshift(article);
    await this.db.save();
    return article;
  }

  async updateNews(id: string, body: NewsInput) {
    const article = this.findNews(id);
    const allowed: (keyof NewsInput)[] = [
      'title',
      'excerpt',
      'category',
      'date',
      'author',
      'image',
      'readTime',
      'featured',
      'content',
    ];
    const changes: Partial<News> = {};
    for (const key of allowed) {
      if (body[key] !== undefined) {
        Object.assign(changes, { [key]: body[key] });
      }
    }
    if (body.title) changes.slug = slugify(body.title);
    if (body.status && NEWS_STATUSES.includes(body.status)) changes.status = body.status;

    Object.assign(article, changes);
    await this.db.save();
    return article;
  }

  async updateNewsStatus(id: string, status?: string) {
    if (!status || !NEWS_STATUSES.includes(status)) {
      throw new BadRequestException('Status berita harus Draf, Terbit, atau Arsip.');
    }
    const article = this.findNews(id);
    article.status = status;
    await this.db.save();
    return article;
  }

  async deleteNews(id: string) {
    const article = this.findNews(id);
    this.db.db.news = this.db.db.news.filter((item) => item.id !== id);
    await this.db.save();
    return { message: `Berita "${article.title}" berhasil dihapus.` };
  }

  // ===== Agenda =====

  listAgendas() {
    return [...this.db.db.agendas].sort((a, b) => a.date.localeCompare(b.date));
  }

  private findAgenda(id: string) {
    const agenda = this.db.db.agendas.find((item) => item.id === id);
    if (!agenda) throw new NotFoundException('Agenda tidak ditemukan.');
    return agenda;
  }

  async createAgenda(body: AgendaInput) {
    if (!body.title || !body.date || !body.time) {
      throw new BadRequestException('Judul, tanggal, dan waktu agenda wajib diisi.');
    }

    const agenda: Agenda = {
      id: `ag-${Date.now()}`,
      date: body.date,
      time: body.time,
      endTime: body.endTime || '',
      title: body.title.trim(),
      category: body.category || 'Umum',
      location: body.location || 'Kantor Desa',
      description: body.description || '',
    };

    this.db.db.agendas.unshift(agenda);
    await this.db.save();
    return agenda;
  }

  async updateAgenda(id: string, body: AgendaInput) {
    const agenda = this.findAgenda(id);
    const allowed: (keyof AgendaInput)[] = [
      'date',
      'time',
      'endTime',
      'title',
      'category',
      'location',
      'description',
    ];
    const changes: Partial<Agenda> = {};
    for (const key of allowed) {
      if (body[key] !== undefined) {
        Object.assign(changes, { [key]: body[key] });
      }
    }

    Object.assign(agenda, changes);
    await this.db.save();
    return agenda;
  }

  async deleteAgenda(id: string) {
    this.findAgenda(id);
    this.db.db.agendas = this.db.db.agendas.filter((item) => item.id !== id);
    await this.db.save();
    return { message: 'Agenda berhasil dihapus.' };
  }

  // ===== Penduduk =====

  listResidents(search?: string) {
    let list = this.db.db.residents;
    if (search) {
      const keyword = search.toLowerCase();
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(keyword) || item.nik.includes(keyword),
      );
    }
    return list;
  }

  async createResident(body: ResidentInput) {
    if (!body.nik || !body.name) {
      throw new BadRequestException('NIK dan nama wajib diisi.');
    }
    if (this.db.db.residents.some((item) => item.nik === body.nik)) {
      throw new BadRequestException('NIK sudah terdaftar.');
    }

    const resident: Resident = {
      id: `r-${Date.now()}`,
      nik: body.nik,
      name: body.name.trim(),
      gender: body.gender || 'Laki-laki',
      birthPlace: body.birthPlace || '',
      birthDate: body.birthDate || '',
      address: body.address || '',
      familyCard: body.familyCard || '',
      status: body.status || 'Aktif',
      phone: body.phone || '',
      occupation: body.occupation || '',
    };

    this.db.db.residents.unshift(resident);
    await this.db.save();
    return resident;
  }

  // ===== Ringkasan dashboard pemerintah =====

  getDashboard() {
    const db = this.db.db;
    const countBy = (list: { status: string }[], status: string) =>
      list.filter((item) => item.status === status).length;

    return {
      pengajuan: {
        total: db.requests.length,
        menunggu: countBy(db.requests, 'Menunggu Verifikasi'),
        terverifikasi: countBy(db.requests, 'Terverifikasi'),
        disetujui: countBy(db.requests, 'Disetujui'),
        perluPerbaikan: countBy(db.requests, 'Perlu Perbaikan'),
        ditolak: countBy(db.requests, 'Ditolak'),
      },
      laporan: {
        total: db.reports.length,
        terkirim: countBy(db.reports, 'Terkirim'),
        diteruskan: countBy(db.reports, 'Diteruskan'),
        diproses: countBy(db.reports, 'Diproses'),
        selesai: countBy(db.reports, 'Selesai'),
      },
      umkm: {
        total: db.businesses.length,
        terverifikasi: countBy(db.businesses, 'Terverifikasi'),
        menunggu: countBy(db.businesses, 'Menunggu Verifikasi'),
      },
      penduduk: db.residents.length,
      berita: db.news.length,
      agenda: db.agendas.length,
    };
  }
}
