import { useEffect, useState } from "react";

import {
  Table,
  Card,
  Button,
  Modal,
  Form,
  Select,
  Input,
  InputNumber,
  message,
  Space,
  Popconfirm,
} from "antd";

import {
  getVendors,
  createVendor,
  updateVendor,
  deleteVendor,
  getVendorPurchaseHistory,
} from "../../api/purchasing";

function VendorListPage() {
  const [vendors, setVendors] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [submitLoading, setSubmitLoading] =
    useState(false);

  const [editingVendor, setEditingVendor] =
    useState(null);

  const [detailVendor, setDetailVendor] =
    useState(null);

  const [purchaseHistory, setPurchaseHistory] =
    useState([]);

  const [detailOpen, setDetailOpen] =
    useState(false);

  const [detailLoading, setDetailLoading] =
    useState(false);

  const [detailVendorId, setDetailVendorId] =
    useState(null);

  const [form] = Form.useForm();

  const [search, setSearch] =
    useState("");

  const [activeFilter, setActiveFilter] =
    useState();

  const [currentPage, setCurrentPage] =
    useState(1);

  const [total, setTotal] =
    useState(0);

  const loadVendors = async () => {
    try {
      setLoading(true);

      const response =
        await getVendors({
          page: currentPage,
          search,
          is_active: activeFilter,
        });

      setTotal(
        response.total || 0
      );

      setVendors(
        response.data || []
      );
    } catch (error) {
      console.error(error);

      message.error(
        "Gagal mengambil data vendor"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (vendor) => {
    setEditingVendor(vendor);

    form.setFieldsValue({
      name: vendor.name,
      code: vendor.code,
      contact_person:
        vendor.contact_person,
      phone: vendor.phone,
      email: vendor.email,
      address: vendor.address,
      npwp: vendor.npwp,
      payment_term_days:
        vendor.payment_term_days,
    });

    setIsModalOpen(true);
  };

  const handleDetail = async (
    vendor
  ) => {
    try {
      setDetailLoading(true);
      setDetailVendorId(vendor.id);

      const history =
        await getVendorPurchaseHistory(
          vendor.id
        );

      setDetailVendor(vendor);

      setPurchaseHistory(
        history
      );

      setDetailOpen(true);
    } catch (error) {
      console.error(error);

      message.error(
        "Gagal mengambil riwayat vendor"
      );
    } finally {
      setDetailLoading(false);
      setDetailVendorId(null);
    }
  };

  const handleDelete = async (
    id
  ) => {
    try {
      await deleteVendor(id);

      message.success(
        "Vendor berhasil dinonaktifkan"
      );

      await loadVendors();
    } catch (error) {
      console.error(error);

      message.error(
        "Gagal menghapus vendor"
      );
    }
  };

  const handleSubmit = async (
    values
  ) => {
    try {
      setSubmitLoading(true);

      const payload = {
        name: values.name,
        code: values.code,
        contact_person:
          values.contact_person,
        phone: values.phone,
        email: values.email,
        address: values.address,
        npwp: values.npwp,
        payment_term_days:
          values.payment_term_days,
      };

      if (editingVendor) {
        await updateVendor(
          editingVendor.id,
          payload
        );

        message.success(
          "Vendor berhasil diupdate"
        );
      } else {
        await createVendor(
          payload
        );

        message.success(
          "Vendor berhasil dibuat"
        );
      }

      setIsModalOpen(false);

      setEditingVendor(null);

      form.resetFields();

      await loadVendors();
    } catch (error) {
      console.error(error);

      message.error(
        "Proses gagal"
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, [
    currentPage,
    search,
    activeFilter,
  ]);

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
      title: "Vendor",
      dataIndex: "name",
    },
    {
      title: "Contact Person",
      dataIndex: "contact_person",
    },
    {
      title: "Phone",
      dataIndex: "phone",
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
        <Space>
          <Button
            onClick={() =>
              handleEdit(record)
            }
          >
            Edit
          </Button>

          <Button
            loading={
              detailVendorId === record.id
            }
            onClick={() =>
              handleDetail(record)
            }
          >
            Detail
          </Button>

          <Popconfirm
            title="Nonaktifkan vendor?"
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
      title="Vendor Management"
      extra={
        <Button
          type="primary"
          onClick={() => {
            setEditingVendor(
              null
            );

            form.resetFields();

            setIsModalOpen(true);
          }}
        >
          Add Vendor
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
        dataSource={vendors}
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
          editingVendor
            ? "Edit Vendor"
            : "Create Vendor"
        }
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);

          setEditingVendor(
            null
          );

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
            label="Vendor Name"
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
            label="Contact Person"
            name="contact_person"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Phone"
            name="phone"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Address"
            name="address"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input.TextArea />
          </Form.Item>

          <Form.Item
            label="NPWP"
            name="npwp"
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Payment Term (Days)"
            name="payment_term_days"
            rules={[
              {
                required: true,
              },
            ]}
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

      <Modal
        title="Vendor Detail"
        open={detailOpen}
        footer={null}
        onCancel={() => {
          setDetailOpen(false);
        }}
        style={{ top: 20 }}
      >
        {detailVendor && (
          <>
            <Card
              size="small"
              title="Informasi Vendor"
              style={{
                marginBottom: 12,
              }}
            >
              <p>
                <b>Nama:</b>{" "}
                {detailVendor.name}
              </p>

              <p>
                <b>Kode:</b>{" "}
                {detailVendor.code}
              </p>

              <p>
                <b>Contact:</b>{" "}
                {detailVendor.contact_person}
              </p>

              <p>
                <b>Phone:</b>{" "}
                {detailVendor.phone}
              </p>

              <p>
                <b>Email:</b>{" "}
                {detailVendor.email}
              </p>
            </Card>

            <Card
              size="small"
              title="Purchase History"
            >
              {purchaseHistory.length ? (
                purchaseHistory.map(
                  (po) => (
                    <div
                      key={po.id}
                      style={{
                        marginBottom: 12,
                      }}
                    >
                      <p>
                        <b>PO:</b>{" "}
                        {po.po_number}
                      </p>

                      <p>
                        <b>Status:</b>{" "}
                        {po.status}
                      </p>

                      <p>
                        <b>Total:</b>{" "}
                        {po.total_amount}
                      </p>
                    </div>
                  )
                )
              ) : (
                <p>
                  Belum ada
                  riwayat PO
                </p>
              )}
            </Card>
          </>
        )}
      </Modal>
    </Card>
  );
}

export default VendorListPage;