import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Download, 
  Send, 
  Edit, 
  Printer, 
  Eye,
  FileText,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Globe
} from "lucide-react";
import type { Invoice } from '@/types/invoice';

interface InvoicePreviewProps {
  invoice: Invoice;
  onEdit: () => void;
  onDownload: () => void;
  onSend: () => void;
  onPrint: () => void;
}

export function InvoicePreview({ 
  invoice, 
  onEdit, 
  onDownload, 
  onSend, 
  onPrint 
}: InvoicePreviewProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-success text-success-foreground';
      case 'sent': return 'bg-primary text-primary-foreground';
      case 'overdue': return 'bg-destructive text-destructive-foreground';
      case 'draft': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Invoice Preview</h1>
          <p className="text-muted-foreground">Review your invoice before sending</p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={onEdit}>
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <Button variant="outline" onClick={onPrint}>
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button variant="outline" onClick={onDownload}>
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
          <Button onClick={onSend} className="bg-gradient-primary">
            <Send className="w-4 h-4 mr-2" />
            Send Invoice
          </Button>
        </div>
      </div>

      {/* Invoice Document */}
      <Card className="shadow-invoice print:shadow-none">
        <CardContent className="p-8">
          {/* Invoice Header */}
          <div className="flex justify-between items-start mb-8">
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-invoice-header">
                    {invoice.company.name}
                  </h2>
                  <p className="text-invoice-muted">Professional Invoice</p>
                </div>
              </div>
            </div>
            
            <div className="text-right space-y-1">
              <h1 className="text-3xl font-bold text-invoice-text">INVOICE</h1>
              <div className="text-invoice-muted">
                <p className="font-mono">{invoice.number}</p>
                <div className="flex items-center justify-end mt-2">
                  <Badge className={getStatusColor(invoice.status)}>
                    {invoice.status.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-invoice-text mb-3">From:</h3>
              <div className="space-y-1 text-invoice-muted">
                <p className="font-medium text-invoice-text">{invoice.company.name}</p>
                <div className="flex items-start space-x-2">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>
                    <p>{invoice.company.address.street}</p>
                    <p>{invoice.company.address.city}, {invoice.company.address.state} {invoice.company.address.zipCode}</p>
                  </div>
                </div>
                {invoice.company.email && (
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4" />
                    <p>{invoice.company.email}</p>
                  </div>
                )}
                {invoice.company.phone && (
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4" />
                    <p>{invoice.company.phone}</p>
                  </div>
                )}
                {invoice.company.website && (
                  <div className="flex items-center space-x-2">
                    <Globe className="w-4 h-4" />
                    <p>{invoice.company.website}</p>
                  </div>
                )}
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold text-invoice-text mb-3">To:</h3>
              <div className="space-y-1 text-invoice-muted">
                <p className="font-medium text-invoice-text">{invoice.customer.name}</p>
                <div className="flex items-start space-x-2">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>
                    <p>{invoice.customer.address.street}</p>
                    <p>{invoice.customer.address.city}, {invoice.customer.address.state} {invoice.customer.address.zipCode}</p>
                  </div>
                </div>
                {invoice.customer.email && (
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4" />
                    <p>{invoice.customer.email}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Invoice Meta Information */}
          <div className="grid grid-cols-3 gap-4 mb-8 p-4 bg-gradient-invoice rounded-lg">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-invoice-muted" />
              <div>
                <p className="text-xs text-invoice-muted">Issue Date</p>
                <p className="font-medium text-invoice-text">
                  {invoice.issuedDate.toLocaleDateString()}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-invoice-muted" />
              <div>
                <p className="text-xs text-invoice-muted">Due Date</p>
                <p className="font-medium text-invoice-text">
                  {invoice.dueDate.toLocaleDateString()}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-invoice-muted" />
              <div>
                <p className="text-xs text-invoice-muted">Payment Terms</p>
                <p className="font-medium text-invoice-text">
                  Net {invoice.paymentTerms} days
                </p>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="mb-8">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-invoice-border">
                    <th className="text-left py-3 text-invoice-text font-semibold">Description</th>
                    <th className="text-right py-3 text-invoice-text font-semibold w-20">Qty</th>
                    <th className="text-right py-3 text-invoice-text font-semibold w-24">Rate</th>
                    <th className="text-right py-3 text-invoice-text font-semibold w-16">Tax</th>
                    <th className="text-right py-3 text-invoice-text font-semibold w-24">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.lineItems.map((item, index) => {
                    const itemSubtotal = item.quantity * item.unitPrice;
                    const discountAmount = itemSubtotal * (item.discount / 100);
                    const netAmount = itemSubtotal - discountAmount;
                    const taxAmount = netAmount * (item.taxRate / 100);
                    const totalAmount = netAmount + taxAmount;

                    return (
                      <tr key={item.id} className="border-b border-invoice-border">
                        <td className="py-4">
                          <div>
                            <p className="text-invoice-text font-medium">{item.description}</p>
                            {item.discount > 0 && (
                              <p className="text-xs text-invoice-muted">
                                Discount: {item.discount}%
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="text-right py-4 text-invoice-text">{item.quantity}</td>
                        <td className="text-right py-4 text-invoice-text">
                          ${item.unitPrice.toFixed(2)}
                        </td>
                        <td className="text-right py-4 text-invoice-muted">
                          {item.taxRate}%
                        </td>
                        <td className="text-right py-4 text-invoice-text font-medium">
                          ${totalAmount.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-8">
            <div className="w-72">
              <div className="space-y-2">
                <div className="flex justify-between text-invoice-muted">
                  <span>Subtotal:</span>
                  <span>${invoice.subtotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between text-invoice-muted">
                  <span>Tax:</span>
                  <span>${invoice.taxAmount.toFixed(2)}</span>
                </div>
                
                <Separator className="my-2" />
                
                <div className="flex justify-between text-lg font-bold text-invoice-text">
                  <span>Total:</span>
                  <span>${invoice.total.toFixed(2)} {invoice.currency}</span>
                </div>
                
                <div className="flex justify-between text-primary font-semibold">
                  <span>Amount Due:</span>
                  <span>${invoice.amountDue.toFixed(2)} {invoice.currency}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes and Terms */}
          {(invoice.notes || invoice.termsAndConditions) && (
            <div className="space-y-6">
              <Separator />
              
              {invoice.notes && (
                <div>
                  <h3 className="font-semibold text-invoice-text mb-2">Notes:</h3>
                  <p className="text-invoice-muted whitespace-pre-wrap">{invoice.notes}</p>
                </div>
              )}
              
              {invoice.termsAndConditions && (
                <div>
                  <h3 className="font-semibold text-invoice-text mb-2">Terms and Conditions:</h3>
                  <p className="text-invoice-muted whitespace-pre-wrap text-sm">
                    {invoice.termsAndConditions}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-invoice-border">
            <div className="text-center text-invoice-muted text-sm">
              <p>Thank you for your business!</p>
              <p className="mt-1">
                For questions about this invoice, please contact {invoice.company.email}
              </p>
            </div>
          </div>

          {/* AI Enhancement Badge */}
          {invoice.aiEnhanced && (
            <div className="mt-4 flex justify-center">
              <Badge variant="secondary" className="text-xs">
                <Eye className="w-3 h-3 mr-1" />
                Enhanced with AI
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}