import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Check,
  X,
  CreditCard as Edit,
} from "lucide-react";
import { bindingAdviceApi, clientApi } from "../lib/api";
import type { Binding } from "../types";

import { useAuth } from "../hooks/useAuth";

const BindingAdviceForm = ({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    clientId: "",
    productSpec: {
      notebookSizes: [""],
      reams: 0,
      sheets: 0,
      paperType: "",
      binding: "",
      cover: "",
    },
    quantity: 0,
    costBreakdown: {
      paperCost: 0,
      laborCost: 0,
      bindingCost: 0,
      overhead: 0,
      total: 0,
    },
    notes: "",
  });

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: clientApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: bindingAdviceApi.create,
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      createdBy: user?.id || "",
      status: "pending",
    });
  };

  const calculateTotal = () => {
    const { paperCost, laborCost, bindingCost, overhead } =
      formData.costBreakdown;
    const total = paperCost + laborCost + bindingCost + overhead;
    setFormData((prev) => ({
      ...prev,
      costBreakdown: { ...prev.costBreakdown, total },
    }));
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">
            Create New Binding{" "}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client
              </label>
              <select
                value={formData.clientId}
                onChange={(e) =>
                  setFormData({ ...formData, clientId: e.target.value })
                }
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select a client</option>
                {clients?.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity
              </label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    quantity: parseInt(e.target.value),
                  })
                }
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900">
              Product Specifications
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notebook Size
                </label>
                <select
                  value={formData.productSpec.notebookSizes[0]}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      productSpec: {
                        ...formData.productSpec,
                        notebookSizes: [e.target.value],
                      },
                    })
                  }
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select size</option>
                  <option value="A4">A4</option>
                  <option value="A5">A5</option>
                  <option value="B4">B4</option>
                  <option value="B5">B5</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reams
                </label>
                <input
                  type="number"
                  value={formData.productSpec.reams}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      productSpec: {
                        ...formData.productSpec,
                        reams: parseInt(e.target.value),
                      },
                    })
                  }
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sheets
                </label>
                <input
                  type="number"
                  value={formData.productSpec.sheets}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      productSpec: {
                        ...formData.productSpec,
                        sheets: parseInt(e.target.value),
                      },
                    })
                  }
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Paper Type
                </label>
                <select
                  value={formData.productSpec.paperType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      productSpec: {
                        ...formData.productSpec,
                        paperType: e.target.value,
                      },
                    })
                  }
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select paper type</option>
                  <option value="70GSM">70GSM</option>
                  <option value="80GSM">80GSM</option>
                  <option value="90GSM">90GSM</option>
                  <option value="100GSM">100GSM</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Binding
                </label>
                <select
                  value={formData.productSpec.binding}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      productSpec: {
                        ...formData.productSpec,
                        binding: e.target.value,
                      },
                    })
                  }
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select binding</option>
                  <option value="Perfect Binding">Perfect Binding</option>
                  <option value="Saddle Stitch">Saddle Stitch</option>
                  <option value="Wire Binding">Wire Binding</option>
                  <option value="Spiral Binding">Spiral Binding</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cover
                </label>
                <select
                  value={formData.productSpec.cover}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      productSpec: {
                        ...formData.productSpec,
                        cover: e.target.value,
                      },
                    })
                  }
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select cover</option>
                  <option value="Matt Finish">Matt Finish</option>
                  <option value="Gloss Finish">Gloss Finish</option>
                  <option value="Laminated">Laminated</option>
                  <option value="Plain">Plain</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900">
              Cost Breakdown
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Paper Cost (₹)
                </label>
                <input
                  type="number"
                  value={formData.costBreakdown.paperCost}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      costBreakdown: {
                        ...formData.costBreakdown,
                        paperCost: parseFloat(e.target.value),
                      },
                    })
                  }
                  onBlur={calculateTotal}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Labor Cost (₹)
                </label>
                <input
                  type="number"
                  value={formData.costBreakdown.laborCost}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      costBreakdown: {
                        ...formData.costBreakdown,
                        laborCost: parseFloat(e.target.value),
                      },
                    })
                  }
                  onBlur={calculateTotal}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Binding Cost (₹)
                </label>
                <input
                  type="number"
                  value={formData.costBreakdown.bindingCost}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      costBreakdown: {
                        ...formData.costBreakdown,
                        bindingCost: parseFloat(e.target.value),
                      },
                    })
                  }
                  onBlur={calculateTotal}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Overhead (₹)
                </label>
                <input
                  type="number"
                  value={formData.costBreakdown.overhead}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      costBreakdown: {
                        ...formData.costBreakdown,
                        overhead: parseFloat(e.target.value),
                      },
                    })
                  }
                  onBlur={calculateTotal}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-md">
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium text-gray-900">
                  Total Cost:
                </span>
                <span className="text-xl font-bold text-blue-600">
                  ₹{formData.costBreakdown.total.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              rows={3}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Additional notes or requirements..."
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
              disabled={createMutation.isPending}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {createMutation.isPending ? "Creating..." : "Create Binding"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function BindingAdvice() {
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: bindingAdvice, isLoading } = useQuery({
    queryKey: ["binding-advice"],
    queryFn: bindingAdviceApi.getAll,
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => bindingAdviceApi.approve(id, user?.id || ""),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["binding-advice"] });
    },
  });

  const filteredAdvice = bindingAdvice?.filter((advice) => {
    const matchesSearch =
      advice.client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      advice.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || advice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: Binding["status"]) => {
    const statusConfig = {
      pending: { color: "bg-yellow-100 text-yellow-800", label: "Pending" },
      approved: { color: "bg-green-100 text-green-800", label: "Approved" },
      rejected: { color: "bg-red-100 text-red-800", label: "Rejected" },
      in_progress: { color: "bg-blue-100 text-blue-800", label: "In Progress" },
      completed: { color: "bg-gray-100 text-gray-800", label: "Completed" },
    };

    const config = statusConfig[status];
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  const canApprove =
    user?.role === "admin" || user?.role === "production_manager";

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Binding </h1>
          <p className="mt-2 text-sm text-gray-600">
            Manage digital quotations and approvals
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-5 w-5 mr-2" />
          New Binding
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white shadow-sm rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by client name or BA number..."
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
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Binding Advice List */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading binding advice...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    BA Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Client
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Cost
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredAdvice?.map((advice) => (
                  <tr key={advice.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {advice.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {advice.client.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {advice.client.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {advice.productSpec.notebookSizes.join(", ")} -{" "}
                        {advice.productSpec.binding}
                      </div>
                      <div className="text-sm text-gray-500">
                        {advice.productSpec.paperType} |{" "}
                        {advice.productSpec.reams} reams
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {advice.quantity.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ₹{advice.costBreakdown.total.toLocaleString("en-IN")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(advice.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {advice.createdAt.toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button className="text-blue-600 hover:text-blue-900 transition-colors">
                          <Eye className="h-4 w-4" />
                        </button>
                        {advice.status === "pending" && canApprove && (
                          <button
                            onClick={() => approveMutation.mutate(advice.id)}
                            disabled={approveMutation.isPending}
                            className="text-green-600 hover:text-green-900 transition-colors disabled:opacity-50"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        )}
                        <button className="text-gray-600 hover:text-gray-900 transition-colors">
                          <Edit className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <BindingAdviceForm
          onClose={() => setShowForm(false)}
          onSuccess={() =>
            queryClient.invalidateQueries({ queryKey: ["binding-advice"] })
          }
        />
      )}
    </div>
  );
}
