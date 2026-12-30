import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DbService } from '../db/db.service';
import {
  Business,
  BusinessHour,
  CatalogProduct,
  Chat,
  Order,
  Product,
  User,
} from '../common/types';
import { slugify } from '../common/util';

const STAFF_ROLES = ['staf', 'kades', 'admin'];
const ORDER_STATUSES = [
  'Menunggu Pembayaran',
  'Diproses',
  'Dikirim',
  'Selesai',
  'Dibatalkan',
];

export interface CreateBusinessInput {
  name?: string;
  category?: string;
  tagline?: string;
  description?: string;
  address?: string;
  whatsapp?: string;
  email?: string;
  hours?: BusinessHour[];
  image?: string;
  cover?: string;
  established?: string;
  employees?: string;
}

export interface CreateProductInput {
  name?: string;
  category?: string;
  price?: number;
  stock?: number;
  unit?: string;
  image?: string;
  description?: string;
  active?: boolean;
}

@Injectable()
export class UmkmService {
  constructor(private db: DbService) {}

  private isStaff(user: User) {
    return STAFF_ROLES.includes(user.role);
  }

  private findMyBusiness(user: User): Business | null {
    return this.db.db.businesses.find((item) => item.ownerId === user.id) || null;
  }

  private requireMyBusiness(user: User): Business {
    const business = this.findMyBusiness(user);
    if (!business) {
      throw new NotFoundException('Profil usaha belum ada. Daftarkan usaha dulu.');
    }
    return business;
  }

  private requireOwnProduct(user: User, id: string) {
    const product = this.db.db.products.find((item) => item.id === id);
    if (!product) throw new NotFoundException('Produk tidak ditemukan.');

    const business = this.requireMyBusiness(user);
    if (product.businessId !== business.id) {
      throw new ForbiddenException('Produk ini bukan milik usaha Anda.');
    }
    return product;
  }

  private toCatalogProduct(product: Product): CatalogProduct {
    return {
      id: `cp-${product.id}`,
      sourceProductId: product.id,
      businessId: product.businessId,
      name: product.name,
      category: product.category,
      price: product.price,
      unit: product.unit || 'unit',
      image: product.image,
      description: product.description,
      featured: false,
      updatedAt: product.updatedAt,
    };
  }

  // Samakan data katalog publik dengan data produk terbaru
  private syncCatalog(product: Product) {
    const list = this.db.db.catalogProducts;
    const index = list.findIndex((item) => item.sourceProductId === product.id);

    if (product.active) {
      if (index >= 0) {
        list[index] = { ...this.toCatalogProduct(product), id: list[index].id };
      } else {
        list.unshift(this.toCatalogProduct(product));
      }
    } else if (index >= 0) {
      list.splice(index, 1);
    }
  }

  // ===== Profil usaha =====

  getMyBusiness(user: User) {
    return this.findMyBusiness(user);
  }

  listBusinesses(user: User, status?: string) {
    if (!this.isStaff(user)) {
      throw new ForbiddenException('Hanya perangkat desa yang boleh melihat semua UMKM.');
    }
    let list = this.db.db.businesses;
    if (status) list = list.filter((item) => item.status === status);
    return list;
  }

  async createBusiness(user: User, body: CreateBusinessInput) {
    if (this.findMyBusiness(user)) {
      throw new BadRequestException('Anda sudah punya profil usaha.');
    }
    if (!body.name || !body.name.trim()) {
      throw new BadRequestException('Nama usaha wajib diisi.');
    }

    const id = `b-${Date.now()}`;
    const now = new Date().toISOString();
    const business: Business = {
      id,
      slug: slugify(`${body.name}-${id}`),
      name: body.name.trim(),
      ownerId: user.id,
      ownerName: user.name,
      category: body.category || 'Belum ditentukan',
      tagline: body.tagline || 'Profil usaha baru di DesaKita',
      description: body.description || 'Lengkapi deskripsi usaha Anda agar warga mengenal produk yang dijual.',
      address: body.address || user.address || 'Desa Tanjung Beringin',
      whatsapp: body.whatsapp || user.phone || '',
      email: body.email || user.email,
      hours: body.hours || [
        { day: 'Senin–Sabtu', time: '08.00–17.00' },
        { day: 'Minggu', time: 'Libur' },
      ],
      image: body.image || '/images/umkm-market.jpg',
      cover: body.cover || '/images/umkm-market.jpg',
      status: 'Menunggu Verifikasi',
      verifiedAt: null,
      updatedAt: now,
      established: body.established || String(new Date().getFullYear()),
      employees: body.employees || '1 orang',
      note: '',
    };

    this.db.db.businesses.unshift(business);
    user.businessId = id;

    this.db.addNotification({
      audience: 'admin',
      type: 'umkm',
      title: 'Pengajuan UMKM baru',
      body: `${business.name} mendaftar dan menunggu verifikasi.`,
      link: `/pemerintah/umkm/${id}`,
    });
    await this.db.save();

    return business;
  }

  async updateBusiness(user: User, body: CreateBusinessInput) {
    const business = this.requireMyBusiness(user);
    const allowed: (keyof CreateBusinessInput)[] = [
      'name',
      'category',
      'tagline',
      'description',
      'address',
      'whatsapp',
      'email',
      'hours',
      'image',
      'cover',
      'established',
      'employees',
    ];

    const changes: Partial<Business> = {};
    for (const key of allowed) {
      if (body[key] !== undefined) {
        Object.assign(changes, { [key]: body[key] });
      }
    }
    Object.assign(business, changes, { updatedAt: new Date().toISOString() });
    await this.db.save();

    return business;
  }

