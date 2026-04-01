import React, { useEffect, useState } from "react";
import { AppData } from "../context/AppContext";
import { Link, useNavigate } from "react-router-dom";
import api from "../apiIntercepter";
import { toast } from "react-toastify";

const Dashboard = () => {
  const { user, logoutUser } = AppData();
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const isAnalystOrAdmin = user.role === "analyst" || user.role === "admin";

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const requests = [api.get("/api/v1/dashboard/summary")];

      if (isAnalystOrAdmin) {
        requests.push(
          api.get("/api/v1/dashboard/recent?limit=5"),
          api.get("/api/v1/dashboard/category-totals")
        );
      }

      const results = await Promise.all(requests);
      setSummary(results[0].data);

      if (isAnalystOrAdmin) {
        setRecent(results[1].data.recent);
        setCategories(results[2].data.categoryTotals);
      }
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500">
              Logged in as{" "}
              <span className="font-medium text-gray-700">{user.name}</span>
              {" · "}
              <span className="capitalize font-medium text-indigo-600">
                {user.role}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-sm text-gray-600 hover:text-gray-800 font-medium"
            >
              Home
            </Link>
            {isAnalystOrAdmin && (
              <Link
                to="/records"
                className="text-sm px-3 py-1.5 bg-green-100 text-green-700 rounded-md hover:bg-green-200 font-medium"
              >
                Records
              </Link>
            )}
            {user.role === "admin" && (
              <Link
                to="/admin/users"
                className="text-sm px-3 py-1.5 bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 font-medium"
              >
                Manage Users
              </Link>
            )}
            <button
              onClick={() => logoutUser(navigate)}
              className="text-sm px-3 py-1.5 bg-red-100 text-red-700 rounded-md hover:bg-red-200 font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-500">Your Role</p>
            <p className="text-2xl font-bold text-gray-900 capitalize mt-1">
              {user.role}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-500">Status</p>
            <p className="text-2xl font-bold text-green-600 capitalize mt-1">
              {user.status || "Active"}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-500">Member Since</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {new Date(user.createdAt).toLocaleDateString("en-IN")}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">Financial Summary</h2>
          {loading && (
            <span className="text-sm text-gray-500">Updating...</span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <p className="text-sm font-medium text-gray-500">Total Income</p>
            <p className="text-2xl font-bold text-green-600 mt-1">
              ₹{(summary?.totalIncome || 0).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <p className="text-sm font-medium text-gray-500">Total Expenses</p>
            <p className="text-2xl font-bold text-red-600 mt-1">
              ₹{(summary?.totalExpenses || 0).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <p className="text-sm font-medium text-gray-500">Net Balance</p>
            <p
              className={`text-2xl font-bold mt-1 ${(summary?.netBalance || 0) >= 0 ? "text-green-600" : "text-red-600"}`}
            >
              ₹{(summary?.netBalance || 0).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <p className="text-sm font-medium text-gray-500">Total Records</p>
            <p className="text-2xl font-bold text-indigo-600 mt-1">
              {summary?.recordCount || 0}
            </p>
          </div>
        </div>

        {user.role === "viewer" && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-5 text-sm text-blue-700">
            You have <span className="font-semibold">viewer</span> access. You
            can view high-level financial summaries above. To access individual
            records and detailed insights, contact an admin to upgrade your role.
          </div>
        )}

        {isAnalystOrAdmin && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800">
              Detailed Insights
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Category Breakdown
                  </h3>
                </div>
                <div className="p-6 flex-1">
                  {categories.length === 0 ? (
                    <p className="text-gray-500 text-sm italic">
                      No data available.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {categories.slice(0, 8).map((cat, idx) => {
                        const maxVal = Math.max(
                          ...categories.map((c) => c.total)
                        );
                        const pct = Math.round((cat.total / maxVal) * 100);
                        const isIncome = cat.type === "income";
                        return (
                          <div key={idx}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="font-medium text-gray-700 flex items-center gap-2">
                                {cat.category}
                                <span className="text-xs text-gray-400 font-normal">
                                  ({cat.count} tx)
                                </span>
                              </span>
                              <span
                                className={`font-semibold ${isIncome ? "text-green-600" : "text-red-600"}`}
                              >
                                ₹{cat.total.toLocaleString("en-IN")}
                              </span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${isIncome ? "bg-green-400" : "bg-red-400"}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Recent Activity
                  </h3>
                  <Link
                    to="/records"
                    className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                  >
                    View All
                  </Link>
                </div>
                <div className="p-0 flex-1">
                  {recent.length === 0 ? (
                    <div className="p-6">
                      <p className="text-gray-500 text-sm italic">
                        No recent activity.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-gray-100">
                      {recent.map((rec) => (
                        <li
                          key={rec._id}
                          className="p-4 hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                              <p className="text-sm font-medium text-gray-800">
                                {rec.category}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {new Date(rec.date).toLocaleDateString("en-IN")}
                                {rec.notes && (
                                  <span className="ml-1 text-gray-400">
                                    - {rec.notes}
                                  </span>
                                )}
                              </p>
                            </div>
                            <div
                              className={`text-sm font-bold ${rec.type === "income" ? "text-green-600" : "text-red-600"}`}
                            >
                              {rec.type === "income" ? "+" : "-"}₹
                              {rec.amount.toLocaleString("en-IN")}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {user.role === "admin" && (
          <div className="mt-8 text-center text-sm text-gray-500 border-t border-gray-200 pt-6">
            Want to manage platform users?{" "}
            <Link
              to="/admin/users"
              className="text-indigo-600 hover:underline"
            >
              Go to the Admin Console
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
