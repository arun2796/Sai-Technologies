import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Receipt,
  Plus,
  Search,
  Filter,
  DollarSign,
  CheckCircle,
  Clock,
  AlertTriangle,
  Download,
  Mail,
  Eye,
  Send,
} from "lucide-react";
import { invoiceApi, dispatchApi } from "../lib/api";
import type { Invoice, PaymentReminder } from "../types";

const InvoiceForm = ({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) => {
  const [selectedDispatch, setSelectedDispatch] = useState("");

  // Mock dispatches for demonstration
  const mockDispatches = [
    {
      id: "DS001",
      jobCard: {
        bindingAdvice: {
          client: { name: "ABC Publishers" },
          quantity: 1000,
          costBreakdown: { total: 40000 },
        },
      },
      cartonDetails: [
        {
          cartonNumber: "C001",
          notebookDetails: "A4 Notebooks, 100 pages",
          quantity: 500,
        },
        {
          cartonNumber: "C002",
          notebookDetails: "A4 Notebooks, 100 pages",
          quantity: 500,
        },
      ],
      status: "delivered",
    },
  ];

  const createMutation = useMutation({
    mutationFn: invoiceApi.create,
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(selectedDispatch);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">Generate Invoice</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Delivered Dispatch
            </label>
            <select
              value={selectedDispatch}
              onChange={(e) => setSelectedDispatch(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Select a dispatch slip</option>
              {mockDispatches.map((dispatch) => (
                <option key={dispatch.id} value={dispatch.id}>
                  {dispatch.id} - {dispatch.jobCard.bindingAdvice.client.name}
                </option>
              ))}
            </select>
          </div>

          {selectedDispatch && (
            <div className="bg-gray-50 p-4 rounded-md">
              <h4 className="font-medium text-gray-900 mb-2">
                Dispatch Details
              </h4>
              {(() => {
                const dispatch = mockDispatches.find(
                  (d) => d.id === selectedDispatch
                );
                if (!dispatch) return null;
                return (
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>
                      <strong>Client:</strong>{" "}
                      {dispatch.jobCard.bindingAdvice.client.name}
                    </p>
                    <p>
                      <strong>Quantity:</strong>{" "}
                      {dispatch.jobCard.bindingAdvice.quantity.toLocaleString()}{" "}
                      units
                    </p>
                    <p>
                      <strong>Cartons:</strong> {dispatch.cartonDetails.length}
                    </p>
                    <p>
                      <strong>Total Amount:</strong> ₹
                      {dispatch.jobCard.bindingAdvice.costBreakdown.total.toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </div>
                );
              })()}
            </div>
          )}

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || !selectedDispatch}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {createMutation.isPending ? "Generating..." : "Generate Invoice"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const PaymentReminderModal = ({
  invoice,
  onClose,
  onSuccess,
}: {
  invoice: Invoice;
  onClose: () => void;
  onSuccess: () => void;
}) => {
  const [reminderType, setReminderType] =
    useState<PaymentReminder["type"]>("polite");
  const [customMessage, setCustomMessage] = useState("");

  const sendReminderMutation = useMutation({
    mutationFn: () => invoiceApi.sendPaymentReminder(invoice.id, reminderType),
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  const reminderTemplates = {
    polite:
      "Dear valued client, this is a friendly reminder that your payment is due soon. Please process the payment at your earliest convenience.",
    overdue:
      "Your payment is now overdue. Please settle the outstanding amount immediately to avoid any service disruption.",
    final:
      "This is a final notice for your overdue payment. Please contact us immediately to resolve this matter.",
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendReminderMutation.mutate();
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-md shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">
            Send Payment Reminder
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <div className="mb-4 p-3 bg-gray-50 rounded-md">
          <p className="text-sm font-medium text-gray-900">
            Invoice: {invoice.invoiceNumber}
          </p>
          <p className="text-sm text-gray-600">
            Amount: ₹{invoice.total.toLocaleString("en-IN")}
          </p>
          <p className="text-sm text-gray-600">
            Due: {invoice.paymentDueDate.toLocaleDateString("en-IN")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reminder Type
            </label>
            <div className="space-y-2">
              {Object.entries(reminderTemplates).map(([type, template]) => (
                <label key={type} className="flex items-start">
                  <input
                    type="radio"
                    value={type}
                    checked={reminderType === type}
                    onChange={(e) =>
                      setReminderType(e.target.value as PaymentReminder["type"])
                    }
                    className="mt-1 mr-2"
                  />
                  <div>
                    <span className="text-sm font-medium capitalize">
                      {type}
                    </span>
                    <p className="text-xs text-gray-600">{template}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Custom Message (Optional)
            </label>
            <textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Add any additional message..."
            />
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sendReminderMutation.isPending}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {sendReminderMutation.isPending ? "Sending..." : "Send Reminder"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function Billing() {
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [showPaymentReminder, setShowPaymentReminder] =
    useState<Invoice | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const queryClient = useQueryClient();

  const { data: invoices, isLoading } = useQuery({
    queryKey: ["invoices"],
    queryFn: invoiceApi.getAll,
  });

  // Mock data for demonstration
  const mockInvoices: Invoice[] = [
    {
      id: "INV001",
      dispatchSlipId: "DS001",
      dispatchSlip: {
        id: "DS001",
        jobCard: {
          bindingAdvice: {
            client: { name: "ABC Publishers", email: "contact@abc.com" },
          },
        },
      } as any,
      invoiceNumber: "ST-2024-001",
      items: [
        {
          description: "A4 Notebooks, 100 pages",
          quantity: 1000,
          rate: 40,
          amount: 40000,
        },
      ],
      subtotal: 40000,
      tax: 7200,
      total: 47200,
      paymentStatus: "pending",
      paymentDueDate: new Date("2024-12-20"),
      paidAmount: 0,
      createdAt: new Date("2024-12-05"),
      emailSent: true,
    },
    {
      id: "INV002",
      dispatchSlipId: "DS002",
      dispatchSlip: {
        id: "DS002",
        jobCard: {
          bindingAdvice: {
            client: {
              name: "Government Textbook Board",
              email: "procurement@gtb.gov.in",
            },
          },
        },
      } as any,
      invoiceNumber: "ST-2024-002",
      items: [
        {
          description: "A5 Textbooks, 200 pages",
          quantity: 2000,
          rate: 60,
          amount: 120000,
        },
      ],
      subtotal: 120000,
      tax: 21600,
      total: 141600,
      paymentStatus: "paid",
      paymentDueDate: new Date("2024-12-15"),
      paidAmount: 141600,
      createdAt: new Date("2024-12-01"),
      emailSent: true,
    },
  ];

  const filteredInvoices = mockInvoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.dispatchSlip.jobCard.bindingAdvice.client.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || invoice.paymentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: Invoice["paymentStatus"]) => {
    const statusConfig = {
      pending: {
        color: "bg-yellow-100 text-yellow-800",
        label: "Pending",
        icon: Clock,
      },
      partial: {
        color: "bg-blue-100 text-blue-800",
        label: "Partial",
        icon: DollarSign,
      },
      paid: {
        color: "bg-green-100 text-green-800",
        label: "Paid",
        icon: CheckCircle,
      },
      overdue: {
        color: "bg-red-100 text-red-800",
        label: "Overdue",
        icon: AlertTriangle,
      },
    };

    const config = statusConfig[status];
    const Icon = config.icon;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </span>
    );
  };

  const handleDownloadPDF = (invoiceId: string) => {
    console.log(`Downloading PDF for invoice ${invoiceId}`);
  };

  const handleSendEmail = (invoiceId: string) => {
    console.log(`Sending email for invoice ${invoiceId}`);
  };

  const totalRevenue = mockInvoices.reduce((sum, inv) => sum + inv.total, 0);
  const paidAmount = mockInvoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
  const pendingAmount = totalRevenue - paidAmount;
  const overdueAmount = mockInvoices
    .filter((inv) => inv.paymentStatus === "overdue")
    .reduce((sum, inv) => sum + (inv.total - inv.paidAmount), 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Billing & Accounts
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Manage invoices and track payments
          </p>
        </div>
        <button
          onClick={() => setShowInvoiceForm(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-5 w-5 mr-2" />
          Generate Invoice
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white overflow-hidden shadow-lg rounded-lg">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                <Receipt className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Revenue
                  </dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    ₹{totalRevenue.toLocaleString("en-IN")}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow-lg rounded-lg">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Paid Amount
                  </dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    ₹{paidAmount.toLocaleString("en-IN")}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow-lg rounded-lg">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-yellow-500 rounded-md p-3">
                <Clock className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Pending
                  </dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    ₹{pendingAmount.toLocaleString("en-IN")}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow-lg rounded-lg">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-red-500 rounded-md p-3">
                <AlertTriangle className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Overdue
                  </dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    ₹{overdueAmount.toLocaleString("en-IN")}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white shadow-sm rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by invoice number or client name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="partial">Partial</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Invoice
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paid
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {invoice.invoiceNumber}
                    </div>
                    <div className="text-sm text-gray-500">
                      Dispatch: {invoice.dispatchSlipId}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {invoice.dispatchSlip.jobCard.bindingAdvice.client.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {invoice.dispatchSlip.jobCard.bindingAdvice.client.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      ₹{invoice.total.toLocaleString("en-IN")}
                    </div>
                    <div className="text-sm text-gray-500">
                      Tax: ₹{invoice.tax.toLocaleString("en-IN")}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{invoice.paidAmount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(invoice.paymentStatus)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {invoice.paymentDueDate.toLocaleDateString("en-IN")}
                    </div>
                    <div className="text-sm text-gray-500">
                      Created: {invoice.createdAt.toLocaleDateString("en-IN")}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleDownloadPDF(invoice.id)}
                        className="text-blue-600 hover:text-blue-900 transition-colors"
                        title="Download PDF"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleSendEmail(invoice.id)}
                        className="text-green-600 hover:text-green-900 transition-colors"
                        title="Send Email"
                      >
                        <Mail className="h-4 w-4" />
                      </button>
                      {invoice.paymentStatus !== "paid" && (
                        <button
                          onClick={() => setShowPaymentReminder(invoice)}
                          className="text-yellow-600 hover:text-yellow-900 transition-colors"
                          title="Send Payment Reminder"
                        >
                          <Send className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        className="text-gray-600 hover:text-gray-900 transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {showInvoiceForm && (
        <InvoiceForm
          onClose={() => setShowInvoiceForm(false)}
          onSuccess={() =>
            queryClient.invalidateQueries({ queryKey: ["invoices"] })
          }
        />
      )}

      {showPaymentReminder && (
        <PaymentReminderModal
          invoice={showPaymentReminder}
          onClose={() => setShowPaymentReminder(null)}
          onSuccess={() =>
            queryClient.invalidateQueries({ queryKey: ["invoices"] })
          }
        />
      )}
    </div>
  );
}
