import { useState } from 'react';
import { Header } from './layout/Header';
import { Dashboard } from './dashboard/Dashboard';
import { InvoiceBuilder } from './invoices/InvoiceBuilder';
import { InvoicePreview } from './invoices/InvoicePreview';
import { SettingsPage } from './settings/SettingsPage';
import type { Invoice, Company, InvoiceSettings, InvoiceAnalytics } from '@/types/invoice';

export function InvoiceApp() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [currentInvoice, setCurrentInvoice] = useState<Invoice | undefined>();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  
  // Mock data for demo
  const [company] = useState<Company>({
    id: '1',
    name: 'Your Company Name',
    email: 'company@example.com',
    phone: '+1 (555) 123-4567',
    address: {
      street: '123 Business St',
      city: 'Your City',
      state: 'State',
      zipCode: '12345',
      country: 'US'
    }
  });

  const [invoiceSettings] = useState<InvoiceSettings>({
    currency: 'USD',
    dateFormat: 'MM/DD/YYYY',
    numberFormat: 'INV-{number}',
    defaultPaymentTerms: 30,
    defaultLateFee: 1.5,
    autoNumbering: true,
    prefix: 'INV-',
    nextNumber: 1
  });

  const analytics: InvoiceAnalytics = {
    totalInvoices: invoices.length,
    totalRevenue: invoices.reduce((sum, inv) => sum + inv.total, 0),
    averageInvoiceAmount: invoices.length > 0 ? invoices.reduce((sum, inv) => sum + inv.total, 0) / invoices.length : 0,
    paidInvoices: invoices.filter(inv => inv.status === 'paid').length,
    overdueInvoices: invoices.filter(inv => inv.status === 'overdue').length,
    paymentRate: invoices.length > 0 ? invoices.filter(inv => inv.status === 'paid').length / invoices.length : 0,
    averagePaymentTime: 15,
    topCustomers: []
  };

  const handleCreateInvoice = () => {
    setCurrentInvoice(undefined);
    setCurrentView('invoice-builder');
  };

  const handleSaveInvoice = (invoiceData: Partial<Invoice>) => {
    const newInvoice: Invoice = {
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
      amountPaid: 0,
      ...invoiceData
    } as Invoice;

    setInvoices(prev => [...prev, newInvoice]);
    setCurrentInvoice(newInvoice);
  };

  const openRouterApiKey = localStorage.getItem('openrouter_api_key') || undefined;

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard
            invoices={invoices}
            analytics={analytics}
            onCreateInvoice={handleCreateInvoice}
            onViewInvoice={(invoice) => {
              setCurrentInvoice(invoice);
              setCurrentView('invoice-preview');
            }}
          />
        );
      case 'invoice-builder':
        return (
          <InvoiceBuilder
            invoice={currentInvoice}
            onSave={handleSaveInvoice}
            onPreview={() => setCurrentView('invoice-preview')}
            onSend={() => {}}
            openRouterApiKey={openRouterApiKey}
          />
        );
      case 'invoice-preview':
        return currentInvoice ? (
          <InvoicePreview
            invoice={currentInvoice}
            onEdit={() => setCurrentView('invoice-builder')}
            onDownload={() => {}}
            onSend={() => {}}
            onPrint={() => window.print()}
          />
        ) : (
          <Dashboard
            invoices={invoices}
            analytics={analytics}
            onCreateInvoice={handleCreateInvoice}
            onViewInvoice={(invoice) => {
              setCurrentInvoice(invoice);
              setCurrentView('invoice-preview');
            }}
          />
        );
      case 'settings':
        return (
          <SettingsPage
            company={company}
            invoiceSettings={invoiceSettings}
            onUpdateCompany={() => {}}
            onUpdateSettings={() => {}}
          />
        );
      default:
        return (
          <Dashboard
            invoices={invoices}
            analytics={analytics}
            onCreateInvoice={handleCreateInvoice}
            onViewInvoice={(invoice) => {
              setCurrentInvoice(invoice);
              setCurrentView('invoice-preview');
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        currentView={currentView}
        onViewChange={setCurrentView}
        onCreateInvoice={handleCreateInvoice}
      />
      <main>
        {renderCurrentView()}
      </main>
    </div>
  );
}