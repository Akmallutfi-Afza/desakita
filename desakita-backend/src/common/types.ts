export type Role = 'warga' | 'umkm' | 'staf' | 'kades' | 'admin';

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  address?: string;
  nik?: string;
  familyCard?: string;
  birthPlace?: string;
  birthDate?: string;
  gender?: string;
  occupation?: string;
  title?: string;
  businessId?: string;
  joinedAt: string;
}

export type SafeUser = Omit<User, 'passwordHash'>;

export interface Village {
  name: string;
  regency: string;
  province: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  whatsapp: string;
  stats: { population: number; families: number; umkm: number; aparatur: number };
  budgetYear: number;
  budgetTotal: number;
  budgetRealized: number;
  vision: string;
  mission: string[];
}

export interface LetterType {
  id: string;
  code: string;
  name: string;
  short: string;
  description: string;
  purpose: string;
  requirements: string[];
  estimation: string;
  fee: string;
  active: boolean;
  icon: string;
}

export interface TimelineItem {
  status: string;
  at: string;
  by: string;
  note: string;
}

export interface Attachment {
  name: string;
  size: number;
  type: string;
}

export interface LetterRequest {
  id: string;
  letterType: string;
  applicantId: string;
  applicantName: string;
  nik: string;
  familyCard: string;
  address: string;
  phone: string;
  purpose: string;
  notes?: string;
  submittedAt: string;
  status: string;
  files: Attachment[];
  timeline: TimelineItem[];
  signedAt?: string;
  verificationCode?: string;
  rejectionReason?: string;
}

export interface Report {
  id: string;
  title: string;
  category: string;
  location: string;
  description: string;
  submittedAt: string;
  applicantId: string;
  applicantName: string;
  anonymous: boolean;
  priority: string;
  status: string;
  unit: string;
  targetDate: string | null;
  attachments: Attachment[];
  timeline: TimelineItem[];
  response: string;
}

export interface News {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  author: string;
  image: string;
  readTime: string;
  views: number;
  featured: boolean;
  status: string;
  content: string;
}

export interface Agenda {
  id: string;
  date: string;
  time: string;
  endTime: string;
  title: string;
  category: string;
  location: string;
  description: string;
}

export interface BusinessHour {
  day: string;
  time: string;
}

export interface Business {
  id: string;
  slug: string;
  name: string;
  ownerId: string;
  ownerName: string;
  category: string;
  tagline: string;
  description: string;
  address: string;
  whatsapp: string;
  email: string;
  hours: BusinessHour[];
  image: string;
  cover: string;
  status: string;
  verifiedAt: string | null;
  updatedAt: string;
  established: string;
  employees: string;
  note: string;
}

export interface Product {
  id: string;
  businessId: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  unit?: string;
  sold: number;
  image: string;
  description: string;
  active: boolean;
  updatedAt: string;
}

export interface CatalogProduct {
  id: string;
  sourceProductId?: string;
  businessId: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  image: string;
  description: string;
  featured: boolean;
  updatedAt: string;
}

export interface Order {
  id: string;
  businessId: string;
  customer: string;
  phone: string;
  product: string;
  qty: number;
  total: number;
  status: string;
  date: string;
  note: string;
}

export interface ChatMessage {
  id: string;
  from: 'buyer' | 'seller';
  text: string;
  at: string;
}

export interface Chat {
  id: string;
  businessId: string;
  name: string;
  initials: string;
  product: string;
  unread: number;
  online: boolean;
  messages: ChatMessage[];
}

export interface BudgetCategory {
  id: string;
  label: string;
  anggaran: number;
  realisasi: number;
}

export interface BudgetLog {
  at: string;
  by: string;
  text: string;
}

export interface Budget {
  id: string;
  period: string;
  status: string;
  updatedAt: string;
  publishedAt?: string | null;
  totalPendapatan: number;
  totalBelanja: number;
  realisasiPendapatan: number;
  realisasiBelanja: number;
  pendapatan: BudgetCategory[];
  belanja: BudgetCategory[];
  logs: BudgetLog[];
}

export interface Resident {
  id: string;
  nik: string;
  name: string;
  gender: string;
  birthPlace: string;
  birthDate: string;
  address: string;
  familyCard: string;
  status: string;
  phone: string;
  occupation: string;
}

export interface Notification {
  id: string;
  audience: string;
  userId?: string;
  type: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  link: string;
}

export interface Database {
  village: Village;
  letterTypes: LetterType[];
  users: User[];
  requests: LetterRequest[];
  reports: Report[];
  news: News[];
  agendas: Agenda[];
  businesses: Business[];
  products: Product[];
  orders: Order[];
  chats: Chat[];
  budgets: Budget[];
  residents: Resident[];
  notifications: Notification[];
  catalogProducts: CatalogProduct[];
}
