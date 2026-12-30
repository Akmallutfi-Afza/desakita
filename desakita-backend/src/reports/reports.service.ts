import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DbService } from '../db/db.service';
import { Attachment, Report, TimelineItem, User } from '../common/types';

const STAFF_ROLES = ['staf', 'kades', 'admin'];

export interface CreateReportInput {
  title?: string;
  category?: string;
  location?: string;
  description?: string;
  priority?: string;
  anonymous?: boolean;
  attachments?: Attachment[];
}

export interface RespondReportInput {
  response?: string;
  status?: string;
  targetDate?: string | null;
}

@Injectable()
export class ReportsService {
  constructor(private db: DbService) {}

  private isStaff(user: User) {
    return STAFF_ROLES.includes(user.role);
  }

  private findReport(id: string) {
    const report = this.db.db.reports.find((item) => item.id === id);
    if (!report) throw new NotFoundException('Laporan tidak ditemukan.');
    return report;
  }

  private addTimeline(report: Report, status: string, by: string, note: string) {
    const item: TimelineItem = { status, at: new Date().toISOString(), by, note };
    report.timeline.push(item);
  }

  findAll(user: User, status?: string) {
    let list = this.db.db.reports;

    if (!this.isStaff(user)) {
      list = list.filter((item) => item.applicantId === user.id);
    }
    if (status) {
      list = list.filter((item) => item.status === status);
    }

    return [...list].sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
    );
  }

  findOne(user: User, id: string) {
    const report = this.findReport(id);
    if (!this.isStaff(user) && report.applicantId !== user.id) {
      throw new ForbiddenException('Anda tidak boleh melihat laporan orang lain.');
    }
    return report;
  }

  async create(user: User, body: CreateReportInput) {
    if (!body.title || !body.category || !body.description) {
      throw new BadRequestException('Judul, kategori, dan deskripsi wajib diisi.');
    }

    const id = this.db.nextId('ASP', this.db.db.reports);
    const now = new Date().toISOString();

    const report: Report = {
      id,
      title: body.title.trim(),
      category: body.category,
      location: body.location || '',
      description: body.description.trim(),
      submittedAt: now,
      applicantId: user.id,
      applicantName: body.anonymous ? 'Anonim' : user.name,
      anonymous: Boolean(body.anonymous),
      priority: body.priority || 'Sedang',
      status: 'Terkirim',
      unit: 'Belum didisposisikan',
      targetDate: null,
      attachments: body.attachments || [],
      timeline: [
        {
          status: 'Terkirim',
          at: now,
          by: 'Sistem',
          note: 'Laporan diterima dan menunggu disposisi Staf Desa.',
        },
      ],
      response: '',
    };

    this.db.db.reports.unshift(report);
    this.db.addNotification({
      audience: 'staf',
      type: 'aspirasi',
      title: 'Aspirasi baru masuk',
      body: `${report.title} — ${report.category}.`,
      link: `/pemerintah/laporan/${id}`,
    });
    await this.db.save();

    return report;
  }

  async forward(user: User, id: string, unit?: string) {
    if (!unit || !unit.trim()) {
      throw new BadRequestException('Unit tujuan wajib diisi.');
    }

    const report = this.findReport(id);
    if (['Selesai', 'Ditolak'].includes(report.status)) {
      throw new BadRequestException('Laporan ini sudah selesai ditangani.');
    }

    report.status = 'Diteruskan';
    report.unit = unit.trim();
    this.addTimeline(report, 'Diteruskan', user.name, `Diteruskan ke ${unit.trim()} untuk ditindaklanjuti.`);

    this.db.addNotification({
      audience: 'warga',
      userId: report.applicantId,
      type: 'aspirasi',
      title: 'Aspirasi Anda telah didisposisikan',
      body: `Laporan ${id} diteruskan ke ${unit.trim()}.`,
      link: `/warga/laporan/${id}`,
    });
    await this.db.save();

    return report;
  }

  async respond(user: User, id: string, body: RespondReportInput) {
    if (!body.response || !body.response.trim()) {
      throw new BadRequestException('Tanggapan wajib diisi.');
    }
    const allowed = ['Diproses', 'Selesai', 'Ditolak'];
    if (!body.status || !allowed.includes(body.status)) {
      throw new BadRequestException('Status harus salah satu dari: Diproses, Selesai, Ditolak.');
    }

    const report = this.findReport(id);
    report.status = body.status;
    report.response = body.response.trim();
    if (body.targetDate !== undefined) report.targetDate = body.targetDate;

    this.addTimeline(
      report,
      body.status,
      user.name,
      body.status === 'Selesai'
        ? body.response.trim()
        : `Tanggapan resmi dikirim. Status: ${body.status}.`,
    );

    this.db.addNotification({
      audience: 'warga',
      userId: report.applicantId,
      type: 'aspirasi',
      title: 'Tanggapan baru untuk aspirasi Anda',
      body: `Status laporan ${id} kini ${body.status}. Buka halaman aspirasi untuk membaca tanggapan.`,
      link: `/warga/laporan/${id}`,
    });
    await this.db.save();

    return report;
  }
}
