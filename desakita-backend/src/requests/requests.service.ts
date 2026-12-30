import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DbService } from '../db/db.service';
import { Attachment, LetterRequest, TimelineItem, User } from '../common/types';

const STAFF_ROLES = ['staf', 'kades', 'admin'];

export interface CreateRequestInput {
  letterType?: string;
  purpose?: string;
  notes?: string;
  files?: Attachment[];
  nik?: string;
  familyCard?: string;
  address?: string;
  phone?: string;
}

@Injectable()
export class RequestsService {
  constructor(private db: DbService) {}

  private isStaff(user: User) {
    return STAFF_ROLES.includes(user.role);
  }

  private findRequest(id: string) {
    const request = this.db.db.requests.find((item) => item.id === id);
    if (!request) throw new NotFoundException('Pengajuan tidak ditemukan.');
    return request;
  }

  private addTimeline(request: LetterRequest, status: string, by: string, note: string) {
    const item: TimelineItem = { status, at: new Date().toISOString(), by, note };
    request.timeline.push(item);
  }

  findAll(user: User, status?: string) {
    let list = this.db.db.requests;

    // Warga cuma boleh lihat pengajuannya sendiri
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
    const request = this.findRequest(id);
    if (!this.isStaff(user) && request.applicantId !== user.id) {
      throw new ForbiddenException('Anda tidak boleh melihat pengajuan orang lain.');
    }
    return request;
  }

  async create(user: User, body: CreateRequestInput) {
    if (!body.letterType || !body.purpose) {
      throw new BadRequestException('Jenis surat dan keperluan wajib diisi.');
    }

    const letterType = this.db.db.letterTypes.find(
      (item) => item.id === body.letterType && item.active,
    );
    if (!letterType) {
      throw new BadRequestException('Jenis surat tidak tersedia.');
    }

    const id = this.db.nextId('PGJ', this.db.db.requests);
    const now = new Date().toISOString();

    const request: LetterRequest = {
      id,
      letterType: body.letterType,
      applicantId: user.id,
      applicantName: user.name,
      nik: body.nik || user.nik || '',
      familyCard: body.familyCard || user.familyCard || '',
      address: body.address || user.address || '',
      phone: body.phone || user.phone || '',
      purpose: body.purpose.trim(),
      notes: body.notes || '',
      submittedAt: now,
      status: 'Menunggu Verifikasi',
      files: body.files || [],
      timeline: [
        {
          status: 'Menunggu Verifikasi',
          at: now,
          by: 'Sistem',
          note: 'Pengajuan diterima dan masuk antrean verifikasi.',
        },
      ],
    };

    this.db.db.requests.unshift(request);
    this.db.addNotification({
      audience: 'warga',
      userId: user.id,
      type: 'pengajuan',
      title: 'Pengajuan berhasil dikirim',
      body: `Pengajuan ${id} sedang menunggu verifikasi Staf Desa.`,
      link: `/warga/pengajuan/${id}`,
    });
    this.db.addNotification({
      audience: 'staf',
      type: 'pengajuan',
      title: 'Pengajuan baru menunggu verifikasi',
      body: `${user.name} mengajukan ${letterType.code}.`,
      link: `/pemerintah/layanan/${id}`,
    });
    await this.db.save();

    return request;
  }

  async verify(user: User, id: string, note?: string) {
    const request = this.findRequest(id);
    if (request.status !== 'Menunggu Verifikasi') {
      throw new BadRequestException('Pengajuan ini sudah tidak menunggu verifikasi.');
    }

    request.status = 'Terverifikasi';
    this.addTimeline(
      request,
      'Terverifikasi',
      user.name,
      note?.trim() || 'Berkas lengkap dan data kependudukan sesuai. Diteruskan ke Kepala Desa.',
    );

    this.db.addNotification({
      audience: 'kades',
      type: 'pengajuan',
      title: 'Surat menunggu tanda tangan',
      body: `${request.applicantName} — ${request.letterType.toUpperCase()} sudah terverifikasi.`,
      link: `/pemerintah/layanan/${id}`,
    });
    this.db.addNotification({
      audience: 'warga',
      userId: request.applicantId,
      type: 'pengajuan',
      title: 'Pengajuan telah diverifikasi',
      body: `Berkas ${id} sudah diperiksa Staf Desa dan diteruskan ke Kepala Desa.`,
      link: `/warga/pengajuan/${id}`,
    });
    await this.db.save();

    return request;
  }

