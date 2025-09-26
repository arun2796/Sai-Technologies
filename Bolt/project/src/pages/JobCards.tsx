import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ClipboardList, 
  Plus, 
  Search, 
  Filter, 
  Play, 
  CheckCircle, 
  Clock,
  User,
  Calendar,
  Package,
  AlertCircle
} from 'lucide-react';
import { jobCardApi, bindingAdviceApi } from '../lib/api';
import type { JobCard } from '../types';

const JobCardForm = ({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) => {
  const [selectedBindingAdvice, setSelectedBindingAdvice] = useState('');

  const { data: bindingAdvice } = useQuery({
    queryKey: ['binding-advice'],
    queryFn: bindingAdviceApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: jobCardApi.create,
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  const approvedBindingAdvice = bindingAdvice?.filter(ba => ba.status === 'approved');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(selectedBindingAdvice);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">Create New Job Card</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Approved Binding 
            </label>
            <select
              value={selectedBindingAdvice}
              onChange={(e) => setSelectedBindingAdvice(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Select a binding </option>
              {approvedBindingAdvice?.map(ba => (
                <option key={ba.id} value={ba.id}>
                  {ba.id} - {ba.client?.name} ({ba.quantity.toLocaleString()} units)
                </option>
              ))}
            </select>
          </div>

          {selectedBindingAdvice && (
            <div className="bg-gray-50 p-4 rounded-md">
              <h4 className="font-medium text-gray-900 mb-2">Binding Details</h4>
              {(() => {
                const ba = approvedBindingAdvice?.find(ba => ba.id === selectedBindingAdvice);
                if (!ba) return null;
                return (
                  <div className="space-y-2 text-sm text-gray-600">
                    <p><strong>Client:</strong> {ba.client?.name}</p>
                    <p><strong>Product:</strong> {ba.productSpec?.notebookSizes.join(', ')} - {ba.productSpec?.binding}</p>
                    <p><strong>Quantity:</strong> {ba.quantity.toLocaleString()} units</p>
                    <p><strong>Paper Type:</strong> {ba.productSpec?.paperType}</p>
                    <p><strong>Total Cost:</strong> ₹{ba.costBreakdown.total.toLocaleString('en-IN')}</p>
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
              disabled={createMutation.isPending || !selectedBindingAdvice}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {createMutation.isPending ? 'Creating...' : 'Create Job Card'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ProgressUpdateModal = ({ jobCard, onClose, onSuccess }: {
  jobCard: JobCard;
  onClose: () => void;
  onSuccess: () => void;
}) => {
  const [selectedStage, setSelectedStage] = useState<keyof JobCard['progress']>('design');
  const [progress, setProgress] = useState(0);

  const stages = [
    { key: 'design' as const, label: 'Design (Wrapper/Content)', icon: '🎨' },
    { key: 'cutting' as const, label: 'Cutting', icon: '✂️' },
    { key: 'folding' as const, label: 'Folding', icon: '📄' },
    { key: 'binding' as const, label: 'Binding', icon: '📚' },
    { key: 'packing' as const, label: 'Packing', icon: '📦' },
  ];

  const updateMutation = useMutation({
    mutationFn: () => jobCardApi.updateProgress(jobCard.id, selectedStage, progress),
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-md shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">Update Progress</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            ✕
          </button>
        </div>

        <div className="mb-4 p-3 bg-gray-50 rounded-md">
          <p className="text-sm font-medium text-gray-900">Job Card: {jobCard.id}</p>
          <p className="text-sm text-gray-600">{jobCard.bindingAdvice.client?.name}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Stage</label>
            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value as keyof JobCard['progress'])}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {stages.map(stage => (
                <option key={stage.key} value={stage.key}>
                  {stage.icon} {stage.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Progress: {progress}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          <div className="bg-blue-50 p-3 rounded-md">
            <p className="text-sm text-blue-800">
              Current progress for {stages.find(s => s.key === selectedStage)?.label}: {jobCard.progress[selectedStage]}%
            </p>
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
              disabled={updateMutation.isPending}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {updateMutation.isPending ? 'Updating...' : 'Update Progress'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function JobCards() {
  const [showForm, setShowForm] = useState(false);
  const [showProgressUpdate, setShowProgressUpdate] = useState<JobCard | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const queryClient = useQueryClient();

  const { data: jobCards, isLoading } = useQuery({
    queryKey: ['job-cards'],
    queryFn: jobCardApi.getAll,
  });

  const filteredJobCards = jobCards?.filter(jobCard => {
    const matchesSearch = jobCard.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         jobCard.bindingAdvice.client?.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || jobCard.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: JobCard['status']) => {
    const statusConfig = {
      pending: { color: 'bg-gray-100 text-gray-800', label: 'Pending', icon: Clock },
      design: { color: 'bg-purple-100 text-purple-800', label: 'Design', icon: Play },
      cutting: { color: 'bg-blue-100 text-blue-800', label: 'Cutting', icon: Play },
      folding: { color: 'bg-yellow-100 text-yellow-800', label: 'Folding', icon: Play },
      binding: { color: 'bg-orange-100 text-orange-800', label: 'Binding', icon: Play },
      packing: { color: 'bg-indigo-100 text-indigo-800', label: 'Packing', icon: Play },
      completed: { color: 'bg-green-100 text-green-800', label: 'Completed', icon: CheckCircle },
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

  const getOverallProgress = (progress: JobCard['progress']) => {
    const stages = Object.values(progress);
    const totalProgress = stages.reduce((sum, stage) => sum + stage, 0);
    return Math.round(totalProgress / stages.length);
  };

  const getCurrentStage = (jobCard: JobCard) => {
    const stages = ['design', 'cutting', 'folding', 'binding', 'packing'] as const;
    for (let i = stages.length - 1; i >= 0; i--) {
      if (jobCard.progress[stages[i]] > 0) {
        return stages[i];
      }
    }
    return 'design';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Job Cards</h1>
          <p className="mt-2 text-sm text-gray-600">Track production lifecycle from design to packing</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-5 w-5 mr-2" />
          Create Job Card
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white overflow-hidden shadow-lg rounded-lg">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                <ClipboardList className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Job Cards</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{jobCards?.length || 0}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow-lg rounded-lg">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-yellow-500 rounded-md p-3">
                <Play className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">In Progress</dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {jobCards?.filter(jc => !['pending', 'completed'].includes(jc.status)).length || 0}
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
                  <dt className="text-sm font-medium text-gray-500 truncate">Completed</dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {jobCards?.filter(jc => jc.status === 'completed').length || 0}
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
                <AlertCircle className="h-6 w-6 text-white" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Pending</dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {jobCards?.filter(jc => jc.status === 'pending').length || 0}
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
                placeholder="Search by job card ID or client name..."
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
              <option value="design">Design</option>
              <option value="cutting">Cutting</option>
              <option value="folding">Folding</option>
              <option value="binding">Binding</option>
              <option value="packing">Packing</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Job Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="ml-2 text-gray-600">Loading job cards...</p>
          </div>
        ) : (
          filteredJobCards?.map((jobCard) => {
            const overallProgress = getOverallProgress(jobCard.progress);
            const currentStage = getCurrentStage(jobCard);
            
            return (
              <div key={jobCard.id} className="bg-white shadow-lg rounded-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">{jobCard.id}</h3>
                    {getStatusBadge(jobCard.status)}
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <User className="h-4 w-4 mr-2" />
                      {jobCard.bindingAdvice.client?.name}
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600">
                      <Package className="h-4 w-4 mr-2" />
                      {jobCard.bindingAdvice.quantity.toLocaleString()} units
                    </div>

                    {jobCard.assignedTo && (
                      <div className="flex items-center text-sm text-gray-600">
                        <User className="h-4 w-4 mr-2" />
                        Assigned to: {jobCard.assignedTo}
                      </div>
                    )}

                    {jobCard.startDate && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="h-4 w-4 mr-2" />
                        Started: {jobCard.startDate.toLocaleDateString('en-IN')}
                      </div>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                      <span className="text-sm text-gray-600">{overallProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${overallProgress}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Stage Progress */}
                  <div className="space-y-2 mb-4">
                    {Object.entries(jobCard.progress).map(([stage, progress]) => (
                      <div key={stage} className="flex items-center justify-between text-xs">
                        <span className={`capitalize ${stage === currentStage ? 'font-medium text-blue-600' : 'text-gray-500'}`}>
                          {stage}
                        </span>
                        <div className="flex items-center space-x-2">
                          <div className="w-16 bg-gray-200 rounded-full h-1">
                            <div
                              className={`h-1 rounded-full ${stage === currentStage ? 'bg-blue-600' : 'bg-gray-400'}`}
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                          <span className="w-8 text-right">{progress}%</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center">
                    <button
                      onClick={() => setShowProgressUpdate(jobCard)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                    >
                      Update Progress
                    </button>
                    <div className="text-xs text-gray-500">
                      BA: {jobCard.bindingAdviceId}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modals */}
      {showForm && (
        <JobCardForm
          onClose={() => setShowForm(false)}
          onSuccess={() => queryClient.invalidateQueries({ queryKey: ['job-cards'] })}
        />
      )}

      {showProgressUpdate && (
        <ProgressUpdateModal
          jobCard={showProgressUpdate}
          onClose={() => setShowProgressUpdate(null)}
          onSuccess={() => queryClient.invalidateQueries({ queryKey: ['job-cards'] })}
        />
      )}
    </div>
  );
}