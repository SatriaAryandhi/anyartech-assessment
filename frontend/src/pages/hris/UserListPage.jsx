import { useEffect, useState } from "react";

import {
  Card,
  Table,
  message,
  Button,
  Modal,
  Form,
  Input,
  Select,
} from "antd";

import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../../api/auth";

import {
  getBranches,
} from "../../api/hrm";

function UserListPage() {
  const [users, setUsers] =
    useState([]);

  const [
    branches,
    setBranches,
  ] = useState([]);

  const [loading, setLoading] =
    useState(false);

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [submitLoading, setSubmitLoading] =
    useState(false);

  const [actionLoading, setActionLoading] =
  useState(null);

  const [editingUser, setEditingUser] =
    useState(null);

  const [form] = Form.useForm();

  const flattenBranches = (
    branches
  ) => {
    let result = [];

    branches.forEach(
      (branch) => {
        result.push({
          id: branch.id,
          name: branch.name,
        });

        if (
          branch.children &&
          branch.children.length
        ) {
          result = [
            ...result,
            ...flattenBranches(
              branch.children
            ),
          ];
        }
      }
    );

    return result;
  };

  const loadBranches =
    async () => {
      try {
        const data =
          await getBranches();

        setBranches(
          flattenBranches(data)
        );
      } catch (error) {
        console.error(error);
      }
    };

  const loadUsers = async () => {
    try {
      setLoading(true);

      const data =
        await getUsers();

      setUsers(data);
    } catch (error) {
      console.error(error);

      message.error(
        "Gagal mengambil data user"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (
    values
  ) => {
    try {
      setSubmitLoading(true);

      const payload = {
        name: values.name,
        role: values.role,
        branch_id:
          values.branch_id || null,
      };

      if (editingUser) {
        await updateUser(
          editingUser.id,
          payload
        );

        message.success(
          "User berhasil diupdate"
        );
      } else {
        await createUser({
          ...payload,
          email: values.email,
          password:
            values.password,
        });

        message.success(
          "User berhasil dibuat"
        );
      }

      setIsModalOpen(false);

      setEditingUser(null);

      form.resetFields();

      await loadUsers();
    } catch (error) {
      console.error(error);

      message.error(
        "Proses gagal"
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);

    form.setFieldsValue({
      name: user.name,
      role: user.role,
      branch_id:
        user.branch_id,
    });

    setIsModalOpen(true);
  };

  const handleDeactivate =
    async (id) => {
      try {
        setActionLoading(id);

        await deleteUser(id);

        message.success(
          "User berhasil dinonaktifkan"
        );

        await loadUsers();
      } catch (error) {
        console.error(error);

        message.error(
          "Gagal menonaktifkan user"
        );
      } finally {
        setActionLoading(null);
      }
    };

  const handleActivate =
    async (id) => {
      try {
        setActionLoading(id);

        await updateUser(id, {
          is_active: 1,
        });

        message.success(
          "User berhasil diaktifkan"
        );

        await loadUsers();
      } catch (error) {
        console.error(error);

        message.error(
          "Gagal mengaktifkan user"
        );
      } finally {
        setActionLoading(null);
      }
    };

  useEffect(() => {
    loadUsers();
    loadBranches();
  }, []);

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
    },
    {
      title: "Name",
      dataIndex: "name",
    },
    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "Role",
      dataIndex: "role",
    },
    {
      title: "Branch",
      render: (_, record) => {
        const branch =
          branches.find(
            (branch) =>
              branch.id ===
              record.branch_id
          );

        return (
          branch?.name ||
          "-"
        );
      },
    },
    {
      title: "Active",
      dataIndex: "is_active",
      render: (value) =>
        value ? "Yes" : "No",
    },
    {
      title: "Action",
      render: (_, record) => (
        <div
          style={{
            display: "flex",
            gap: 8,
          }}
        >
          <Button
            onClick={() =>
              handleEdit(record)
            }
          >
            Edit
          </Button>

          {record.is_active === 1 ? (
            <Button
              danger
              loading={
                actionLoading ===
                record.id
              }
              onClick={() =>
                handleDeactivate(
                  record.id
                )
              }
            >
              Deactivate
            </Button>
          ) : (
            <Button
              type="primary"
              loading={
                actionLoading ===
                record.id
              }
              onClick={() =>
                handleActivate(
                  record.id
                )
              }
            >
              Activate
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <Card
      title="User Management"
      extra={
        <Button
          type="primary"
          onClick={() => {
          setEditingUser(null);

          form.resetFields();

          setIsModalOpen(true);
        }}
        >
          Add User
        </Button>
      }
    >
      <Table
        rowKey="id"
        columns={columns}
        dataSource={users}
        loading={loading}
      />

      <Modal
        title={
          editingUser
            ? "Edit User"
            : "Create User"
        }
        style={{ top: 20 }}
        open={isModalOpen}
        footer={null}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
      >
        <Form
          layout="vertical"
          form={form}
          onFinish={handleSubmit}
        >
          <Form.Item
            label="Name"
            name="name"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>

          {!editingUser && (
            <Form.Item
              label="Email"
              name="email"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input />
            </Form.Item>
          )}

          {!editingUser && (
            <Form.Item
              label="Password"
              name="password"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input.Password />
            </Form.Item>
          )}

          <Form.Item
            label="Role"
            name="role"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Select
              options={[
                {
                  label: "Superadmin",
                  value: "superadmin",
                },
                {
                  label: "Admin HRD",
                  value: "admin_hrd",
                },
                {
                  label: "Admin Cabang",
                  value: "admin_cabang",
                },
                {
                  label: "Karyawan",
                  value: "karyawan",
                },
                {
                  label:
                    "Admin Purchasing",
                  value:
                    "admin_purchasing",
                },
                {
                  label:
                    "Staff Purchasing",
                  value:
                    "staff_purchasing",
                },
              ]}
            />
          </Form.Item>

          <Form.Item
            label="Cabang"
            name="branch_id"
          >
            <Select
              allowClear
              placeholder="Pilih Cabang"
              options={branches.map(
                (branch) => ({
                  label: branch.name,
                  value: branch.id,
                })
              )}
            />
          </Form.Item>

          <Button
            block
            type="primary"
            htmlType="submit"
            loading={submitLoading}
          >
            Save
          </Button>
        </Form>
      </Modal>
    </Card>
  );
}

export default UserListPage;