  async requestRevision(user: User, id: string, note?: string) {
    if (!note || !note.trim()) {
      throw new BadRequestException('Catatan perbaikan wajib diisi.');
    }

    const request = this.findRequest(id);
    if (request.status !== 'Menunggu Verifikasi') {
      throw new BadRequestException('Pengajuan ini sudah tidak menunggu verifikasi.');
    }

    request.status = 'Perlu Perbaikan';
    this.addTimeline(request, 'Perlu Perbaikan', user.name, note.trim());

    this.db.addNotification({
      audience: 'warga',
      userId: request.applicantId,
      type: 'pengajuan',
      title: 'Pengajuan perlu diperbaiki',
      body: `Staf Desa meminta perbaikan berkas ${id}: ${note.trim()}`,
      link: `/warga/pengajuan/${id}`,
    });
    await this.db.save();

    return request;
  }

  async approve(user: User, id: string) {
    const request = this.findRequest(id);
    if (request.status !== 'Terverifikasi') {
      throw new BadRequestException('Hanya pengajuan terverifikasi yang bisa disetujui.');
    }

    const now = new Date().toISOString();
    request.status = 'Disetujui';
    request.signedAt = now;
    request.verificationCode = `DSK-${request.letterType.toUpperCase()}-${new Date().getFullYear()}-${id.split('-').pop()}`;
    this.addTimeline(
      request,
      'Disetujui',
      user.name,
      'Disetujui dan ditandatangani secara elektronik. Surat dapat diunduh warga.',
    );

    this.db.addNotification({
      audience: 'warga',
      userId: request.applicantId,
      type: 'pengajuan',
      title: 'Surat Anda sudah ditandatangani',
      body: `${request.letterType.toUpperCase()} dengan nomor ${id} sudah dapat diunduh.`,
      link: `/warga/pengajuan/${id}`,
    });
    this.db.addNotification({
      audience: 'staf',
      type: 'pengajuan',
      title: 'Surat telah ditandatangani',
      body: `${request.applicantName} — ${id} sudah disetujui Kepala Desa.`,
      link: `/pemerintah/layanan/${id}`,
    });
    await this.db.save();

    return request;
  }

  async reject(user: User, id: string, reason?: string) {
    if (!reason || !reason.trim()) {
      throw new BadRequestException('Alasan penolakan wajib diisi.');
    }

    const request = this.findRequest(id);
    if (!['Menunggu Verifikasi', 'Terverifikasi'].includes(request.status)) {
      throw new BadRequestException('Pengajuan ini tidak bisa ditolak.');
    }

    request.status = 'Ditolak';
    request.rejectionReason = reason.trim();
    this.addTimeline(request, 'Ditolak', user.name, reason.trim());

    this.db.addNotification({
      audience: 'warga',
      userId: request.applicantId,
      type: 'pengajuan',
      title: 'Pengajuan ditolak',
      body: `Pengajuan ${id} ditolak: ${reason.trim()}`,
      link: `/warga/pengajuan/${id}`,
    });
    await this.db.save();

    return request;
  }

  async resubmit(user: User, id: string, files?: Attachment[]) {
    const request = this.findRequest(id);
    if (request.applicantId !== user.id) {
      throw new ForbiddenException('Ini bukan pengajuan Anda.');
    }
    if (request.status !== 'Perlu Perbaikan') {
      throw new BadRequestException('Pengajuan ini tidak sedang menunggu perbaikan.');
    }

    request.status = 'Menunggu Verifikasi';
    if (files && files.length) request.files = files;
    this.addTimeline(
      request,
      'Menunggu Verifikasi',
      user.name,
      'Berkas perbaikan diunggah ulang dan masuk kembali ke antrean verifikasi.',
    );

    this.db.addNotification({
      audience: 'staf',
      type: 'pengajuan',
      title: 'Berkas perbaikan diunggah',
      body: `${request.applicantName} mengunggah ulang berkas untuk ${id}.`,
      link: `/pemerintah/layanan/${id}`,
    });
    await this.db.save();

    return request;
  }
}
