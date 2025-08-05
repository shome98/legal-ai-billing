// Core invoice data types and interfaces

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  discount: number;
  total: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  taxId?: string;
  phone?: string;
  website?: string;
}

export interface Company {
  id: string;
  name: string;
  logo?: string;
  email: string;
  phone: string;
  website?: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  taxId?: string;
  registrationNumber?: string;
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    routingNumber: string;
    iban?: string;
    swift?: string;
  };
}

export interface Tax {
  id: string;
  name: string;
  rate: number;
  type: 'percentage' | 'fixed';
  jurisdiction: string;
}

export interface InvoiceSettings {
  currency: string;
  dateFormat: string;
  numberFormat: string;
  defaultPaymentTerms: number;
  defaultLateFee: number;
  autoNumbering: boolean;
  prefix: string;
  nextNumber: number;
}

export interface LegalCompliance {
  jurisdiction: string;
  requiredFields: string[];
  taxRequirements: Tax[];
  disclaimers: string[];
  retentionPeriod: number;
  digitalSignatureRequired: boolean;
}

export type InvoiceStatus = 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'cancelled';

export interface Invoice {
  id: string;
  number: string;
  status: InvoiceStatus;
  createdAt: Date;
  updatedAt: Date;
  dueDate: Date;
  issuedDate: Date;
  
  // Parties
  company: Company;
  customer: Customer;
  
  // Items and calculations
  lineItems: LineItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
  amountPaid: number;
  amountDue: number;
  
  // Settings
  currency: string;
  paymentTerms: number;
  notes?: string;
  termsAndConditions?: string;
  
  // Template and design
  templateId?: string;
  customStyling?: {
    primaryColor: string;
    accentColor: string;
    fontFamily: string;
    logoPosition: 'left' | 'center' | 'right';
  };
  
  // Legal compliance
  legalCompliance?: LegalCompliance;
  digitalSignature?: string;
  
  // AI enhancements
  aiEnhanced: boolean;
  originalDescription?: string;
  enhancedFields?: string[];
}

export interface InvoiceTemplate {
  id: string;
  name: string;
  description: string;
  preview: string;
  layout: 'modern' | 'classic' | 'minimal' | 'corporate';
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
  };
  customCss?: string;
  isCustom: boolean;
  createdAt: Date;
}

export interface OpenRouterResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface AIEnhancementRequest {
  type: 'enhance_description' | 'generate_invoice' | 'improve_content' | 'translate' | 'categorize';
  content: string;
  context?: {
    industry?: string;
    language?: string;
    tone?: 'professional' | 'friendly' | 'formal';
  };
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  amount: number;
  date: Date;
  method: 'cash' | 'check' | 'bank_transfer' | 'credit_card' | 'paypal' | 'other';
  reference?: string;
  notes?: string;
}

export interface InvoiceAnalytics {
  totalInvoices: number;
  totalRevenue: number;
  averageInvoiceAmount: number;
  paidInvoices: number;
  overdueInvoices: number;
  paymentRate: number;
  averagePaymentTime: number;
  topCustomers: Array<{
    customer: Customer;
    totalAmount: number;
    invoiceCount: number;
  }>;
}

// Utility types for form handling
export type InvoiceFormData = Omit<Invoice, 'id' | 'createdAt' | 'updatedAt' | 'subtotal' | 'taxAmount' | 'total' | 'amountDue'>;
export type LineItemFormData = Omit<LineItem, 'id' | 'total'>;
export type CustomerFormData = Omit<Customer, 'id'>;
export type CompanyFormData = Omit<Company, 'id'>;