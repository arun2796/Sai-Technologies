import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  FileText, 
  Package, 
  Truck, 
  Receipt, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { reportsApi } from '../lib/api';

const StatCard = ({ title, value, subtitle, icon: Icon, trend, color = 'blue' }: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ElementType;
  trend?: { value: number; isPositive: boolean };
  color?: string;
}) => {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500',
    purple: 'bg-purple-500',
  };

  return (
    <div className="bg-white overflow-hidden shadow-lg rounded-lg">
      <div className="p-6">
        <div className="flex items-center">
          <div className={`flex-shrink-0 ${colorClasses[color as keyof typeof colorClasses]} rounded-md p-3`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="flex items-baseline">
                <div className="text-2xl font-semibold text-gray-900">{value}</div>
                {trend && (
                  <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                    trend.isPositive ? 'text-green-600' : 'text-red-600'
                  }`}>
                    <TrendingUp className={`self-center flex-shrink-0 h-4 w-4 ${
                      trend.isPositive ? 'text-green-500' : 'text-red-500 rotate-180'
                    }`} />
                    <span className="sr-only">{trend.isPositive ? 'Increased' : 'Decreased'} by</span>
                    {Math.abs(trend.value)}%
                  </div>
                )}
              </dd>
              <dd className="text-sm text-gray-500">{subtitle}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const { data: bindingAdviceReport } = useQuery({
    queryKey: ['binding-advice-report'],
    queryFn: () => reportsApi.getBindingAdviceReport({}),
  });

  const { data: cuttingPlanReport } = useQuery({
    queryKey: ['cutting-plan-report'],
    queryFn: () => reportsApi.getCuttingPlanReport({}),
  });

  const { data: dispatchReport } = useQuery({
    queryKey: ['dispatch-report'],
    queryFn: () => reportsApi.getDispatchReport({}),
  });

  const { data: billingReport } = useQuery({
    queryKey: ['billing-report'],
    queryFn: () => reportsApi.getBillingReport({}),
  });

  const recentActivities = [
    { id: 1, action: 'New Binding  BA002 created', user: 'Quotation Staff', time: '2 minutes ago', icon: FileText, color: 'blue' },
    { id: 2, action: 'Job Card JC001 moved to Binding stage', user: 'Production Team', time: '15 minutes ago', icon: CheckCircle, color: 'green' },
    { id: 3, action: 'Inventory alert: Low stock on A4 sheets', user: 'System', time: '1 hour ago', icon: AlertCircle, color: 'yellow' },
    { id: 4, action: 'Invoice INV001 payment received', user: 'Accounts Team', time: '2 hours ago', icon: Receipt, color: 'green' },
    { id: 5, action: 'Dispatch slip DS001 created', user: 'Production Manager', time: '3 hours ago', icon: Truck, color: 'purple' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">
          Overview of your ERP system performance and key metrics
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Binding "
          value={bindingAdviceReport?.approved + bindingAdviceReport?.pending + bindingAdviceReport?.inProgress + bindingAdviceReport?.completed || 0}
          subtitle={`${bindingAdviceReport?.pending || 0} pending approval`}
          icon={FileText}
          trend={{ value: 12, isPositive: true }}
          color="blue"
        />
        <StatCard
          title="Active Job Cards"
          value={bindingAdviceReport?.inProgress || 0}
          subtitle="Currently in production"
          icon={Package}
          trend={{ value: 8, isPositive: true }}
          color="green"
        />
        <StatCard
          title="Pending Dispatches"
          value={dispatchReport?.pending || 0}
          subtitle={`${dispatchReport?.inTransit || 0} in transit`}
          icon={Truck}
          trend={{ value: 5, isPositive: false }}
          color="yellow"
        />
        <StatCard
          title="Revenue (₹)"
          value={`₹${(billingReport?.totalAmount || 0).toLocaleString('en-IN')}`}
          subtitle={`₹${(billingReport?.pendingAmount || 0).toLocaleString('en-IN')} pending`}
          icon={Receipt}
          trend={{ value: 15, isPositive: true }}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <div className="bg-white shadow-lg rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Recent Activities</h3>
          </div>
          <div className="px-6 py-4">
            <div className="flow-root">
              <ul className="-mb-8">
                {recentActivities.map((activity, activityIdx) => {
                  const Icon = activity.icon;
                  const colorClasses = {
                    blue: 'bg-blue-100 text-blue-600',
                    green: 'bg-green-100 text-green-600',
                    yellow: 'bg-yellow-100 text-yellow-600',
                    red: 'bg-red-100 text-red-600',
                    purple: 'bg-purple-100 text-purple-600',
                  };

                  return (
                    <li key={activity.id}>
                      <div className="relative pb-8">
                        {activityIdx !== recentActivities.length - 1 ? (
                          <span
                            className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200"
                            aria-hidden="true"
                          />
                        ) : null}
                        <div className="relative flex items-start space-x-3">
                          <div>
                            <div className={`relative px-1 py-1 rounded-full ring-8 ring-white ${colorClasses[activity.color as keyof typeof colorClasses]}`}>
                              <Icon className="h-4 w-4" />
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div>
                              <div className="text-sm text-gray-500">
                                <span className="font-medium text-gray-900">{activity.user}</span>
                              </div>
                              <p className="mt-0.5 text-sm text-gray-600">{activity.action}</p>
                            </div>
                            <div className="mt-2 text-xs text-gray-500">
                              <time>{activity.time}</time>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        {/* Production Status */}
        <div className="bg-white shadow-lg rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Production Overview</h3>
          </div>
          <div className="px-6 py-4 space-y-4">
            {cuttingPlanReport?.map((plan: any) => (
              <div key={plan.size} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Package className="h-5 w-5 text-gray-400" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">{plan.size} Size</p>
                    <p className="text-sm text-gray-500">{plan.totalSheets.toLocaleString()} sheets total</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="text-right mr-4">
                    <p className="text-sm font-medium text-gray-900">
                      {Math.round((plan.completed / plan.totalSheets) * 100)}% Complete
                    </p>
                    <p className="text-xs text-gray-500">
                      {plan.pending.toLocaleString()} pending
                    </p>
                  </div>
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${(plan.completed / plan.totalSheets) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
            
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Overall Production Status</span>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-yellow-500" />
                  <span className="font-medium text-gray-900">8 jobs in progress</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow-lg rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
        </div>
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button className="flex items-center justify-center px-4 py-2 border border-blue-300 text-blue-700 rounded-md hover:bg-blue-50 transition-colors">
              <FileText className="h-5 w-5 mr-2" />
              New Binding 
            </button>
            <button className="flex items-center justify-center px-4 py-2 border border-green-300 text-green-700 rounded-md hover:bg-green-50 transition-colors">
              <Package className="h-5 w-5 mr-2" />
              Update Inventory
            </button>
            <button className="flex items-center justify-center px-4 py-2 border border-yellow-300 text-yellow-700 rounded-md hover:bg-yellow-50 transition-colors">
              <Truck className="h-5 w-5 mr-2" />
              Create Dispatch
            </button>
            <button className="flex items-center justify-center px-4 py-2 border border-purple-300 text-purple-700 rounded-md hover:bg-purple-50 transition-colors">
              <Receipt className="h-5 w-5 mr-2" />
              Generate Invoice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}