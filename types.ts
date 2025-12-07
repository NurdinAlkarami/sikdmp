export type Page = 'dashboard' | 'members' | 'savings' | 'loans' | 'accounting' | 'reports' | 'structure' | 'settings' | 'businessUnits';

export interface Member {
  id: string;
  memberNumber: string;
  nik: string;
  kk: string;
  name: string;
  birthPlace: string;
  birthDate: string;
  gender: 'Laki-laki' | 'Perempuan';
  address: string;
  dusun: string;
  rt: string;
  phone: string;
  joinDate: string;
  photo: string; // Base64 string or URL
  isActive: boolean;
}

export interface SavingsProduct {
  id: string;
  name: string;
  isFixed?: boolean;
  amount?: number; // Target for Pokok, Monthly fee for Wajib
}

export interface Transaction {
  id: string;
  date: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  officer: string;
  balanceAfter: number;
  notes?: string;
}

export interface Account {
  code: string;
  name: string;
  type: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
  normalBalance: 'Debit' | 'Credit';
}

export interface GeneralJournalEntry {
    accountCode: string;
    debit: number;
    credit: number;
}
export interface GeneralTransaction {
  id: string;
  date: string; // ISO string
  description: string;
  entries: GeneralJournalEntry[];
  businessUnitId?: string;
}


export interface SavingsAccount {
  memberId: string;
  productId: string;
  balance: number;
  transactions: Transaction[];
  targetAmount?: number;
  paidMonths?: string[]; // e.g., ['2024-01', '2024-02']
}

export interface LoanProduct {
  id: string;
  name: string;
  interestRate: number; // yearly percentage
  tenor: number; // in months
  adminFee: number; // fixed amount
  maxAmount: number;
}

export interface PaymentInstallment {
  installmentNumber: number;
  dueDate: string;
  principal: number;
  interest: number;
  total: number;
  status: 'Lunas' | 'Belum Lunas';
  paymentDate?: string;
}

export interface LoanAccount {
  id: string;
  memberId: string;
  productId: string;
  principal: number;
  startDate: string;
  remainingPrincipal: number;
  installments: PaymentInstallment[];
}


export interface Dusun {
  id: string;
  name: string;
  rts: string[];
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
}

export interface QrisSettings {
  imageUrl: string; // Base64 string or URL
  providerText: string;
}

export interface BusinessUnit {
  id: string;
  name: string;
  description: string;
  managerName: string;
}

export interface Employee {
  id: string;
  name: string;
  position: string;
  businessUnitId: string;
}