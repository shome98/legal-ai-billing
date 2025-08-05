import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Trash2, 
  Save, 
  Send, 
  Eye, 
  Sparkles, 
  Download,
  Settings,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Invoice, LineItem, Customer, Company, InvoiceStatus } from '@/types/invoice';
import { JURISDICTIONS, validateInvoiceCompliance, getTaxRatesForJurisdiction } from '@/lib/legal-compliance';
import { useToast } from "@/hooks/use-toast";

interface InvoiceBuilderProps {
  invoice?: Invoice;
  onSave: (invoice: Partial<Invoice>) => void;
  onPreview: () => void;
  onSend: () => void;
  openRouterApiKey?: string;
}

export function InvoiceBuilder({ 
  invoice, 
  onSave, 
  onPreview, 
  onSend,
  openRouterApiKey 
}: InvoiceBuilderProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState<Partial<Invoice>>({
    number: '',
    status: 'draft',
    issuedDate: new Date(),
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    currency: 'USD',
    paymentTerms: 30,
    lineItems: [],
    subtotal: 0,
    taxAmount: 0,
    total: 0,
    amountDue: 0,
    aiEnhanced: false,
    company: {
      id: 'default',
      name: '',
      email: '',
      phone: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'US'
      }
    } as Company,
    customer: {
      id: '',
      name: '',
      email: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'US'
      }
    } as Customer,
    ...invoice
  });

  const [selectedJurisdiction, setSelectedJurisdiction] = useState<keyof typeof JURISDICTIONS>('US');
  const [complianceCheck, setComplianceCheck] = useState<{
    isCompliant: boolean;
    missingFields: string[];
    warnings: string[];
  }>({ isCompliant: true, missingFields: [], warnings: [] });
  const [aiEnhancing, setAiEnhancing] = useState(false);

  // Calculate totals when line items change
  useEffect(() => {
    const subtotal = formData.lineItems?.reduce((sum, item) => {
      const itemTotal = item.quantity * item.unitPrice * (1 - item.discount / 100);
      return sum + itemTotal;
    }, 0) || 0;

    const taxAmount = formData.lineItems?.reduce((sum, item) => {
      const itemTotal = item.quantity * item.unitPrice * (1 - item.discount / 100);
      return sum + (itemTotal * item.taxRate / 100);
    }, 0) || 0;

    const total = subtotal + taxAmount;

    setFormData(prev => ({
      ...prev,
      subtotal,
      taxAmount,
      total,
      amountDue: total - (prev.amountPaid || 0)
    }));
  }, [formData.lineItems, formData.amountPaid]);

  // Validate compliance when form data changes
  useEffect(() => {
    if (formData as Invoice) {
      const validation = validateInvoiceCompliance(formData as Invoice, selectedJurisdiction);
      setComplianceCheck(validation);
    }
  }, [formData, selectedJurisdiction]);

  const addLineItem = () => {
    const newItem: LineItem = {
      id: Date.now().toString(),
      description: '',
      quantity: 1,
      unitPrice: 0,
      taxRate: getTaxRatesForJurisdiction(selectedJurisdiction)[0]?.rate || 0,
      discount: 0,
      total: 0
    };

    setFormData(prev => ({
      ...prev,
      lineItems: [...(prev.lineItems || []), newItem]
    }));
  };

  const updateLineItem = (id: string, updates: Partial<LineItem>) => {
    setFormData(prev => ({
      ...prev,
      lineItems: prev.lineItems?.map(item => 
        item.id === id ? { ...item, ...updates } : item
      ) || []
    }));
  };

  const removeLineItem = (id: string) => {
    setFormData(prev => ({
      ...prev,
      lineItems: prev.lineItems?.filter(item => item.id !== id) || []
    }));
  };

  const enhanceWithAI = async (description: string, itemId: string) => {
    if (!openRouterApiKey) {
      toast({
        title: "API Key Required",
        description: "Please configure your OpenRouter API key in settings to use AI features.",
        variant: "destructive"
      });
      return;
    }

    setAiEnhancing(true);
    try {
      // This would integrate with the OpenRouter service
      // For now, we'll simulate enhancement
      const enhanced = `Professional ${description} service with comprehensive implementation and documentation`;
      
      updateLineItem(itemId, { description: enhanced });
      
      setFormData(prev => ({
        ...prev,
        aiEnhanced: true,
        enhancedFields: [...(prev.enhancedFields || []), itemId]
      }));

      toast({
        title: "AI Enhancement Complete",
        description: "Description has been enhanced for professionalism.",
      });
    } catch (error) {
      toast({
        title: "Enhancement Failed",
        description: "Failed to enhance description. Please try again.",
        variant: "destructive"
      });
    } finally {
      setAiEnhancing(false);
    }
  };

  const handleSave = () => {
    onSave(formData);
    toast({
      title: "Invoice Saved",
      description: "Your invoice has been saved as a draft.",
    });
  };

  const handleSend = () => {
    if (!complianceCheck.isCompliant) {
      toast({
        title: "Compliance Check Failed",
        description: "Please fix all compliance issues before sending.",
        variant: "destructive"
      });
      return;
    }
    
    onSend();
    setFormData(prev => ({ ...prev, status: 'sent' as InvoiceStatus }));
    toast({
      title: "Invoice Sent",
      description: "Your invoice has been sent to the customer.",
    });
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {invoice ? 'Edit Invoice' : 'Create New Invoice'}
          </h1>
          <p className="text-muted-foreground">
            Build professional invoices with AI enhancement and legal compliance
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={onPreview}>
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </Button>
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Save Draft
          </Button>
          <Button onClick={handleSend} className="bg-gradient-primary">
            <Send className="w-4 h-4 mr-2" />
            Send Invoice
          </Button>
        </div>
      </div>

      {/* Compliance Alert */}
      {!complianceCheck.isCompliant && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Compliance Issues Detected</AlertTitle>
          <AlertDescription>
            Missing required fields: {complianceCheck.missingFields.join(', ')}
          </AlertDescription>
        </Alert>
      )}

      {complianceCheck.warnings.length > 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Compliance Warnings</AlertTitle>
          <AlertDescription>
            {complianceCheck.warnings.map((warning, index) => (
              <div key={index}>• {warning}</div>
            ))}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Invoice Details */}
          <Card>
            <CardHeader>
              <CardTitle>Invoice Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="invoiceNumber">Invoice Number</Label>
                  <Input
                    id="invoiceNumber"
                    value={formData.number}
                    onChange={(e) => setFormData(prev => ({ ...prev, number: e.target.value }))}
                    placeholder="INV-001"
                  />
                </div>
                <div>
                  <Label htmlFor="jurisdiction">Jurisdiction</Label>
                  <Select value={selectedJurisdiction} onValueChange={(value) => setSelectedJurisdiction(value as keyof typeof JURISDICTIONS)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select jurisdiction" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(JURISDICTIONS).map(([code, name]) => (
                        <SelectItem key={code} value={code}>{name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="issueDate">Issue Date</Label>
                  <Input
                    id="issueDate"
                    type="date"
                    value={formData.issuedDate?.toISOString().split('T')[0] || ''}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      issuedDate: new Date(e.target.value) 
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={formData.dueDate?.toISOString().split('T')[0] || ''}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      dueDate: new Date(e.target.value) 
                    }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <Select value={formData.currency} onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                      <SelectItem value="GBP">GBP - British Pound</SelectItem>
                      <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
                      <SelectItem value="AUD">AUD - Australian Dollar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="paymentTerms">Payment Terms (days)</Label>
                  <Input
                    id="paymentTerms"
                    type="number"
                    value={formData.paymentTerms}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      paymentTerms: parseInt(e.target.value) || 30 
                    }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Company & Customer Info */}
          <Tabs defaultValue="company" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="company">Your Company</TabsTrigger>
              <TabsTrigger value="customer">Customer</TabsTrigger>
            </TabsList>
            
            <TabsContent value="company">
              <Card>
                <CardHeader>
                  <CardTitle>Company Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input
                        id="companyName"
                        value={formData.company?.name || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          company: { ...prev.company!, name: e.target.value }
                        }))}
                        placeholder="Your Company Name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="companyEmail">Email</Label>
                      <Input
                        id="companyEmail"
                        type="email"
                        value={formData.company?.email || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          company: { ...prev.company!, email: e.target.value }
                        }))}
                        placeholder="company@example.com"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="companyAddress">Address</Label>
                    <Textarea
                      id="companyAddress"
                      value={`${formData.company?.address.street || ''}\n${formData.company?.address.city || ''}, ${formData.company?.address.state || ''} ${formData.company?.address.zipCode || ''}`}
                      onChange={(e) => {
                        const lines = e.target.value.split('\n');
                        const cityStateZip = lines[1] || '';
                        const [city, stateZip] = cityStateZip.split(', ');
                        const [state, zipCode] = (stateZip || '').split(' ');
                        
                        setFormData(prev => ({
                          ...prev,
                          company: {
                            ...prev.company!,
                            address: {
                              ...prev.company!.address,
                              street: lines[0] || '',
                              city: city || '',
                              state: state || '',
                              zipCode: zipCode || ''
                            }
                          }
                        }));
                      }}
                      placeholder="123 Business St&#10;City, State 12345"
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="customer">
              <Card>
                <CardHeader>
                  <CardTitle>Customer Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="customerName">Customer Name</Label>
                      <Input
                        id="customerName"
                        value={formData.customer?.name || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          customer: { ...prev.customer!, name: e.target.value }
                        }))}
                        placeholder="Customer Name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="customerEmail">Email</Label>
                      <Input
                        id="customerEmail"
                        type="email"
                        value={formData.customer?.email || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          customer: { ...prev.customer!, email: e.target.value }
                        }))}
                        placeholder="customer@example.com"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="customerAddress">Address</Label>
                    <Textarea
                      id="customerAddress"
                      value={`${formData.customer?.address.street || ''}\n${formData.customer?.address.city || ''}, ${formData.customer?.address.state || ''} ${formData.customer?.address.zipCode || ''}`}
                      onChange={(e) => {
                        const lines = e.target.value.split('\n');
                        const cityStateZip = lines[1] || '';
                        const [city, stateZip] = cityStateZip.split(', ');
                        const [state, zipCode] = (stateZip || '').split(' ');
                        
                        setFormData(prev => ({
                          ...prev,
                          customer: {
                            ...prev.customer!,
                            address: {
                              ...prev.customer!.address,
                              street: lines[0] || '',
                              city: city || '',
                              state: state || '',
                              zipCode: zipCode || ''
                            }
                          }
                        }));
                      }}
                      placeholder="123 Customer St&#10;City, State 12345"
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Line Items */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Line Items</CardTitle>
                <Button onClick={addLineItem} size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {formData.lineItems?.map((item, index) => (
                  <div key={item.id} className="border border-border rounded-lg p-4">
                    <div className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-4">
                        <Label>Description</Label>
                        <div className="flex space-x-2">
                          <Textarea
                            value={item.description}
                            onChange={(e) => updateLineItem(item.id, { description: e.target.value })}
                            placeholder="Service or product description"
                            rows={2}
                          />
                          {openRouterApiKey && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => enhanceWithAI(item.description, item.id)}
                              disabled={aiEnhancing || !item.description}
                              className="shrink-0"
                            >
                              <Sparkles className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                        {formData.enhancedFields?.includes(item.id) && (
                          <Badge variant="secondary" className="mt-1">
                            <Sparkles className="w-3 h-3 mr-1" />
                            AI Enhanced
                          </Badge>
                        )}
                      </div>
                      
                      <div className="col-span-2">
                        <Label>Quantity</Label>
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateLineItem(item.id, { quantity: parseFloat(e.target.value) || 0 })}
                          min="0"
                          step="0.01"
                        />
                      </div>
                      
                      <div className="col-span-2">
                        <Label>Unit Price</Label>
                        <Input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) => updateLineItem(item.id, { unitPrice: parseFloat(e.target.value) || 0 })}
                          min="0"
                          step="0.01"
                        />
                      </div>
                      
                      <div className="col-span-1">
                        <Label>Tax %</Label>
                        <Input
                          type="number"
                          value={item.taxRate}
                          onChange={(e) => updateLineItem(item.id, { taxRate: parseFloat(e.target.value) || 0 })}
                          min="0"
                          step="0.01"
                        />
                      </div>
                      
                      <div className="col-span-1">
                        <Label>Disc %</Label>
                        <Input
                          type="number"
                          value={item.discount}
                          onChange={(e) => updateLineItem(item.id, { discount: parseFloat(e.target.value) || 0 })}
                          min="0"
                          max="100"
                          step="0.01"
                        />
                      </div>
                      
                      <div className="col-span-1">
                        <Label>Total</Label>
                        <div className="text-right font-medium p-2">
                          ${((item.quantity * item.unitPrice * (1 - item.discount / 100)) * (1 + item.taxRate / 100)).toFixed(2)}
                        </div>
                      </div>
                      
                      <div className="col-span-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeLineItem(item.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )) || (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No line items added yet.</p>
                    <Button onClick={addLineItem} variant="outline" className="mt-2">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Item
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Notes and Terms */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any additional notes for the customer..."
                  rows={3}
                />
              </div>
              
              <div>
                <Label htmlFor="terms">Terms and Conditions</Label>
                <Textarea
                  id="terms"
                  value={formData.termsAndConditions || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, termsAndConditions: e.target.value }))}
                  placeholder="Payment terms, late fees, etc..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Invoice Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Invoice Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal:</span>
                <span>${formData.subtotal?.toFixed(2) || '0.00'}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax:</span>
                <span>${formData.taxAmount?.toFixed(2) || '0.00'}</span>
              </div>
              
              <Separator />
              
              <div className="flex justify-between text-lg font-semibold">
                <span>Total:</span>
                <span>${formData.total?.toFixed(2) || '0.00'}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount Due:</span>
                <span className="font-medium text-primary">
                  ${formData.amountDue?.toFixed(2) || '0.00'}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Compliance Status */}
          <Card>
            <CardHeader>
              <CardTitle>Legal Compliance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2 mb-3">
                {complianceCheck.isCompliant ? (
                  <>
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span className="text-success font-medium">Compliant</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-destructive" />
                    <span className="text-destructive font-medium">Issues Found</span>
                  </>
                )}
              </div>
              
              <div className="text-sm text-muted-foreground">
                <p>Jurisdiction: {JURISDICTIONS[selectedJurisdiction]}</p>
                {complianceCheck.missingFields.length > 0 && (
                  <div className="mt-2">
                    <p className="font-medium text-destructive">Missing:</p>
                    <ul className="list-disc list-inside">
                      {complianceCheck.missingFields.map((field, index) => (
                        <li key={index}>{field}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* AI Features */}
          {openRouterApiKey && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Sparkles className="w-5 h-5 mr-2" />
                  AI Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">AI Enhancement</span>
                    <Badge variant={formData.aiEnhanced ? "secondary" : "outline"}>
                      {formData.aiEnhanced ? "Active" : "Available"}
                    </Badge>
                  </div>
                  
                  <p className="text-xs text-muted-foreground">
                    Use the sparkle button next to line item descriptions to enhance them with AI.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}