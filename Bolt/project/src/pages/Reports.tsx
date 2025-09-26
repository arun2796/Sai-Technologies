import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Download,
  Filter,
  Calendar,
  FileText,
  Package,
  Truck,
  Receipt,
  TrendingUp,
  
  Users,
  Clock,
} from "lucide-react";
import { reportsApi } from "../lib/api";

const ReportCard = ({
  title,
  description,
  icon: Icon,
  onGenerate,
  loading = false,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  onGenerate: () => void;
  loading?: boolean;
}) => (
  <div className="bg-white shadow-lg rounded-lg p-6 hover:shadow-xl transition-shadow">
    <div className="flex items-center mb-4">
      <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div className="ml-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </div>
    <button
      onClick={onGenerate}
      disabled={loading}
      className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50"
    >
      {loading ? (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          Generating...
        </>
      ) : (
        <>
          <Download className="h-4 w-4 mr-2" />
          Generate Report
        </>
      )}
    </button>
  </div>
);

const MetricCard = ({
  title,
  value,
  subtitle,
  trend,
  color = "blue",
}: {
  title: string;
  value: string | number;
  subtitle: string;
  trend?: { value: number; isPositive: boolean };
  color?: string;
}) => {
  const colorClasses = {
    blue: "bg-blue-500",
    green: "bg-green-500",
    yellow: "bg-yellow-500",
    red: "bg-red-500",
    purple: "bg-purple-500",
  };

  return (
    <div className="bg-white overflow-hidden shadow-lg rounded-lg">
      <div className="p-6">
        <div className="flex items-center">
          <div
            className={`flex-shrink-0 ${
              colorClasses[color as keyof typeof colorClasses]
            } rounded-md p-3`}
          >
            <BarChart3 className="h-6 w-6 text-white" />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">
                {title}
              </dt>
              <dd className="flex items-baseline">
                <div className="text-2xl font-semibold text-gray-900">
                  {value}
                </div>
                {trend && (
                  <div
                    className={`ml-2 flex items-baseline text-sm font-semibold ${
                      trend.isPositive ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    <TrendingUp
                      className={`self-center flex-shrink-0 h-4 w-4 ${
                        trend.isPositive
                          ? "text-green-500"
                          : "text-red-500 rotate-180"
                      }`}
                    />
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

export default function Reports() {
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const [selectedReport, setSelectedReport] = useState("");
  const [generatingReport, setGeneratingReport] = useState("");

  const { data: bindingAdviceReport } = useQuery({
    queryKey: ["binding-advice-report", dateRange],
    queryFn: () => reportsApi.getBindingAdviceReport(dateRange),
  });

  const { data: cuttingPlanReport } = useQuery({
    queryKey: ["cutting-plan-report", dateRange],
    queryFn: () => reportsApi.getCuttingPlanReport(dateRange),
  });

  const { data: dispatchReport } = useQuery({
    queryKey: ["dispatch-report", dateRange],
    queryFn: () => reportsApi.getDispatchReport(dateRange),
  });

  const { data: billingReport } = useQuery({
    queryKey: ["billing-report", dateRange],
    queryFn: () => reportsApi.getBillingReport(dateRange),
  });

  const handleGenerateReport = async (reportType: string) => {
    setGeneratingReport(reportType);
    // Simulate report generation
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`Generated ${reportType} report`);
    setGeneratingReport("");
  };

  const reportTypes = [
    {
      id: "binding-advice",
      title: "Binding Advice Report",
      description: "Status overview of all binding advice requests",
      icon: FileText,
    },
    {
      id: "cutting-plan",
      title: "Cutting Plan Report",
      description: "Production cutting plans grouped by size",
      icon: Package,
    },
    {
      id: "job-progress",
      title: "Job Progress Report",
      description: "Track job card progress across all stages",
      icon: Clock,
    },
    {
      id: "dispatch",
      title: "Dispatch Report",
      description: "Delivery status and logistics overview",
      icon: Truck,
    },
    {
      id: "billing",
      title: "Billing & Payment Report",
      description: "Revenue, payments, and outstanding amounts",
      icon: Receipt,
    },
    {
      id: "client-analysis",
      title: "Client Analysis Report",
      description: "Client-wise business analysis and trends",
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Reports & Analytics
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Generate comprehensive business reports and insights
          </p>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white shadow-sm rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">
              Date Range:
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) =>
                setDateRange({ ...dateRange, from: e.target.value })
              }
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <span className="text-gray-500">to</span>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) =>
                setDateRange({ ...dateRange, to: e.target.value })
              }
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-400" />
            <select
              value={selectedReport}
              onChange={(e) => setSelectedReport(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Reports</option>
              {reportTypes.map((report) => (
                <option key={report.id} value={report.id}>
                  {report.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Key Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Binding "
          value={
            bindingAdviceReport?.pending +
              bindingAdviceReport?.approved +
              bindingAdviceReport?.inProgress +
              bindingAdviceReport?.completed || 0
          }
          subtitle={`${bindingAdviceReport?.pending || 0} pending approval`}
          trend={{ value: 12, isPositive: true }}
          color="blue"
        />
        <MetricCard
          title="Production Efficiency"
          value="87%"
          subtitle="Average completion rate"
          trend={{ value: 5, isPositive: true }}
          color="green"
        />
        <MetricCard
          title="On-Time Delivery"
          value="92%"
          subtitle={`${dispatchReport?.delivered || 0} delivered this month`}
          trend={{ value: 3, isPositive: true }}
          color="purple"
        />
        <MetricCard
          title="Revenue Growth"
          value="₹2.5L"
          subtitle="This month vs last month"
          trend={{ value: 15, isPositive: true }}
          color="yellow"
        />
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Binding Advice Status */}
        <div className="bg-white shadow-lg rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Binding Status
          </h3>
          <div className="space-y-4">
            {bindingAdviceReport &&
              Object.entries({
                Pending: bindingAdviceReport.pending,
                Approved: bindingAdviceReport.approved,
                "In Progress": bindingAdviceReport.inProgress,
                Completed: bindingAdviceReport.completed,
              }).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    {status}
                  </span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${
                            (count /
                              (bindingAdviceReport.pending +
                                bindingAdviceReport.approved +
                                bindingAdviceReport.inProgress +
                                bindingAdviceReport.completed)) *
                            100
                          }%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Production Overview */}
        <div className="bg-white shadow-lg rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Production Overview
          </h3>
          <div className="space-y-4">
            {cuttingPlanReport?.map((plan: any) => (
              <div
                key={plan.size}
                className="flex items-center justify-between"
              >
                <div className="flex items-center">
                  <Package className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-sm font-medium text-gray-700">
                    {plan.size} Size
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {Math.round((plan.completed / plan.totalSheets) * 100)}%
                    </p>
                    <p className="text-xs text-gray-500">
                      {plan.completed.toLocaleString()}/
                      {plan.totalSheets.toLocaleString()}
                    </p>
                  </div>
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{
                        width: `${(plan.completed / plan.totalSheets) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dispatch Status */}
        <div className="bg-white shadow-lg rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Dispatch Status
          </h3>
          <div className="space-y-4">
            {dispatchReport &&
              Object.entries({
                Dispatched: dispatchReport.dispatched,
                Delivered: dispatchReport.delivered,
                Pending: dispatchReport.pending,
                "In Transit": dispatchReport.inTransit,
              }).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    {status}
                  </span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full"
                        style={{
                          width: `${
                            (count /
                              (dispatchReport.dispatched +
                                dispatchReport.delivered +
                                dispatchReport.pending +
                                dispatchReport.inTransit)) *
                            100
                          }%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Financial Overview */}
        <div className="bg-white shadow-lg rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Financial Overview
          </h3>
          <div className="space-y-4">
            {billingReport && (
              <>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">
                    Total Revenue
                  </span>
                  <span className="text-lg font-semibold text-gray-900">
                    ₹{billingReport.totalAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">
                    Paid Amount
                  </span>
                  <span className="text-lg font-semibold text-green-600">
                    ₹{billingReport.paidAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">
                    Pending Amount
                  </span>
                  <span className="text-lg font-semibold text-yellow-600">
                    ₹{billingReport.pendingAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">
                    Overdue Amount
                  </span>
                  <span className="text-lg font-semibold text-red-600">
                    ₹{billingReport.overdueAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="pt-2 border-t border-gray-200">
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-green-600 h-3 rounded-full"
                      style={{
                        width: `${
                          (billingReport.paidAmount /
                            billingReport.totalAmount) *
                          100
                        }%`,
                      }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {Math.round(
                      (billingReport.paidAmount / billingReport.totalAmount) *
                        100
                    )}
                    % collected
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Report Generation */}
      <div className="bg-white shadow-lg rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          Generate Detailed Reports
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reportTypes
            .filter((report) => !selectedReport || report.id === selectedReport)
            .map((report) => (
              <ReportCard
                key={report.id}
                title={report.title}
                description={report.description}
                icon={report.icon}
                onGenerate={() => handleGenerateReport(report.id)}
                loading={generatingReport === report.id}
              />
            ))}
        </div>
      </div>
    </div>
  );
}
