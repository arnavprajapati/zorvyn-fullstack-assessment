import React from "react";
import { AppData } from "../context/AppContext";
import { Link, useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { user, logoutUser } = AppData();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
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

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview cards — visible to all roles */}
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
              {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Viewer: read-only content */}
        {user.role === "viewer" && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              Dashboard Overview
            </h2>
            <p className="text-gray-600">
              You have <span className="font-semibold">viewer</span> access.
              You can browse the dashboard but cannot modify any data. Contact
              an admin to upgrade your role.
            </p>
          </div>
        )}

        {/* Analyst: records + insights */}
        {(user.role === "analyst" || user.role === "admin") && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-3">
                Records & Insights
              </h2>
              <p className="text-gray-600 mb-4">
                As an{" "}
                <span className="font-semibold capitalize">{user.role}</span>,
                you have access to records and data insights.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-md p-4 border border-gray-100">
                  <p className="text-sm font-medium text-gray-500">
                    Total Records
                  </p>
                  <p className="text-xl font-bold text-gray-900">—</p>
                </div>
                <div className="bg-gray-50 rounded-md p-4 border border-gray-100">
                  <p className="text-sm font-medium text-gray-500">
                    Active Sessions
                  </p>
                  <p className="text-xl font-bold text-gray-900">—</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Admin: extra controls */}
        {user.role === "admin" && (
          <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">
              Admin Controls
            </h2>
            <p className="text-gray-600 mb-4">
              As an admin you have full system access including user management.
            </p>
            <Link
              to="/admin/users"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
            >
              Go to User Management →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
