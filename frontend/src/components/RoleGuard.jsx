import React from "react";
import { AppData } from "../context/AppContext";
import { Navigate } from "react-router-dom";

const RoleGuard = ({ roles, children }) => {
  const { user, isAuth } = AppData();

  if (!isAuth) {
    return <Navigate to="/login" />;
  }

  if (!roles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600 mb-4">
            You don't have permission to access this page.
          </p>
          <p className="text-sm text-gray-500">
            Your role: <span className="font-semibold capitalize">{user.role}</span>
          </p>
        </div>
      </div>
    );
  }

  return children;
};

export default RoleGuard;
