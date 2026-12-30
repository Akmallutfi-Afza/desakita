import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { Database, Notification, User } from '../common/types';

const DATA_DIR = join(process.cwd(), 'data');
const DB_FILE = join(DATA_DIR, 'db.json');
const SEED_FILE = join(DATA_DIR, 'seed.json');
const TABLE = 'desakita_state';

@Injectable()
export class DbService implements OnModuleInit {
  // Semua data disimpan di memori, lalu ditulis ulang setiap ada perubahan.
  db: Database;

  private supabase: SupabaseClient | null = null;
  private readonly logger = new Logger('DbService');

  async onModuleInit() {
    const url = process.env.SUPABASE_URL;
    const key =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    // Kalau env Supabase diisi, data disimpan di database (dipakai saat deploy Vercel).
    // Kalau tidak, data disimpan di file data/db.json (untuk development lokal).
    if (url && key) {
      this.supabase = createClient(url, key, {
        auth: { persistSession: false },
      });
      await this.loadFromSupabase();
      this.logger.log('Data disimpan di Supabase (tabel desakita_state).');
    } else {
      this.loadFromFile();
    }
  }

  private readSeed(): Database {
    return JSON.parse(readFileSync(SEED_FILE, 'utf8')) as Database;
  }

  private loadFromFile() {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

    // Pertama kali jalan, salin data contoh ke db.json
    if (!existsSync(DB_FILE)) {
      writeFileSync(DB_FILE, readFileSync(SEED_FILE, 'utf8'));
    }

    this.db = JSON.parse(readFileSync(DB_FILE, 'utf8')) as Database;
  }

  private async loadFromSupabase() {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select('data')
      .eq('id', 'db')
      .limit(1);

    if (error) {
      throw new Error(
        `Gagal mengambil data dari Supabase: ${error.message}. Pastikan tabel ${TABLE} sudah dibuat.`,
      );
    }

    const row = data && data[0];
    if (row && row.data) {
      this.db = row.data as Database;
      return;
    }

    // Pertama kali jalan: simpan data contoh ke Supabase
    this.db = this.readSeed();
    await this.save();
    this.logger.log('Data contoh berhasil disimpan ke Supabase.');
  }

  async save() {
    if (this.supabase) {
      const { error } = await this.supabase.from(TABLE).upsert({
        id: 'db',
        data: this.db,
        updated_at: new Date().toISOString(),
      });
      if (error) {
        throw new Error(`Gagal menyimpan data ke Supabase: ${error.message}`);
      }
      return;
    }

    writeFileSync(DB_FILE, JSON.stringify(this.db, null, 2));
  }

  async reset() {
    const fresh = this.readSeed();

    // Akun yang sudah didaftarkan tetap disimpan, hanya data desa yang direset
    const seedIds = new Set(fresh.users.map((user) => user.id));
    const registered = this.db.users.filter((user) => !seedIds.has(user.id));
    fresh.users = [...fresh.users, ...registered];

    this.db = fresh;
    await this.save();
  }

  findUser(id: string): User | undefined {
    return this.db.users.find((user) => user.id === id);
  }

  // Format ID: PGJ-2026-0153 (prefix-tahun-urutan)
  nextId(prefix: string, list: { id?: string }[]) {
    const year = new Date().getFullYear();
    const numbers = list
      .map((item) => {
        const match = String(item.id || '').match(/(\d+)$/);
        return match ? Number(match[1]) : 0;
      })
      .filter((n) => n < 10000);
    const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
    return `${prefix}-${year}-${String(next).padStart(4, '0')}`;
  }

  addNotification(payload: Partial<Notification> & { audience: string; title: string; body: string }) {
    const notification: Notification = {
      id: `ntf-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
      read: false,
      at: new Date().toISOString(),
      type: 'umum',
      link: '/',
      ...payload,
    };
    this.db.notifications.unshift(notification);
    return notification;
  }
}
