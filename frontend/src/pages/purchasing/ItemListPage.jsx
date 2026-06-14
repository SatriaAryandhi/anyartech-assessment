import { useEffect, useState } from "react";

import {
  Table,
  Card,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Space,
  Popconfirm,
} from "antd";

import {
  getItems,
  createItem,
  updateItem,
  deleteItem,
  getVendors,
} from "../../api/purchasing";

function ItemListPage() {
  const [items, setItems] =
    useState([]);

  const [vendors, setVendors] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [submitLoading, setSubmitLoading] =
    useState(false);

  const [editingItem, setEditingItem] =
    useState(null);

  const [form] = Form.useForm();

  const [search, setSearch] =
    useState("");

  const [categoryFilter, setCategoryFilter] =
    useState();

  const [activeFilter, setActiveFilter] =
    useState();

  const [currentPage, setCurrentPage] =
    useState(1);

  const [total, setTotal] =
    useState(0);

  const loadItems = async () => {
    try {
      setLoading(true);

      const response =
        await getItems({
          page: currentPage,
          search,
          category: categoryFilter,
          is_active: activeFilter,
        });

      setItems(
        response.data || []
      );

      setTotal(
        response.total || 0
      );
    } catch (error) {
      console.error(error);

      message.error(
        "Gagal mengambil data item"
      );
    } finally {
      setLoading(false);
    }
  };

  const loadVendors = async () => {
    try {
      const response =
        await getVendors();

      setVendors(
        response.data || []
      );
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadItems();
  }, [
    currentPage,
    search,
    categoryFilter,
    activeFilter,
  ]);

  useEffect(() => {
    loadVendors();
  }, []);

  const handleEdit = (item) => {
    setEditingItem(item);

    form.setFieldsValue({
      code: item.code,
      name: item.name,
      description:
        item.description,
      category:
        item.category,
      unit: item.unit,
      default_vendor_id:
        item.default_vendor_id,
      last_price:
        item.last_price,
    });

    setIsModalOpen(true);
  };

  const handleDelete = async (
    id
  ) => {
    try {
      await deleteItem(id);

      message.success(
        "Item berhasil dihapus"
      );

      await loadItems();
    } catch (error) {
      console.error(error);

      message.error(
        "Gagal menghapus item"
      );
    }
  };

  const handleSubmit = async (
    values
  ) => {
    try {
      setSubmitLoading(true);

      const payload = {
        code: values.code,
        name: values.name,
        description:
          values.description,
        category:
          values.category,
        unit: values.unit,
        default_vendor_id:
          values.default_vendor_id,
        last_price:
          values.last_price,
      };

      if (editingItem) {
        await updateItem(
          editingItem.id,
          payload
        );

        message.success(
          "Item berhasil diupdate"
        );
      } else {
        await createItem(
          payload
        );

        message.success(
          "Item berhasil dibuat"
        );
      }

      setIsModalOpen(false);

      setEditingItem(null);

      form.resetFields();

      await loadItems();
    } catch (error) {
      console.error(error);

      message.error(
        "Proses gagal"
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  const columns = [
    {
      title: "Code",
      dataIndex: "code",
    },
    {
      title: "Name",
      dataIndex: "name",
    },
    {
      title: "Category",
      dataIndex: "category",
    },
    {
      title: "Unit",
      dataIndex: "unit",
    },
    {
      title: "Vendor",
      render: (_, record) =>
        record.default_vendor
          ?.name || "-",
    },
    {
      title: "Price",
      dataIndex: "last_price",
    },
    {
      title: "Action",
      render: (_, record) => (
        <Space>
          <Button
            onClick={() =>
              handleEdit(record)
            }
          >
            Edit
          </Button>

          <Popconfirm
            title="Hapus item?"
            onConfirm={() =>
              handleDelete(
                record.id
              )
            }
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
      title="Item Management"
      extra={
        <Button
          type="primary"
          onClick={() => {
            setEditingItem(
              null
            );

            form.resetFields();

            setIsModalOpen(true);
          }}
        >
          Add Item
        </Button>
      }
    >

      <Space
        style={{
          marginBottom: 16,
        }}
      >
        <Input
          placeholder="Search"
          allowClear
          onChange={(e) =>
            setSearch(
              e.target.value
            )
          }
        />

        <Input
          placeholder="Category"
          allowClear
          onChange={(e) =>
            setCategoryFilter(
              e.target.value
            )
          }
        />

        <Select
          allowClear
          placeholder="Status"
          style={{
            width: 150,
          }}
          onChange={
            setActiveFilter
          }
          options={[
            {
              label: "Active",
              value: 1,
            },
            {
              label: "Inactive",
              value: 0,
            },
          ]}
        />
      </Space>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={items}
        loading={loading}
        pagination={{
          current: currentPage,
          total,
          onChange: (page) =>
            setCurrentPage(page),
        }}
      />

      <Modal
        title={
          editingItem
            ? "Edit Item"
            : "Create Item"
        }
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);

          setEditingItem(null);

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
            label="Code"
            name="code"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Item Name"
            name="name"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
          >
            <Input.TextArea />
          </Form.Item>

          <Form.Item
            label="Category"
            name="category"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Unit"
            name="unit"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Default Vendor"
            name="default_vendor_id"
          >
            <Select
              allowClear
              options={vendors
                .filter(
                  (vendor) =>
                    vendor.is_active === 1
                )
                .map((vendor) => ({
                  label: vendor.name,
                  value: vendor.id,
                }))
              }
            />
          </Form.Item>

          <Form.Item
            label="Last Price"
            name="last_price"
          >
            <InputNumber
              style={{
                width: "100%",
              }}
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={
              submitLoading
            }
          >
            Save
          </Button>
        </Form>
      </Modal>
    </Card>
  );
}

export default ItemListPage;