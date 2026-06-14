import { Layout, Menu, Button } from "antd";
import { Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const { Header, Sider, Content } = Layout;

function MainLayout() {
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();

    navigate("/login");
  };

  const menuItems = [
    {
      key: "/dashboard",
      label: "Dashboard",
    },
  ];

  if (
    [
      "superadmin",
      "admin_hrd",
    ].includes(user?.role)
  ) {
    menuItems.push({
      key: "hris",
      label: "HRIS",
      children: [
        {
          key: "/hris/branches",
          label: "Branches",
        },
        {
          key: "/hris/positions",
          label: "Positions",
        },
        {
          key: "/hris/employees",
          label: "Employees",
        },
      ],
    });
  }

  if (
    user?.role ===
    "superadmin"
  ) {
    menuItems.push({
      key: "user-management",
      label: "Administration",
      children: [
        {
          key: "/hris/users",
          label: "Users",
        },
      ],
    });
  }

  if (
    [
      "superadmin",
      "admin_purchasing",
      "staff_purchasing",
      "admin_cabang",
    ].includes(user?.role)
  ) {
    menuItems.push({
      key: "purchasing",
      label: "Purchasing",
      children: [
        ...(user?.role !==
        "staff_purchasing"
          ? [
              {
                key:
                  "/purchasing/vendors",
                label:
                  "Vendors",
              },
              {
                key:
                  "/purchasing/items",
                label:
                  "Items",
              },
            ]
          : []),

        {
          key:
            "/purchasing/purchase-orders",
          label:
            "Purchase Orders",
        },
      ],
    });
  }

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider>
        <div
          style={{
            color: "#fff",
            padding: "16px",
            fontWeight: "bold",
          }}
        >
          AnyarTech
        </div>

        <Menu
          theme="dark"
          mode="inline"
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            {user?.name} ({user?.role})
          </div>

          <Button
            danger
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Header>

        <Content
          style={{
            padding: "24px",
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

export default MainLayout;