import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Settings, 
  Building2, 
  CreditCard, 
  Sparkles, 
  Shield, 
  Globe,
  Save,
  Play,
  CheckCircle,
  AlertCircle,
  Key
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Company, InvoiceSettings } from '@/types/invoice';
import { JURISDICTIONS } from '@/lib/legal-compliance';

interface SettingsPageProps {
  company: Company;
  invoiceSettings: InvoiceSettings;
  onUpdateCompany: (company: Company) => void;
  onUpdateSettings: (settings: InvoiceSettings) => void;
}

export function SettingsPage({ 
  company, 
  invoiceSettings, 
  onUpdateCompany, 
  onUpdateSettings 
}: SettingsPageProps) {
  const { toast } = useToast();
  const [companyData, setCompanyData] = useState<Company>(company);
  const [settingsData, setSettingsData] = useState<InvoiceSettings>(invoiceSettings);
  const [openRouterKey, setOpenRouterKey] = useState('');
  const [keyTesting, setKeyTesting] = useState(false);
  const [keyValid, setKeyValid] = useState<boolean | null>(null);

  const handleSaveCompany = () => {
    onUpdateCompany(companyData);
    toast({
      title: "Company Settings Saved",
      description: "Your company information has been updated.",
    });
  };

  const handleSaveSettings = () => {
    onUpdateSettings(settingsData);
    toast({
      title: "Invoice Settings Saved",
      description: "Your invoice preferences have been updated.",
    });
  };

  const testOpenRouterKey = async () => {
    if (!openRouterKey.trim()) {
      toast({
        title: "API Key Required",
        description: "Please enter your OpenRouter API key.",
        variant: "destructive"
      });
      return;
    }

    setKeyTesting(true);
    try {
      // Test the API key with a simple request
      const response = await fetch('https://openrouter.ai/api/v1/models', {
        headers: {
          'Authorization': `Bearer ${openRouterKey}`,
          'HTTP-Referer': window.location.origin,
        }
      });

      if (response.ok) {
        setKeyValid(true);
        localStorage.setItem('openrouter_api_key', openRouterKey);
        toast({
          title: "API Key Valid",
          description: "Your OpenRouter API key is working correctly.",
        });
      } else {
        setKeyValid(false);
        toast({
          title: "Invalid API Key",
          description: "Please check your OpenRouter API key and try again.",
          variant: "destructive"
        });
      }
    } catch (error) {
      setKeyValid(false);
      toast({
        title: "Connection Error",
        description: "Unable to validate API key. Please check your internet connection.",
        variant: "destructive"
      });
    } finally {
      setKeyTesting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">
          Configure your company information, invoice preferences, and integrations.
        </p>
      </div>

      <Tabs defaultValue="company" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="company" className="flex items-center space-x-2">
            <Building2 className="w-4 h-4" />
            <span>Company</span>
          </TabsTrigger>
          <TabsTrigger value="invoices" className="flex items-center space-x-2">
            <Settings className="w-4 h-4" />
            <span>Invoices</span>
          </TabsTrigger>
          <TabsTrigger value="ai" className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4" />
            <span>AI Features</span>
          </TabsTrigger>
          <TabsTrigger value="compliance" className="flex items-center space-x-2">
            <Shield className="w-4 h-4" />
            <span>Compliance</span>
          </TabsTrigger>
        </TabsList>

        {/* Company Settings */}
        <TabsContent value="company">
          <Card>
            <CardHeader>
              <CardTitle>Company Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={companyData.name}
                    onChange={(e) => setCompanyData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Your Company Name"
                  />
                </div>
                <div>
                  <Label htmlFor="registrationNumber">Registration Number</Label>
                  <Input
                    id="registrationNumber"
                    value={companyData.registrationNumber || ''}
                    onChange={(e) => setCompanyData(prev => ({ ...prev, registrationNumber: e.target.value }))}
                    placeholder="Business registration number"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={companyData.email}
                    onChange={(e) => setCompanyData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="company@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={companyData.phone}
                    onChange={(e) => setCompanyData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={companyData.website || ''}
                  onChange={(e) => setCompanyData(prev => ({ ...prev, website: e.target.value }))}
                  placeholder="https://yourcompany.com"
                />
              </div>

              <div>
                <Label htmlFor="address">Address</Label>
                <div className="space-y-2">
                  <Input
                    placeholder="Street Address"
                    value={companyData.address.street}
                    onChange={(e) => setCompanyData(prev => ({
                      ...prev,
                      address: { ...prev.address, street: e.target.value }
                    }))}
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <Input
                      placeholder="City"
                      value={companyData.address.city}
                      onChange={(e) => setCompanyData(prev => ({
                        ...prev,
                        address: { ...prev.address, city: e.target.value }
                      }))}
                    />
                    <Input
                      placeholder="State"
                      value={companyData.address.state}
                      onChange={(e) => setCompanyData(prev => ({
                        ...prev,
                        address: { ...prev.address, state: e.target.value }
                      }))}
                    />
                    <Input
                      placeholder="ZIP Code"
                      value={companyData.address.zipCode}
                      onChange={(e) => setCompanyData(prev => ({
                        ...prev,
                        address: { ...prev.address, zipCode: e.target.value }
                      }))}
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="taxId">Tax ID / VAT Number</Label>
                <Input
                  id="taxId"
                  value={companyData.taxId || ''}
                  onChange={(e) => setCompanyData(prev => ({ ...prev, taxId: e.target.value }))}
                  placeholder="Your tax identification number"
                />
              </div>

              <Button onClick={handleSaveCompany} className="bg-gradient-primary">
                <Save className="w-4 h-4 mr-2" />
                Save Company Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Invoice Settings */}
        <TabsContent value="invoices">
          <Card>
            <CardHeader>
              <CardTitle>Invoice Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="currency">Default Currency</Label>
                  <Select 
                    value={settingsData.currency} 
                    onValueChange={(value) => setSettingsData(prev => ({ ...prev, currency: value }))}
                  >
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
                  <Label htmlFor="paymentTerms">Default Payment Terms (days)</Label>
                  <Input
                    id="paymentTerms"
                    type="number"
                    value={settingsData.defaultPaymentTerms}
                    onChange={(e) => setSettingsData(prev => ({ 
                      ...prev, 
                      defaultPaymentTerms: parseInt(e.target.value) || 30 
                    }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="prefix">Invoice Number Prefix</Label>
                  <Input
                    id="prefix"
                    value={settingsData.prefix}
                    onChange={(e) => setSettingsData(prev => ({ ...prev, prefix: e.target.value }))}
                    placeholder="INV-"
                  />
                </div>
                <div>
                  <Label htmlFor="nextNumber">Next Invoice Number</Label>
                  <Input
                    id="nextNumber"
                    type="number"
                    value={settingsData.nextNumber}
                    onChange={(e) => setSettingsData(prev => ({ 
                      ...prev, 
                      nextNumber: parseInt(e.target.value) || 1 
                    }))}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="autoNumbering">Auto-increment Invoice Numbers</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically assign sequential numbers to new invoices
                  </p>
                </div>
                <Switch
                  id="autoNumbering"
                  checked={settingsData.autoNumbering}
                  onCheckedChange={(checked) => setSettingsData(prev => ({ 
                    ...prev, 
                    autoNumbering: checked 
                  }))}
                />
              </div>

              <div>
                <Label htmlFor="lateFee">Default Late Fee (%)</Label>
                <Input
                  id="lateFee"
                  type="number"
                  value={settingsData.defaultLateFee}
                  onChange={(e) => setSettingsData(prev => ({ 
                    ...prev, 
                    defaultLateFee: parseFloat(e.target.value) || 0 
                  }))}
                  placeholder="0"
                  step="0.1"
                />
              </div>

              <Button onClick={handleSaveSettings} className="bg-gradient-primary">
                <Save className="w-4 h-4 mr-2" />
                Save Invoice Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Features */}
        <TabsContent value="ai">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sparkles className="w-5 h-5 mr-2" />
                AI Enhancement Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <Sparkles className="h-4 w-4" />
                <AlertTitle>OpenRouter Integration</AlertTitle>
                <AlertDescription>
                  Connect your OpenRouter API key to enable AI-powered invoice enhancement features including professional description improvement, smart content generation, and multi-language support.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="openRouterKey">OpenRouter API Key</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="openRouterKey"
                      type="password"
                      value={openRouterKey}
                      onChange={(e) => setOpenRouterKey(e.target.value)}
                      placeholder="sk-or-..."
                      className="flex-1"
                    />
                    <Button 
                      onClick={testOpenRouterKey} 
                      disabled={keyTesting || !openRouterKey.trim()}
                      variant="outline"
                    >
                      {keyTesting ? (
                        <>
                          <Play className="w-4 h-4 mr-2 animate-spin" />
                          Testing...
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Test
                        </>
                      )}
                    </Button>
                  </div>
                  
                  {keyValid === true && (
                    <div className="flex items-center mt-2 text-success">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      <span className="text-sm">API key is valid and working</span>
                    </div>
                  )}
                  
                  {keyValid === false && (
                    <div className="flex items-center mt-2 text-destructive">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      <span className="text-sm">API key is invalid or expired</span>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">Available AI Features:</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex items-center space-x-3 p-3 border border-border rounded-lg">
                      <Sparkles className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium text-sm">Description Enhancement</p>
                        <p className="text-xs text-muted-foreground">Improve line item descriptions</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-3 border border-border rounded-lg">
                      <Globe className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium text-sm">Multi-language Support</p>
                        <p className="text-xs text-muted-foreground">Translate invoices automatically</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-3 border border-border rounded-lg">
                      <CreditCard className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium text-sm">Smart Generation</p>
                        <p className="text-xs text-muted-foreground">Generate invoices from descriptions</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-3 border border-border rounded-lg">
                      <Settings className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium text-sm">Content Optimization</p>
                        <p className="text-xs text-muted-foreground">Optimize terms and conditions</p>
                      </div>
                    </div>
                  </div>
                </div>

                <Alert>
                  <Key className="h-4 w-4" />
                  <AlertTitle>Getting an API Key</AlertTitle>
                  <AlertDescription>
                    Visit <a href="https://openrouter.ai" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">openrouter.ai</a> to create an account and get your API key. OpenRouter provides access to multiple AI models with pay-per-use pricing.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Compliance Settings */}
        <TabsContent value="compliance">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Legal Compliance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertTitle>Compliance Features</AlertTitle>
                <AlertDescription>
                  This system includes built-in compliance checking for multiple jurisdictions. It validates required fields, tax calculations, and legal disclaimers based on your selected region.
                </AlertDescription>
              </Alert>

              <div>
                <Label htmlFor="defaultJurisdiction">Default Jurisdiction</Label>
                <Select defaultValue="US">
                  <SelectTrigger>
                    <SelectValue placeholder="Select your primary jurisdiction" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(JURISDICTIONS).map(([code, name]) => (
                      <SelectItem key={code} value={code}>{name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground mt-1">
                  This will be used as the default for new invoices
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium">Supported Jurisdictions:</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {Object.entries(JURISDICTIONS).map(([code, name]) => (
                    <Badge key={code} variant="outline" className="justify-center">
                      {name}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium">Compliance Features:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Automatic tax rate detection by jurisdiction</li>
                  <li>• Required field validation for legal compliance</li>
                  <li>• Industry-standard invoice numbering</li>
                  <li>• Legal disclaimers and terms</li>
                  <li>• Digital signature support (where required)</li>
                  <li>• Multi-currency support with proper formatting</li>
                </ul>
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Important Notice</AlertTitle>
                <AlertDescription>
                  While this system provides compliance assistance, you should consult with legal and tax professionals to ensure full compliance with your local regulations.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}