import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Truck, 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Package, 
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  Mail,
  Eye
} from 'lucide-react';
import { dispatchApi, jobCardApi } from '../lib/api';
import type { DispatchSlip, JobCard, DeliveryLocation } from '../types';

const DispatchForm = ({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) => {
  const [formData, setFormData] = useState({
    jobCardId: '',
    deliveryLocationId: '',
    transporterId: '',
    cartonDetails: [
      { cartonNumber: '', notebookDetails: '', quantity: 0 }
    ]
  });

  const { data: jobCards } = useQuery({
    queryKey: ['job-cards'],
    queryFn: jobCardApi.getAll,
  });

  const completedJobCards = jobCards?.filter(jc => jc.status === 'completed');

  const deliveryLocations: DeliveryLocation[] = [
    {
      id: '1',
      name: 'Delhi Distribution Center',
      address: '123 Industrial Area, Delhi',
      contactPerson: 'Rajesh Kumar',
      phone: '+91-9876543210'
    },
    {
      id: '2',
      name: 'Mumbai Warehouse',
      address: '456 Godown Street, Mumbai',
      contactPerson: 'Priya Sharma',
      phone: '+91-9876543211'
    },
    {
      id: '3',
      name: 'Government Office Complex',
      address: '789 Secretariat Road, Bangalore',
      contactPerson: 'Dr. Suresh Reddy',
      phone: '+91-9876543212'
    }
  ];

  const createMutation = useMutation({
    mutationFn: dispatchApi.create,
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  const addCarton = () => {
    setFormData({
      ...formData,
      cartonDetails: [...formData.cartonDetails, { cartonNumber: '', notebookDetails: '', quantity: 0 }]
    });
  };

  const removeCarton = (index: number) => {
    setFormData({
      ...formData,
      cartonDetails: formData.cartonDetails.filter((_, i) => i !== index)
    });
  };

  const updateCarton = (index: number, field: string, value: string | number) => {
    const updatedCartons = formData.cartonDetails.map((carton, i) => 
      i === index ? { ...carton, [field]: value } : carton
    );
    setFormData({ ...formData, cartonDetails: updatedCartons });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">Create Dispatch Slip</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Job Card</label>
              <select
                value={formData.jobCardId}
                onChange={(e) => setFormData({ ...formData, jobCardId: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select completed job card</option>
                {completedJobCards?.map(jc => (
                  <option key={jc.id} value={jc.id}>
                    {jc.id} - {jc.bindingAdvice.client.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Location</label>
              <select
                value={formData.deliveryLocationId}
                onChange={(e) => setFormData({ ...formData, deliveryLocationId: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select delivery location</option>
                {deliveryLocations.map(location => (
                  <option key={location.id} value={location.id}>
                    {location.name} - {location.address}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Transporter ID (Optional)</label>
              <input
                type="text"
                value={formData.transporterId}
                onChange={(e) => setFormData({ ...formData, transporterId: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter transporter ID or vehicle number"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-medium text-gray-900">Carton Details</h4>
              <button
                type="button"
                onClick={addCarton}
                className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 transition-colors"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Carton
              </button>
            </div>

            <div className="space-y-4">
              {formData.cartonDetails.map((carton, index) => (
                <div key={index} className="border border-gray-200 rounded-md p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h5 className="font-medium text-gray-900">Carton {index + 1}</h5>
                    {formData.cartonDetails.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCarton(index)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Carton Number</label>
                      <input
                        type="text"
                        value={carton.cartonNumber}
                        onChange={(e) => updateCarton(index, 'cartonNumber', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="C001, C002, etc."
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Notebook Details</label>
                      <input
                        type="text"
                        value={carton.notebookDetails}
                        onChange={(e) => updateCarton(index, 'notebookDetails', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="A4 Notebooks, 100 pages"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                      <input
                        type="number"
                        value={carton.quantity}
                        onChange={(e) => updateCarton(index, 'quantity', parseInt(e.target.value))}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                        min="1"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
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
              {createMutation.isPending ? 'Creating...' : 'Create Dispatch Slip'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function Dispatch() {
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const queryClient = useQueryClient();

  const { data: dispatches, isLoading } = useQuery({
    queryKey: ['dispatches'],
    queryFn: dispatchApi.getAll,
  });


  // Mock data for demonstration
  const mockDispatches = [
    {
      id: 'DS001',
      jobCardId: 'JC001',
      jobCard: {
        id: 'JC001',
        bindingAdvice: {
          id: 'BA001',
          client: { name: 'ABC Publishers', email: 'contact@abc.com' },
          quantity: 1000
        }
      },
      deliveryLocationId: '1',
      deliveryLocation: {
        id: '1',
        name: 'Delhi Distribution Center',
        address: '123 Industrial Area, Delhi',
        contactPerson: 'Rajesh Kumar',
        phone: '+91-9876543210'
      },
      transporterId: 'TR001',
      cartonDetails: [
        { cartonNumber: 'C001', notebookDetails: 'A4 Notebooks, 100 pages', quantity: 500 },
        { cartonNumber: 'C002', notebookDetails: 'A4 Notebooks, 100 pages', quantity: 500 }
      ],
      status: 'dispatched' as const,
      dispatchDate: new Date('2024-12-05'),
      createdAt: new Date('2024-12-04')
    },
    {
      id: 'DS002',
      jobCardId: 'JC002',
      jobCard: {
        id: 'JC002',
        bindingAdvice: {
          id: 'BA002',
          client: { name: 'Government Textbook Board', email: 'procurement@gtb.gov.in' },
          quantity: 2000
        }
      },
      deliveryLocationId: '3',
      deliveryLocation: {
        id: '3',
        name: 'Government Office Complex',
        address: '789 Secretariat Road, Bangalore',
        contactPerson: 'Dr. Suresh Reddy',
        phone: '+91-9876543212'
      },
      cartonDetails: [
        { cartonNumber: 'C003', notebookDetails: 'A5 Textbooks, 200 pages', quantity: 1000 },
        { cartonNumber: 'C004', notebookDetails: 'A5 Textbooks, 200 pages', quantity: 1000 }
      ],
      status: 'delivered' as const,
      dispatchDate: new Date('2024-12-03'),
      deliveryDate: new Date('2024-12-06'),
      createdAt: new Date('2024-12-02')
    }
  ];

  const filteredDispatches = mockDispatches.filter(dispatch => {
    const matchesSearch = dispatch.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dispatch.jobCard.bindingAdvice.client.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || dispatch.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: DispatchSlip['status']) => {
    const statusConfig = {
      prepared: { color: 'bg-gray-100 text-gray-800', label: 'Prepared', icon: Clock },
      dispatched: { color: 'bg-blue-100 text-blue-800', label: 'Dispatched', icon: Truck },
      in_transit: { color: 'bg-yellow-100 text-yellow-800', label: 'In Transit', icon: AlertCircle },
      delivered: { color: 'bg-green-100 text-green-800', label: 'Delivered', icon: CheckCircle },
    };

    const config = statusConfig[status];
    const Icon = config.icon;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </span>
    );
  };

  const handleDownloadPDF = (dispatchId: string) => {
    // Mock PDF download
    console.log(`Downloading PDF for dispatch ${dispatchId}`);
  };

  const handleSendEmail = (dispatchId: string) => {
    // Mock email sending
    console.log(`Sending email for dispatch ${dispatchId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dispatch Management</h1>
          <p className="mt-2 text-sm text-gray-600">Manage delivery challans and track shipments</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-5 w-5 mr-2" />
          Create Dispatch Slip
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white overflow-hidden shadow-lg rounded-lg">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                <Truck className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Dispatches</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{mockDispatches.length}</dd>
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
                  <dt className="text-sm font-medium text-gray-500 truncate">In Transit</dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {mockDispatches.filter(d => d.status === 'in_transit').length}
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
                  <dt className="text-sm font-medium text-gray-500 truncate">Delivered</dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {mockDispatches.filter(d => d.status === 'delivered').length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow-lg rounded-lg">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                <Package className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Cartons</dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {mockDispatches.reduce((sum, d) => sum + d.cartonDetails.length, 0)}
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
                placeholder="Search by dispatch ID or client name..."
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
              <option value="prepared">Prepared</option>
              <option value="dispatched">Dispatched</option>
              <option value="in_transit">In Transit</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>
        </div>
      </div>

      {/* Dispatch Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredDispatches.map((dispatch) => (
          <div key={dispatch.id} className="bg-white shadow-lg rounded-lg overflow-hidden">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{dispatch.id}</h3>
                {getStatusBadge(dispatch.status)}
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Package className="h-4 w-4 mr-2" />
                  Job Card: {dispatch.jobCardId}
                </div>
                
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="h-4 w-4 mr-2" />
                  {dispatch.deliveryLocation.name}
                </div>

                <div className="text-sm text-gray-600">
                  <strong>Client:</strong> {dispatch.jobCard.bindingAdvice.client.name}
                </div>

                <div className="text-sm text-gray-600">
                  <strong>Contact:</strong> {dispatch.deliveryLocation.contactPerson} ({dispatch.deliveryLocation.phone})
                </div>

                {dispatch.transporterId && (
                  <div className="text-sm text-gray-600">
                    <strong>Transporter:</strong> {dispatch.transporterId}
                  </div>
                )}

                {dispatch.dispatchDate && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="h-4 w-4 mr-2" />
                    Dispatched: {dispatch.dispatchDate.toLocaleDateString('en-IN')}
                  </div>
                )}

                {dispatch.deliveryDate && (
                  <div className="flex items-center text-sm text-green-600">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Delivered: {dispatch.deliveryDate.toLocaleDateString('en-IN')}
                  </div>
                )}
              </div>

              {/* Carton Details */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Carton Details</h4>
                <div className="space-y-2">
                  {dispatch.cartonDetails.map((carton, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded-md">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-medium text-sm">{carton.cartonNumber}</span>
                          <p className="text-xs text-gray-600">{carton.notebookDetails}</p>
                        </div>
                        <span className="text-sm font-medium">{carton.quantity.toLocaleString()} units</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleDownloadPDF(dispatch.id)}
                    className="inline-flex items-center px-3 py-1 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    PDF
                  </button>
                  <button
                    onClick={() => handleSendEmail(dispatch.id)}
                    className="inline-flex items-center px-3 py-1 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                  >
                    <Mail className="h-3 w-3 mr-1" />
                    Email
                  </button>
                </div>
                <button className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors">
                  <Eye className="h-4 w-4 inline mr-1" />
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Dispatch Form */}
      {showForm && (
        <DispatchForm
          onClose={() => setShowForm(false)}
          onSuccess={() => queryClient.invalidateQueries({ queryKey: ['dispatches'] })}
        />
      )}
    </div>
  );
}