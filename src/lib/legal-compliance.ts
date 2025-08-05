// Legal compliance utilities for different jurisdictions

import type { LegalCompliance, Tax, Invoice } from '@/types/invoice';

export const JURISDICTIONS = {
  US: 'United States',
  CA: 'Canada',
  UK: 'United Kingdom',
  EU: 'European Union',
  AU: 'Australia',
  IN: 'India',
  SG: 'Singapore',
  DE: 'Germany',
  FR: 'France',
  IT: 'Italy',
  ES: 'Spain',
  NL: 'Netherlands',
  BR: 'Brazil',
  MX: 'Mexico',
  JP: 'Japan'
} as const;

export type JurisdictionCode = keyof typeof JURISDICTIONS;

// Legal requirements by jurisdiction
export const LEGAL_REQUIREMENTS: Record<JurisdictionCode, LegalCompliance> = {
  US: {
    jurisdiction: 'United States',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'due_date',
      'seller_name',
      'seller_address',
      'buyer_name',
      'buyer_address',
      'description',
      'amount',
      'tax_amount'
    ],
    taxRequirements: [
      { id: 'sales_tax', name: 'Sales Tax', rate: 0, type: 'percentage', jurisdiction: 'US' }
    ],
    disclaimers: [
      'Payment terms: Net 30 days unless otherwise specified',
      'Late payment may incur additional charges'
    ],
    retentionPeriod: 7, // years
    digitalSignatureRequired: false
  },
  
  CA: {
    jurisdiction: 'Canada',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'buyer_name',
      'buyer_address',
      'description',
      'amount',
      'gst_hst',
      'pst_qst'
    ],
    taxRequirements: [
      { id: 'gst', name: 'GST', rate: 5, type: 'percentage', jurisdiction: 'CA' },
      { id: 'pst', name: 'PST', rate: 0, type: 'percentage', jurisdiction: 'CA' }
    ],
    disclaimers: [
      'GST/HST Registration Number required for tax-exempt status',
      'Payment terms as agreed upon'
    ],
    retentionPeriod: 6,
    digitalSignatureRequired: false
  },
  
  UK: {
    jurisdiction: 'United Kingdom',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'buyer_name',
      'buyer_address',
      'description',
      'net_amount',
      'vat_amount',
      'total_amount',
      'vat_registration'
    ],
    taxRequirements: [
      { id: 'vat', name: 'VAT', rate: 20, type: 'percentage', jurisdiction: 'UK' }
    ],
    disclaimers: [
      'VAT Registration Number: [Required if VAT registered]',
      'Payment terms: 30 days from invoice date'
    ],
    retentionPeriod: 6,
    digitalSignatureRequired: false
  },
  
  EU: {
    jurisdiction: 'European Union',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'seller_vat',
      'buyer_name',
      'buyer_address',
      'buyer_vat',
      'description',
      'net_amount',
      'vat_rate',
      'vat_amount',
      'total_amount'
    ],
    taxRequirements: [
      { id: 'vat', name: 'VAT', rate: 21, type: 'percentage', jurisdiction: 'EU' }
    ],
    disclaimers: [
      'VAT reverse charge may apply for B2B transactions',
      'Invoice issued in accordance with EU VAT Directive'
    ],
    retentionPeriod: 10,
    digitalSignatureRequired: false
  },
  
  AU: {
    jurisdiction: 'Australia',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'seller_abn',
      'buyer_name',
      'description',
      'amount',
      'gst_amount'
    ],
    taxRequirements: [
      { id: 'gst', name: 'GST', rate: 10, type: 'percentage', jurisdiction: 'AU' }
    ],
    disclaimers: [
      'ABN: [Australian Business Number required]',
      'GST included where applicable'
    ],
    retentionPeriod: 5,
    digitalSignatureRequired: false
  },
  
  DE: {
    jurisdiction: 'Germany',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'seller_tax_number',
      'buyer_name',
      'buyer_address',
      'description',
      'net_amount',
      'vat_rate',
      'vat_amount',
      'total_amount'
    ],
    taxRequirements: [
      { id: 'vat', name: 'Mehrwertsteuer (MwSt.)', rate: 19, type: 'percentage', jurisdiction: 'DE' }
    ],
    disclaimers: [
      'Steuernummer: [Tax number required]',
      'Zahlungsbedingungen: 14 Tage netto'
    ],
    retentionPeriod: 10,
    digitalSignatureRequired: false
  },
  
  // Add more jurisdictions with their specific requirements
  IN: {
    jurisdiction: 'India',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'seller_gstin',
      'buyer_name',
      'buyer_address',
      'buyer_gstin',
      'place_of_supply',
      'description',
      'hsn_sac',
      'taxable_value',
      'gst_rate',
      'gst_amount',
      'total_amount'
    ],
    taxRequirements: [
      { id: 'cgst', name: 'CGST', rate: 9, type: 'percentage', jurisdiction: 'IN' },
      { id: 'sgst', name: 'SGST', rate: 9, type: 'percentage', jurisdiction: 'IN' },
      { id: 'igst', name: 'IGST', rate: 18, type: 'percentage', jurisdiction: 'IN' }
    ],
    disclaimers: [
      'GSTIN: [Goods and Services Tax Identification Number]',
      'Subject to [City] jurisdiction'
    ],
    retentionPeriod: 8,
    digitalSignatureRequired: true
  },
  
  SG: {
    jurisdiction: 'Singapore',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'seller_uen',
      'buyer_name',
      'description',
      'amount',
      'gst_amount'
    ],
    taxRequirements: [
      { id: 'gst', name: 'GST', rate: 8, type: 'percentage', jurisdiction: 'SG' }
    ],
    disclaimers: [
      'UEN: [Unique Entity Number]',
      'GST Reg No: [if applicable]'
    ],
    retentionPeriod: 5,
    digitalSignatureRequired: false
  },
  
  FR: {
    jurisdiction: 'France',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'seller_siret',
      'buyer_name',
      'buyer_address',
      'description',
      'net_amount',
      'vat_rate',
      'vat_amount',
      'total_amount'
    ],
    taxRequirements: [
      { id: 'tva', name: 'TVA', rate: 20, type: 'percentage', jurisdiction: 'FR' }
    ],
    disclaimers: [
      'SIRET: [Required business registration number]',
      'TVA non applicable, art. 293 B du CGI (if exempt)'
    ],
    retentionPeriod: 10,
    digitalSignatureRequired: false
  },
  
  IT: {
    jurisdiction: 'Italy',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'seller_vat',
      'buyer_name',
      'buyer_address',
      'description',
      'net_amount',
      'vat_rate',
      'vat_amount',
      'total_amount'
    ],
    taxRequirements: [
      { id: 'iva', name: 'IVA', rate: 22, type: 'percentage', jurisdiction: 'IT' }
    ],
    disclaimers: [
      'Partita IVA: [VAT registration number]',
      'Fattura emessa secondo normativa italiana'
    ],
    retentionPeriod: 10,
    digitalSignatureRequired: true
  },
  
  ES: {
    jurisdiction: 'Spain',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'seller_nif',
      'buyer_name',
      'buyer_address',
      'description',
      'base_imponible',
      'iva_rate',
      'iva_amount',
      'total_amount'
    ],
    taxRequirements: [
      { id: 'iva', name: 'IVA', rate: 21, type: 'percentage', jurisdiction: 'ES' }
    ],
    disclaimers: [
      'NIF/CIF: [Tax identification number]',
      'Factura sujeta a IVA'
    ],
    retentionPeriod: 6,
    digitalSignatureRequired: false
  },
  
  NL: {
    jurisdiction: 'Netherlands',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'seller_kvk',
      'buyer_name',
      'buyer_address',
      'description',
      'net_amount',
      'btw_rate',
      'btw_amount',
      'total_amount'
    ],
    taxRequirements: [
      { id: 'btw', name: 'BTW', rate: 21, type: 'percentage', jurisdiction: 'NL' }
    ],
    disclaimers: [
      'KvK nummer: [Chamber of Commerce number]',
      'BTW nummer: [VAT number if applicable]'
    ],
    retentionPeriod: 7,
    digitalSignatureRequired: false
  },
  
  BR: {
    jurisdiction: 'Brazil',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'seller_cnpj',
      'buyer_name',
      'buyer_address',
      'description',
      'net_amount',
      'tax_amount',
      'total_amount'
    ],
    taxRequirements: [
      { id: 'icms', name: 'ICMS', rate: 18, type: 'percentage', jurisdiction: 'BR' },
      { id: 'pis', name: 'PIS', rate: 1.65, type: 'percentage', jurisdiction: 'BR' },
      { id: 'cofins', name: 'COFINS', rate: 7.6, type: 'percentage', jurisdiction: 'BR' }
    ],
    disclaimers: [
      'CNPJ: [Required for businesses]',
      'Nota Fiscal conforme legislação brasileira'
    ],
    retentionPeriod: 5,
    digitalSignatureRequired: true
  },
  
  MX: {
    jurisdiction: 'Mexico',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'seller_rfc',
      'buyer_name',
      'buyer_address',
      'buyer_rfc',
      'description',
      'subtotal',
      'iva_amount',
      'total_amount'
    ],
    taxRequirements: [
      { id: 'iva', name: 'IVA', rate: 16, type: 'percentage', jurisdiction: 'MX' }
    ],
    disclaimers: [
      'RFC: [Registro Federal de Contribuyentes]',
      'Factura fiscal digital'
    ],
    retentionPeriod: 10,
    digitalSignatureRequired: true
  },
  
  JP: {
    jurisdiction: 'Japan',
    requiredFields: [
      'invoice_number',
      'issue_date',
      'seller_name',
      'seller_address',
      'buyer_name',
      'buyer_address',
      'description',
      'amount',
      'consumption_tax'
    ],
    taxRequirements: [
      { id: 'consumption_tax', name: 'Consumption Tax', rate: 10, type: 'percentage', jurisdiction: 'JP' }
    ],
    disclaimers: [
      '消費税込み (Consumption tax included)',
      '適格請求書 (Qualified Invoice)'
    ],
    retentionPeriod: 7,
    digitalSignatureRequired: false
  }
};

