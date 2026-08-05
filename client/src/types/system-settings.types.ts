export interface SystemSetting {
  id: string;
  companyName: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  npwp: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  bankName: string | null;
  bankAccountNo: string | null;
  bankAccountName: string | null;
  invoiceNotes: string | null;
  websiteUrl: string | null;
  instagramUrl: string | null;
  updatedAt: string;
}

export interface UpdateSystemSettingRequest {
  companyName?: string;
  npwp?: string;
  phone?: string;
  email?: string;
  address?: string;
  bankName?: string;
  bankAccountNo?: string;
  bankAccountName?: string;
  invoiceNotes?: string;
  websiteUrl?: string;
  instagramUrl?: string;
}
