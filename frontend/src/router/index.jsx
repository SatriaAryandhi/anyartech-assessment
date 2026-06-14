import { createBrowserRouter } from "react-router-dom";

import LoginPage from "../pages/auth/LoginPage";
import DashboardPage from "../pages/DashboardPage";

import BranchListPage from "../pages/hris/BranchListPage";
import PositionListPage from "../pages/hris/PositionListPage";
import EmployeeListPage from "../pages/hris/EmployeeListPage";
import UserListPage from "../pages/hris/UserListPage";

import VendorListPage from "../pages/purchasing/VendorListPage";
import ItemListPage from "../pages/purchasing/ItemListPage";
import PurchaseOrderListPage from "../pages/purchasing/PurchaseOrderListPage";

import ProtectedRoute from "../components/ProtectedRoute";
import RoleRoute from "../components/RoleRoute";
import MainLayout from "../layouts/MainLayout";

const router = createBrowserRouter([
  {
    path: "/",
    element: <LoginPage />,
  },

  {
    path: "/login",
    element: <LoginPage />,
  },

  {
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/dashboard",
        element: <DashboardPage />,
      },

      {
        path: "/hris/branches",
        element: (
          <RoleRoute
            allowedRoles={[
              "superadmin",
              "admin_hrd",
            ]}
          >
            <BranchListPage />
          </RoleRoute>
        ),
      },

      {
        path: "/hris/positions",
        element: (
          <RoleRoute
            allowedRoles={[
              "superadmin",
              "admin_hrd",
            ]}
          >
            <PositionListPage />
          </RoleRoute>
        ),
      },

      {
        path: "/hris/employees",
        element: (
          <RoleRoute
            allowedRoles={[
              "superadmin",
              "admin_hrd",
            ]}
          >
            <EmployeeListPage />
          </RoleRoute>
        ),
      },

      {
        path: "/hris/users",
        element: (
          <RoleRoute
            allowedRoles={[
              "superadmin",
            ]}
          >
            <UserListPage />
          </RoleRoute>
        ),
      },

      {
        path: "/purchasing/vendors",
        element: (
          <RoleRoute
            allowedRoles={[
              "superadmin",
              "admin_purchasing",
              "admin_cabang",
            ]}
          >
            <VendorListPage />
          </RoleRoute>
        ),
      },

      {
        path: "/purchasing/items",
        element: (
          <RoleRoute
            allowedRoles={[
              "superadmin",
              "admin_purchasing",
              "admin_cabang",
            ]}
          >
            <ItemListPage />
          </RoleRoute>
        ),
      },

      {
        path: "/purchasing/purchase-orders",
        element: (
          <RoleRoute
            allowedRoles={[
              "superadmin",
              "admin_purchasing",
              "admin_cabang",
              "staff_purchasing",
            ]}
          >
            <PurchaseOrderListPage />
          </RoleRoute>
        ),
      },
    ],
  },
]);

export default router;