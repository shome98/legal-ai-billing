import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  DollarSign, 
  Clock, 
  TrendingUp, 
  Users, 
  AlertCircle,
  Plus,
  Eye,
  Send,
  CheckCircle,
  Calendar
} from "lucide-react";
import type { Invoice, InvoiceAnalytics } from '@/types/invoice';

interface DashboardProps {
  invoices: Invoice[];
  analytics: InvoiceAnalytics;
  onCreateInvoice: () => void;
  onViewInvoice: (invoice: Invoice) => void;
}

export function Dashboard({ 
  invoices, 
  analytics, 
  onCreateInvoice, 
  onViewInvoice 
}: DashboardProps) {
  const [filter, setFilter] = useState<'all' | 'draft' | 'sent' | 'paid' | 'overdue'>('all');

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'sent': return <Send className="w-4 h-4 text-primary" />;
      case 'overdue': return <AlertCircle className="w-4 h-4 text-destructive" />;
      case 'draft': return <FileText className="w-4 h-4 text-muted-foreground" />;
      default: return <FileText className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-success text-success-foreground';
      case 'sent': return 'bg-primary text-primary-foreground';
      case 'overdue': return 'bg-destructive text-destructive-foreground';
      case 'draft': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const filteredInvoices = invoices.filter(invoice => 
    filter === 'all' || invoice.status === filter
  );

  const recentInvoices = invoices
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening with your invoices.
          </p>
        </div>
        
        <Button onClick={onCreateInvoice} className="bg-gradient-primary">
          <Plus className="w-4 h-4 mr-2" />
          Create Invoice
        </Button>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${analytics.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              +20.1% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalInvoices}</div>
            <p className="text-xs text-muted-foreground">
              {analytics.paidInvoices} paid this month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payment Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(analytics.paymentRate * 100).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {analytics.averagePaymentTime} days avg. payment
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{analytics.overdueInvoices}</div>
            <p className="text-xs text-muted-foreground">
              Requires attention
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentInvoices.length > 0 ? (
                  recentInvoices.map((invoice) => (
                    <div 
                      key={invoice.id} 
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => onViewInvoice(invoice)}
                    >
                      <div className="flex items-center space-x-4">
                        {getStatusIcon(invoice.status)}
                        <div>
                          <p className="font-medium text-foreground">{invoice.number}</p>
                          <p className="text-sm text-muted-foreground">{invoice.customer.name}</p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-medium text-foreground">
                          ${invoice.total.toFixed(2)}
                        </p>
                        <Badge className={`${getStatusColor(invoice.status)} text-xs`}>
                          {invoice.status}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No invoices yet</p>
                    <Button 
                      onClick={onCreateInvoice} 
                      variant="outline" 
                      className="mt-2"
                    >
                      Create Your First Invoice
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats and Actions */}
        <div className="space-y-6">
          {/* Top Customers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-4 h-4 mr-2" />
                Top Customers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics.topCustomers.slice(0, 3).map((customer, index) => (
                  <div key={customer.customer.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{customer.customer.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {customer.invoiceCount} invoices
                      </p>
                    </div>
                    <p className="font-medium text-sm">
                      ${customer.totalAmount.toLocaleString()}
                    </p>
                  </div>
                ))}
                
                {analytics.topCustomers.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No customer data yet
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                onClick={onCreateInvoice} 
                className="w-full justify-start bg-gradient-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create New Invoice
              </Button>
              
              <Button variant="outline" className="w-full justify-start">
                <Users className="w-4 h-4 mr-2" />
                Manage Customers
              </Button>
              
              <Button variant="outline" className="w-full justify-start">
                <TrendingUp className="w-4 h-4 mr-2" />
                View Reports
              </Button>
            </CardContent>
          </Card>

          {/* Upcoming Due Dates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="w-4 h-4 mr-2" />
                Upcoming Due Dates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {invoices
                  .filter(inv => inv.status === 'sent' || inv.status === 'overdue')
                  .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
                  .slice(0, 3)
                  .map((invoice) => {
                    const daysUntilDue = Math.ceil(
                      (invoice.dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                    );
                    const isOverdue = daysUntilDue < 0;
                    
                    return (
                      <div key={invoice.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{invoice.number}</p>
                          <p className="text-xs text-muted-foreground">
                            {invoice.customer.name}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-sm">
                            ${invoice.amountDue.toFixed(2)}
                          </p>
                          <p className={`text-xs ${isOverdue ? 'text-destructive' : 'text-muted-foreground'}`}>
                            {isOverdue 
                              ? `${Math.abs(daysUntilDue)} days overdue`
                              : daysUntilDue === 0 
                                ? 'Due today'
                                : `Due in ${daysUntilDue} days`
                            }
                          </p>
                        </div>
                      </div>
                    );
                  })}
                
                {invoices.filter(inv => inv.status === 'sent' || inv.status === 'overdue').length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No pending invoices
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}