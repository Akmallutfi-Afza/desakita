import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { DbService } from '../db/db.service';
import { Role, SafeUser, User } from '../common/types';
import { slugify } from '../common/util';

export interface LoginInput {
  email?: string;
  password?: string;
}

export interface RegisterInput {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
  phone?: string;
  address?: string;
  nik?: string;
  familyCard?: string;
  birthPlace?: string;
  birthDate?: string;
  gender?: string;
  occupation?: string;
  businessName?: string;
  title?: string;
}

export interface UpdateProfileInput {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  nik?: string;
  familyCard?: string;
  birthPlace?: string;
  birthDate?: string;
  gender?: string;
  occupation?: string;
}

@Injectable()
export class AuthService {
  constructor(private db: DbService, private jwt: JwtService) {}

  private sanitize(user: User): SafeUser {
    const { passwordHash, ...safe } = user;
    return safe;
  }

  private async makeToken(user: User) {
    return this.jwt.signAsync({ sub: user.id, role: user.role });
  }

  async login(body: LoginInput) {
    if (!body.email || !body.password) {
      throw new BadRequestException('Email dan kata sandi wajib diisi.');
    }

    const email = body.email.trim().toLowerCase();
    const user = this.db.db.users.find(
      (item) => item.email.toLowerCase() === email,
    );

    if (!user || !bcrypt.compareSync(body.password, user.passwordHash)) {
      throw new UnauthorizedException(
        'Email atau kata sandi tidak sesuai. Periksa kembali data Anda.',
      );
    }

    return { token: await this.makeToken(user), user: this.sanitize(user) };
  }

  async register(body: RegisterInput) {
    if (!body.name || !body.email || !body.password) {
      throw new BadRequestException('Nama, email, dan kata sandi wajib diisi.');
    }
    if (body.password.length < 6) {
      throw new BadRequestException('Kata sandi minimal 6 karakter.');
    }

    const email = body.email.trim().toLowerCase();
    const sudahAda = this.db.db.users.some(
      (item) => item.email.toLowerCase() === email,
    );
    if (sudahAda) {
      throw new BadRequestException('Email sudah terdaftar. Silakan masuk.');
    }

    // Role yang boleh daftar sendiri cuma warga dan umkm
    const role: Role = body.role === 'umkm' ? 'umkm' : 'warga';
    const now = new Date().toISOString();

    const user: User = {
      id: `u-${Date.now()}`,
      role,
      name: body.name.trim(),
      email,
      passwordHash: bcrypt.hashSync(body.password, 10),
      phone: body.phone || '',
      address: body.address || '',
      nik: body.nik || '',
      familyCard: body.familyCard || '',
      birthPlace: body.birthPlace || '',
      birthDate: body.birthDate || '',
      gender: body.gender || '',
      occupation: body.occupation || (role === 'umkm' ? 'Pelaku UMKM' : 'Warga Desa'),
      title: body.title || (role === 'umkm' ? 'Pelaku UMKM' : 'Warga Desa'),
      joinedAt: now,
    };

    this.db.db.users.push(user);

    // Kalau daftar sebagai UMKM, langsung buatkan profil usaha yang masih menunggu verifikasi
    if (role === 'umkm') {
      const businessId = `b-${Date.now()}`;
      const name = body.businessName?.trim() || `Usaha ${user.name}`;
      this.db.db.businesses.unshift({
        id: businessId,
        slug: slugify(`${name}-${businessId}`),
        name,
        ownerId: user.id,
        ownerName: user.name,
        category: 'Belum ditentukan',
        tagline: 'Profil usaha baru di DesaKita',
        description: 'Lengkapi deskripsi usaha Anda agar warga mengenal produk yang dijual.',
        address: user.address || 'Desa Tanjung Beringin',
        whatsapp: user.phone || '',
        email: user.email,
        hours: [
          { day: 'Senin–Sabtu', time: '08.00–17.00' },
          { day: 'Minggu', time: 'Libur' },
        ],
        image: '/images/umkm-market.jpg',
        cover: '/images/umkm-market.jpg',
        status: 'Menunggu Verifikasi',
        verifiedAt: null,
        updatedAt: now,
        established: String(new Date().getFullYear()),
        employees: '1 orang',
        note: '',
      });
      user.businessId = businessId;

      this.db.addNotification({
        audience: 'admin',
        type: 'umkm',
        title: 'Pengajuan UMKM baru',
        body: `${name} mendaftar dan menunggu verifikasi.`,
        link: `/pemerintah/umkm/${businessId}`,
      });
    }

    await this.db.save();

    return { token: await this.makeToken(user), user: this.sanitize(user) };
  }

  async updateProfile(user: User, body: UpdateProfileInput) {
    if (body.email !== undefined) {
      const email = body.email.trim().toLowerCase();
      if (!email) throw new BadRequestException('Email wajib diisi.');
      const dipakai = this.db.db.users.some(
        (item) => item.id !== user.id && item.email.toLowerCase() === email,
      );
      if (dipakai) throw new BadRequestException('Email sudah dipakai akun lain.');
      user.email = email;
    }

    const fields: (keyof UpdateProfileInput)[] = [
      'name',
      'phone',
      'address',
      'nik',
      'familyCard',
      'birthPlace',
      'birthDate',
      'gender',
      'occupation',
    ];

    for (const key of fields) {
      if (body[key] !== undefined) {
        user[key] = String(body[key]);
      }
    }

    await this.db.save();
    return this.sanitize(user);
  }

  me(user: User) {
    return this.sanitize(user);
  }
}