// Validation functions
export function validateInvoiceCompliance(invoice: Invoice, jurisdiction: JurisdictionCode): {
  isCompliant: boolean;
  missingFields: string[];
  warnings: string[];
} {
  const requirements = LEGAL_REQUIREMENTS[jurisdiction];
  const missingFields: string[] = [];
  const warnings: string[] = [];

  // Check required fields (simplified validation)
  if (!invoice.number) missingFields.push('Invoice Number');
  if (!invoice.issuedDate) missingFields.push('Issue Date');
  if (!invoice.dueDate) missingFields.push('Due Date');
  if (!invoice.company.name) missingFields.push('Seller Name');
  if (!invoice.company.address.street) missingFields.push('Seller Address');
  if (!invoice.customer.name) missingFields.push('Buyer Name');
  if (!invoice.customer.address.street) missingFields.push('Buyer Address');

  // Check tax-specific requirements
  if (requirements.taxRequirements.length > 0 && invoice.taxAmount === 0) {
    warnings.push('Tax amount is zero - verify if tax-exempt status applies');
  }

  // Check for specific jurisdiction requirements
  switch (jurisdiction) {
    case 'EU':
    case 'DE':
    case 'FR':
    case 'IT':
    case 'ES':
    case 'NL':
      if (!invoice.company.taxId) missingFields.push('VAT Registration Number');
      break;
    case 'UK':
      if (!invoice.company.taxId) warnings.push('VAT Registration Number recommended for VAT-registered businesses');
      break;
    case 'IN':
      if (!invoice.company.taxId) missingFields.push('GSTIN');
      if (!invoice.customer.taxId) warnings.push('Customer GSTIN recommended for B2B transactions');
      break;
    case 'AU':
      if (!invoice.company.registrationNumber) missingFields.push('ABN (Australian Business Number)');
      break;
  }

  return {
    isCompliant: missingFields.length === 0,
    missingFields,
    warnings
  };
}

export function getTaxRatesForJurisdiction(jurisdiction: JurisdictionCode): Tax[] {
  return LEGAL_REQUIREMENTS[jurisdiction]?.taxRequirements || [];
}

export function getRequiredDisclaimers(jurisdiction: JurisdictionCode): string[] {
  return LEGAL_REQUIREMENTS[jurisdiction]?.disclaimers || [];
}

export function isDigitalSignatureRequired(jurisdiction: JurisdictionCode): boolean {
  return LEGAL_REQUIREMENTS[jurisdiction]?.digitalSignatureRequired || false;
}

export function getRetentionPeriod(jurisdiction: JurisdictionCode): number {
  return LEGAL_REQUIREMENTS[jurisdiction]?.retentionPeriod || 7;
}