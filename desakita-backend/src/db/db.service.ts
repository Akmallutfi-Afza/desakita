import { Injectable, OnModuleInit } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { Database, Notification, User } from '../common/types';

const DATA_DIR = join(process.cwd(), 'data');
const DB_FILE = join(DATA_DIR, 'db.json');
const SEED_FILE = join(DATA_DIR, 'seed.json');

@Injectable()
export class DbService implements OnModuleInit {
  // Semua data disimpan di memori, lalu ditulis ulang ke file JSON setiap ada perubahan.
  db: Database;

  onModuleInit() {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

    // Pertama kali jalan, salin data contoh ke db.json
    if (!existsSync(DB_FILE)) {
      writeFileSync(DB_FILE, readFileSync(SEED_FILE, 'utf8'));
    }

    this.db = JSON.parse(readFileSync(DB_FILE, 'utf8')) as Database;
  }

  save() {
    writeFileSync(DB_FILE, JSON.stringify(this.db, null, 2));
  }

  reset() {
    const fresh = JSON.parse(readFileSync(SEED_FILE, 'utf8')) as Database;

    // Akun yang sudah didaftarkan tetap disimpan, hanya data desa yang direset
    const seedIds = new Set(fresh.users.map((user) => user.id));
    const registered = this.db.users.filter((user) => !seedIds.has(user.id));
    fresh.users = [...fresh.users, ...registered];

    this.db = fresh;
    this.save();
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
