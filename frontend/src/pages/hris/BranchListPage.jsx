import { useEffect, useState } from "react";

import {
  Table,
  Card,
  message,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  Popconfirm,
} from "antd";

import {
  getBranches,
  createBranch,
  updateBranch,
  deleteBranch,
} from "../../api/hrm";

function BranchListPage() {
  const [branches, setBranches] = useState([]);

  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [submitLoading, setSubmitLoading] = useState(false);

  const [editingBranch, setEditingBranch] = useState(null);

  const [form] = Form.useForm();

  const loadBranches = async () => {
    try {
      setLoading(true);

      const data = await getBranches();

      setBranches(data);
    } catch (error) {
      console.error(error);

      message.error("Gagal mengambil data branch");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (branch) => {
    setEditingBranch(branch);

    form.setFieldsValue({
      name: branch.name,
      code: branch.code,
      parent_id: branch.parent_id,
      address: branch.address,
    });

    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteBranch(id);

      message.success("Branch berhasil dihapus");

      await loadBranches();
    } catch (error) {
      console.error(error);

      message.error("Gagal menghapus branch");
    }
  };

  const handleSubmit = async (values) => {
    try {
      setSubmitLoading(true);

      if (editingBranch) {
        await updateBranch(editingBranch.id, {
          name: values.name,
          code: values.code,
          parent_id: values.parent_id || null,
          address: values.address || null,
        });

        message.success("Branch berhasil diupdate");
      } else {
        await createBranch({
          name: values.name,
          code: values.code,
          parent_id: values.parent_id || null,
          address: values.address || null,
        });

        message.success("Branch berhasil dibuat");
      }

      setIsModalOpen(false);

      setEditingBranch(null);

      form.resetFields();

      await loadBranches();
    } catch (error) {
      console.error(error);

      message.error("Proses gagal");
    } finally {
      setSubmitLoading(false);
    }
  };

  useEffect(() => {
    loadBranches();
  }, []);

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
    },
    {
      title: "Code",
      dataIndex: "code",
    },
    {
      title: "Name",
      dataIndex: "name",
    },
    {
      title: "Parent ID",
      dataIndex: "parent_id",
    },
    {
      title: "Address",
      dataIndex: "address",
    },
    {
      title: "Active",
      dataIndex: "is_active",
      render: (value) => (value ? "Yes" : "No"),
    },
    {
      title: "Action",
      render: (_, record) => (
        <Space>
          <Button
            onClick={() => handleEdit(record)}
          >
            Edit
          </Button>

          <Popconfirm
            title="Hapus branch?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button danger>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Branch Management"
      extra={
        <Button
          type="primary"
          onClick={() => {
            setEditingBranch(null);

            form.resetFields();

            setIsModalOpen(true);
          }}
        >
          Add Branch
        </Button>
      }
    >
      <Table
        rowKey="id"
        columns={columns}
        dataSource={branches}
        loading={loading}
      />

      <Modal
        title={
          editingBranch
            ? "Edit Branch"
            : "Create Branch"
        }
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingBranch(null);
          form.resetFields();
        }}
        footer={null}
        style={{ top: 20 }}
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
                message: "Name wajib diisi",
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Code"
            name="code"
            rules={[
              {
                required: true,
                message: "Code wajib diisi",
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Parent Branch"
            name="parent_id"
          >
            <Select
              allowClear
              options={branches.map((branch) => ({
                label: branch.name,
                value: branch.id,
              }))}
            />
          </Form.Item>

          <Form.Item
            label="Address"
            name="address"
          >
            <Input.TextArea rows={3} />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={submitLoading}
          >
            Save
          </Button>
        </Form>
      </Modal>
    </Card>
  );
}

export default BranchListPage;