  async verifyBusiness(user: User, id: string, body: { approve?: boolean; note?: string }) {
    const business = this.db.db.businesses.find((item) => item.id === id);
    if (!business) throw new NotFoundException('UMKM tidak ditemukan.');

    const approve = Boolean(body?.approve);
    const note = body?.note?.trim() || '';

    business.status = approve ? 'Terverifikasi' : 'Ditolak';
    business.note = note;
    business.verifiedAt = approve ? new Date().toISOString() : null;

    this.db.addNotification({
      audience: 'umkm',
      userId: business.ownerId,
      type: 'umkm',
      title: approve ? 'Usaha Anda telah diverifikasi' : 'Pengajuan usaha perlu diperbaiki',
      body: approve
        ? `${business.name} sudah tampil di katalog publik DesaKita.`
        : `Pengajuan ${business.name} ditolak: ${note}`,
      link: '/umkm/profil',
    });
    await this.db.save();

    return business;
  }

  // ===== Produk =====

  listProducts(user: User, businessId?: string) {
    if (this.isStaff(user)) {
      return businessId
        ? this.db.db.products.filter((item) => item.businessId === businessId)
        : this.db.db.products;
    }
    const business = this.requireMyBusiness(user);
    return this.db.db.products.filter((item) => item.businessId === business.id);
  }

  async createProduct(user: User, body: CreateProductInput) {
    if (!body.name || body.price === undefined || body.price === null) {
      throw new BadRequestException('Nama produk dan harga wajib diisi.');
    }
    if (Number(body.price) < 0) {
      throw new BadRequestException('Harga tidak boleh minus.');
    }

    const business = this.requireMyBusiness(user);
    const product: Product = {
      id: `p-${Date.now()}`,
      businessId: business.id,
      name: body.name.trim(),
      category: body.category || 'Lainnya',
      price: Number(body.price),
      stock: Number(body.stock) || 0,
      unit: body.unit || 'unit',
      sold: 0,
      image: body.image || '/images/umkm-market.jpg',
      description: body.description || '',
      active: body.active ?? true,
      updatedAt: new Date().toISOString(),
    };

    this.db.db.products.unshift(product);
    if (product.active) {
      this.db.db.catalogProducts.unshift(this.toCatalogProduct(product));
    }
    await this.db.save();

    return product;
  }

  async updateProduct(user: User, id: string, body: CreateProductInput) {
    const product = this.requireOwnProduct(user, id);
    const allowed: (keyof CreateProductInput)[] = [
      'name',
      'category',
      'price',
      'stock',
      'unit',
      'image',
      'description',
      'active',
    ];

    const changes: Partial<Product> = {};
    for (const key of allowed) {
      if (body[key] !== undefined) {
        Object.assign(changes, { [key]: body[key] });
      }
    }
    Object.assign(product, changes, { updatedAt: new Date().toISOString() });
    this.syncCatalog(product);
    await this.db.save();

    return product;
  }

  async toggleProduct(user: User, id: string) {
    const product = this.requireOwnProduct(user, id);
    product.active = !product.active;
    product.updatedAt = new Date().toISOString();
    this.syncCatalog(product);
    await this.db.save();

    return product;
  }

  // ===== Pesanan =====

  listOrders(user: User) {
    if (this.isStaff(user)) {
      return [...this.db.db.orders].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
    }

    const business = this.requireMyBusiness(user);
    return this.db.db.orders
      .filter((item) => item.businessId === business.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async updateOrderStatus(user: User, id: string, status?: string) {
    if (!status || !ORDER_STATUSES.includes(status)) {
      throw new BadRequestException(`Status harus salah satu dari: ${ORDER_STATUSES.join(', ')}`);
    }

    const order = this.db.db.orders.find((item) => item.id === id);
    if (!order) throw new NotFoundException('Pesanan tidak ditemukan.');

    if (!this.isStaff(user)) {
      const business = this.requireMyBusiness(user);
      if (order.businessId !== business.id) {
        throw new ForbiddenException('Pesanan ini bukan milik usaha Anda.');
      }
    }

    order.status = status;
    await this.db.save();

    return order;
  }

  // ===== Chat / Pesan =====

  private requireOwnChat(user: User, chatId: string): Chat {
    const chat = this.db.db.chats.find((item) => item.id === chatId);
    if (!chat) throw new NotFoundException('Percakapan tidak ditemukan.');

    if (!this.isStaff(user)) {
      const business = this.requireMyBusiness(user);
      if (chat.businessId !== business.id) {
        throw new ForbiddenException('Percakapan ini bukan milik usaha Anda.');
      }
    }
    return chat;
  }

  listChats(user: User) {
    if (this.isStaff(user)) return this.db.db.chats;
    const business = this.requireMyBusiness(user);
    return this.db.db.chats.filter((item) => item.businessId === business.id);
  }

  async sendMessage(user: User, chatId: string, text?: string) {
    if (!text || !text.trim()) {
      throw new BadRequestException('Pesan tidak boleh kosong.');
    }

    const chat = this.requireOwnChat(user, chatId);
    chat.messages.push({
      id: `m-${Date.now()}`,
      from: 'seller',
      text: text.trim(),
      at: new Date().toISOString(),
    });
    chat.unread = 0;
    await this.db.save();

    return chat;
  }

  async markChatRead(user: User, chatId: string) {
    const chat = this.requireOwnChat(user, chatId);
    chat.unread = 0;
    await this.db.save();

    return chat;
  }
}
