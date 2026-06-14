import { useEffect, useState } from "react";

import {
  Space,
  InputNumber,
} from "antd";

import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Select,
  Row,
  Col,
  DatePicker,
  Input,
  Tag,
  message,
} from "antd";

import {
  getPurchaseOrders,
  createPurchaseOrder,
  getPurchaseOrder,
  updatePurchaseOrderItems,
  submitPurchaseOrder,
  approvePurchaseOrder,
  receivePurchaseOrder,
  cancelPurchaseOrder,
  rejectPurchaseOrder,
  getItems,
  getVendors,
} from "../../api/purchasing";

import { useAuth } from "../../context/AuthContext";

import {
  getBranchesForPO,
} from "../../api/hrm";

function PurchaseOrderListPage() {

  const { user } = useAuth();

  console.log(user);

  const [purchaseOrders, setPurchaseOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [vendors, setVendors] =
    useState([]);

  const [branches, setBranches] =
    useState([]);

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [submitLoading, setSubmitLoading] =
    useState(false);

  const [items, setItems] =
    useState([]);

  const [selectedPO, setSelectedPO] =
    useState(null);

  const [detailPO, setDetailPO] =
    useState(null);

  const [detailOpen, setDetailOpen] =
    useState(false);

  const [
    detailLoadingId,
    setDetailLoadingId,
  ] = useState(null);

  const [isItemsModalOpen, setIsItemsModalOpen] =
    useState(false);

  const [poItems, setPoItems] =
    useState([]);

  const [saveItemsLoading, setSaveItemsLoading] =
  useState(false);

  const [
    loadingManageItemsId,
    setLoadingManageItemsId,
  ] = useState(null);

  const [
    loadingSubmitId,
    setLoadingSubmitId,
  ] = useState(null);

  const [
    loadingApproveId,
    setLoadingApproveId,
  ] = useState(null);

  const [
    loadingReceiveId,
    setLoadingReceiveId,
  ] = useState(null);

  const [
    loadingCancelId,
    setLoadingCancelId,
  ] = useState(null);

  const [
    rejectModalOpen,
    setRejectModalOpen,
  ] = useState(false);

  const [
    selectedRejectPO,
    setSelectedRejectPO,
  ] = useState(null);

  const [
    rejectReason,
    setRejectReason,
  ] = useState("");

  const [
    rejectLoading,
    setRejectLoading,
  ] = useState(false);

  const [form] = Form.useForm();

  const [statusFilter, setStatusFilter] =
    useState();

  const [vendorFilter, setVendorFilter] =
    useState();

  const [branchFilter, setBranchFilter] =
    useState();

  const [
    dateRangeFilter,
    setDateRangeFilter,
  ] = useState(null);

  const [currentPage, setCurrentPage] =
    useState(1);

  const [totalData, setTotalData] =
    useState(0);

  const loadPurchaseOrders =
    async () => {
      try {
        setLoading(true);

        const response =
          await getPurchaseOrders({
            page: currentPage,
            status: statusFilter,
            vendor_id: vendorFilter,
            branch_id: branchFilter,

            start_date:
              dateRangeFilter?.[0]
                ?.format(
                  "YYYY-MM-DD"
                ),

            end_date:
              dateRangeFilter?.[1]
                ?.format(
                  "YYYY-MM-DD"
                ),
          });

        setPurchaseOrders(
          response.data || []
        );

        setTotalData(
          response.total || 0
        );
      } catch (error) {
        console.error(error);

        message.error(
          "Gagal mengambil data PO"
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

  const loadItems = async () => {
    try {
      const response =
        await getItems();

      setItems(
        response.data || []
      );
    } catch (error) {
      console.error(error);
    }
  };

  const loadBranches = async () => {
    try {
      const data =
        await getBranchesForPO();

      const flattenBranches = [];

      data.forEach((branch) => {
        flattenBranches.push(branch);

        if (branch.children) {
          flattenBranches.push(
            ...branch.children
          );
        }
      });

      setBranches(
        flattenBranches
      );
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadPurchaseOrders();
  }, [
    currentPage,
    statusFilter,
    vendorFilter,
    branchFilter,
  ]);

  useEffect(() => {
    loadVendors();
    loadBranches();
    loadItems();
  }, []);

  const handleSubmit = async (
    values
  ) => {
    try {
      setSubmitLoading(true);

      await createPurchaseOrder({
        branch_id:
          values.branch_id,
        vendor_id:
          values.vendor_id,
        tanggal_po:
          values.tanggal_po.format(
            "YYYY-MM-DD"
          ),
        tanggal_dibutuhkan:
          values.tanggal_dibutuhkan.format(
            "YYYY-MM-DD"
          ),
        catatan:
          values.catatan,
      });

      message.success(
        "PO berhasil dibuat"
      );

      setIsModalOpen(false);

      form.resetFields();

      await loadPurchaseOrders();
    } catch (error) {
      console.error(error);

      message.error(
        "Gagal membuat PO"
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDetailPO =
    async (poId) => {
      try {
        setDetailLoadingId(
          poId
        );

        const po =
          await getPurchaseOrder(
            poId
          );

        setDetailPO(po);

        setDetailOpen(true);
      } catch (error) {
        console.error(error);

        message.error(
          "Gagal mengambil detail PO"
        );
      } finally {
        setDetailLoadingId(
          null
        );
      }
    };

  const handleManageItems =
    async (poId) => {
      try {
        setLoadingManageItemsId(poId);

        const po =
          await getPurchaseOrder(
            poId
          );

        setSelectedPO(po);

        setPoItems(
          po.items?.map(
            (item) => ({
              item_id:
                item.item_id,
              quantity:
                Number(
                  item.quantity
                ),
              unit_price:
                Number(
                  item.unit_price
                ),
              notes:
                item.notes || "",
            })
          ) || []
        );

        setIsItemsModalOpen(
          true
        );
      } catch (error) {
        console.error(error);

        message.error(
          "Gagal mengambil detail PO"
        );
      } finally {
        setLoadingManageItemsId(null);
      }
    };

  const handleSaveItems =
    async () => {
      try {
        setSaveItemsLoading(true);

        await updatePurchaseOrderItems(
          selectedPO.id,
          {
            items: poItems,
          }
        );

        message.success(
          "Item PO berhasil disimpan"
        );

        setIsItemsModalOpen(
          false
        );

        await loadPurchaseOrders();
      } catch (error) {
        console.error(error);

        message.error(
          "Gagal menyimpan item PO"
        );
      } finally {
        setSaveItemsLoading(
          false
        );
      }
    };

  const handleSubmitPO =
    async (id) => {
      try {
        setLoadingSubmitId(id);

        await submitPurchaseOrder(
          id
        );

        message.success(
          "PO berhasil disubmit"
        );

        await loadPurchaseOrders();
      } catch (error) {
        console.error(error);

        message.error(
          error.response?.data
            ?.message ||
            "Gagal submit PO"
        );
      } finally {
        setLoadingSubmitId(
          null
        );
      }
    };

  const handleApprovePO =
    async (id) => {
      try {
        setLoadingApproveId(id);

        await approvePurchaseOrder(
          id
        );

        message.success(
          "PO berhasil diapprove"
        );

        await loadPurchaseOrders();
      } catch (error) {
        console.error(error);

        message.error(
          "Gagal approve PO"
        );
      } finally {
        setLoadingApproveId(
          null
        );
      }
    };

  const handleReceivePO =
    async (id) => {
      try {
        setLoadingReceiveId(id);

        await receivePurchaseOrder(
          id
        );

        message.success(
          "PO berhasil diterima"
        );

        await loadPurchaseOrders();
      } catch (error) {
        console.error(error);

        message.error(
          "Gagal receive PO"
        );
      } finally {
        setLoadingReceiveId(
          null
        );
      }
    };

  const handleCancelPO =
    async (id) => {
      try {
        setLoadingCancelId(id);

        await cancelPurchaseOrder(
          id
        );

        message.success(
          "PO berhasil dibatalkan"
        );

        await loadPurchaseOrders();
      } catch (error) {
        console.error(error);

        message.error(
          error?.response?.data
            ?.message ||
            "Gagal cancel PO"
        );
      } finally {
        setLoadingCancelId(
          null
        );
      }
    };

  const openRejectModal = (
    po
  ) => {
    setSelectedRejectPO(po);
    setRejectReason("");
    setRejectModalOpen(true);
  };

  const handleRejectPO =
    async () => {

      if (!rejectReason?.trim()) {
        message.error(
          "Alasan reject wajib diisi"
        );

        return;
      }

      try {
        setRejectLoading(true);

        await rejectPurchaseOrder(
          selectedRejectPO.id,
          rejectReason
        );

        message.success(
          "PO berhasil direject"
        );

        setRejectModalOpen(false);

        await loadPurchaseOrders();

      } catch (error) {
        console.error(error);

        message.error(
          error?.response?.data
            ?.message ||
            "Gagal reject PO"
        );

      } finally {
        setRejectLoading(false);
      }
    };

  const columns = [
    {
      title: "PO Number",
      dataIndex: "po_number",
    },
    {
      title: "Branch",
      dataIndex: "branch_name",
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (status) => {
        if (status === "draft") {
          return (
            <Tag color="default">
              Draft
            </Tag>
          );
        }

        if (
          status === "submitted"
        ) {
          return (
            <Tag color="blue">
              Submitted
            </Tag>
          );
        }

        if (
          status === "approved"
        ) {
          return (
            <Tag color="green">
              Approved
            </Tag>
          );
        }

        if (
          status === "rejected"
        ) {
          return (
            <Tag color="red">
              Rejected
            </Tag>
          );
        }

        if (
          status === "received"
        ) {
          return (
            <Tag color="cyan">
              Received
            </Tag>
          );
        }

        return (
          <Tag color="orange">
            Cancelled
          </Tag>
        );
      },
    },
    {
      title: "Total",
      dataIndex: "total_amount",
    },

    {
      title: "Action",
      render: (_, record) => (
        <Space>

          <Button
            loading={
              detailLoadingId ===
              record.id
            }
            onClick={() =>
              handleDetailPO(
                record.id
              )
            }
          >
            Detail
          </Button>

          {record.status ===
            "draft" && (
            <Button
              loading={
                loadingManageItemsId ===
                record.id
              }
              onClick={() =>
                handleManageItems(
                  record.id
                )
              }
            >
              Manage Items
            </Button>
          )}

          {record.status ===
            "draft" && (
            <Button
              type="primary"
              loading={
                loadingSubmitId ===
                record.id
              }
              onClick={() =>
                handleSubmitPO(
                  record.id
                )
              }
            >
              Submit
            </Button>
          )}

          {record.status ===
            "submitted" &&
            [
              "admin_purchasing",
              "superadmin",
            ].includes(
              user?.role
            ) && (
              <Button
                type="primary"
                loading={
                  loadingApproveId ===
                  record.id
                }
                onClick={() =>
                  handleApprovePO(
                    record.id
                  )
                }
              >
                Approve
              </Button>
          )}

          {record.status ===
            "approved" &&
            [
              "admin_cabang",
              "staff_purchasing",
            ].includes(
              user?.role
            ) &&
            user?.branch_id ===
              record.branch_id && (
              <Button
                loading={
                  loadingReceiveId ===
                  record.id
                }
                onClick={() =>
                  handleReceivePO(
                    record.id
                  )
                }
              >
                Receive
              </Button>
          )}

          {(
            record.status ===
              "draft" ||
            record.status ===
              "submitted"
          ) &&
            (
              record.requested_by ===
                user?.id ||
              user?.role ===
                "superadmin"
            ) && (
              <Button
                danger
                loading={
                  loadingCancelId ===
                  record.id
                }
                onClick={() =>
                  handleCancelPO(
                    record.id
                  )
                }
              >
                Cancel
              </Button>
          )}

          {record.status ===
            "submitted" &&
            [
              "admin_purchasing",
              "superadmin",
            ].includes(
              user?.role
            ) && (
              <Button
                danger
                onClick={() =>
                  openRejectModal(
                    record
                  )
                }
              >
                Reject
              </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Purchase Order Management"
      extra={
        <Button
          type="primary"
          onClick={() =>
            setIsModalOpen(true)
          }
        >
          Create PO
        </Button>
      }
    >
      <Row gutter={12}
      style={{ marginBottom: 16 }}>

        <Col span={6}>
          <Select
            allowClear
            placeholder="Status"
            style={{ width: "100%" }}
            onChange={setStatusFilter}
            options={[
              {
                label: "Draft",
                value: "draft",
              },
              {
                label: "Submitted",
                value: "submitted",
              },
              {
                label: "Approved",
                value: "approved",
              },
              {
                label: "Rejected",
                value: "rejected",
              },
              {
                label: "Received",
                value: "received",
              },
              {
                label: "Cancelled",
                value: "cancelled",
              },
            ]}
          />
        </Col>

        <Col span={6}>
          <Select
            allowClear
            placeholder="Vendor"
            style={{ width: "100%" }}
            onChange={setVendorFilter}
            options={vendors.map(
              (vendor) => ({
                label: vendor.name,
                value: vendor.id,
              })
            )}
          />
        </Col>

        <Col span={6}>
          <Select
            allowClear
            placeholder="Branch"
            style={{ width: "100%" }}
            onChange={setBranchFilter}
            options={branches.map(
              (branch) => ({
                label: branch.name,
                value: branch.id,
              })
            )}
          />
        </Col>

        <Col span={6}>
          <DatePicker.RangePicker
            style={{
              width: "100%",
            }}
            onChange={async (
              dates
            ) => {
              setDateRangeFilter(
                dates
              );

              setCurrentPage(1);

              await loadPurchaseOrders();
            }}
          />
        </Col>

      </Row>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={purchaseOrders}
        loading={loading}
        pagination={{
          current: currentPage,
          total: totalData,
          pageSize: 10,
          onChange: (page) =>
            setCurrentPage(page),
        }}
      />

      <Modal
        title="Create Purchase Order"
        open={isModalOpen}
        footer={null}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        style={{ top: 20 }}
      >
        <Form
          layout="vertical"
          form={form}
          onFinish={handleSubmit}
        >
          <Form.Item
            label="Branch"
            name="branch_id"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Select
              options={branches
                .filter(
                  (branch) =>
                    branch.is_active ===
                    1
                )
                .map((branch) => ({
                  label:
                    branch.name,
                  value:
                    branch.id,
                }))}
            />
          </Form.Item>

          <Form.Item
            label="Vendor"
            name="vendor_id"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Select
              options={vendors
                .filter(
                  (vendor) =>
                    vendor.is_active ===
                    1
                )
                .map((vendor) => ({
                  label:
                    vendor.name,
                  value:
                    vendor.id,
                }))
              }
            />
          </Form.Item>

          <Form.Item
            label="Tanggal PO"
            name="tanggal_po"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <DatePicker
              style={{
                width: "100%",
              }}
            />
          </Form.Item>

          <Form.Item
            label="Tanggal Dibutuhkan"
            name="tanggal_dibutuhkan"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <DatePicker
              style={{
                width: "100%",
              }}
            />
          </Form.Item>

          <Form.Item
            label="Catatan"
            name="catatan"
          >
            <Input.TextArea />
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
        title={`Manage Items - ${
          selectedPO?.po_number || ""
        }`}
        open={isItemsModalOpen}
        onCancel={() =>
          setIsItemsModalOpen(false)
        }
        footer={null}
        width={900}
      >
        <Table
          rowKey={(record, index) =>
            index
          }
          pagination={false}
          dataSource={poItems}
          columns={[
            {
              title: "Item",
              render: (_, record) => {
                const index =
                  poItems.indexOf(
                    record
                  );

                return (
                  <Select
                    style={{
                      width: 220,
                    }}
                    value={
                      record.item_id
                    }
                    options={items.map(
                      (item) => ({
                        label:
                          item.name,
                        value:
                          item.id,
                      })
                    )}
                    onChange={(
                      value
                    ) => {
                      const copy =
                        [...poItems];

                      copy[
                        index
                      ].item_id =
                        value;

                      setPoItems(
                        copy
                      );
                    }}
                  />
                );
              },
            },
            {
              title: "Qty",
              render: (_, record) => {
                const index =
                  poItems.indexOf(
                    record
                  );

                return (
                  <InputNumber
                    min={1}
                    value={
                      record.quantity
                    }
                    onChange={(
                      value
                    ) => {
                      const copy =
                        [...poItems];

                      copy[
                        index
                      ].quantity =
                        value;

                      setPoItems(
                        copy
                      );
                    }}
                  />
                );
              },
            },
            {
              title: "Price",
              render: (_, record) => {
                const index =
                  poItems.indexOf(
                    record
                  );

                return (
                  <InputNumber
                    min={0}
                    value={
                      record.unit_price
                    }
                    onChange={(
                      value
                    ) => {
                      const copy =
                        [...poItems];

                      copy[
                        index
                      ].unit_price =
                        value;

                      setPoItems(
                        copy
                      );
                    }}
                  />
                );
              },
            },
            {
              title: "Notes",
              render: (_, record) => {
                const index =
                  poItems.indexOf(
                    record
                  );

                return (
                  <Input
                    value={
                      record.notes
                    }
                    onChange={(e) => {
                      const copy =
                        [...poItems];

                      copy[
                        index
                      ].notes =
                        e.target.value;

                      setPoItems(
                        copy
                      );
                    }}
                  />
                );
              },
            },
            {
              title: "Action",
              render: (_, record) => {
                const index =
                  poItems.indexOf(
                    record
                  );

                return (
                  <Button
                    danger
                    onClick={() => {
                      const copy =
                        [...poItems];

                      copy.splice(
                        index,
                        1
                      );

                      setPoItems(
                        copy
                      );
                    }}
                  >
                    Remove
                  </Button>
                );
              },
            },
          ]}
        />

        <Space
          style={{
            marginTop: 16,
          }}
        >
          <Button
            onClick={() =>
              setPoItems([
                ...poItems,
                {
                  item_id: null,
                  quantity: 1,
                  unit_price: 0,
                  notes: "",
                },
              ])
            }
          >
            Add Row
          </Button>
          <Button
            type="primary"
            loading={
              saveItemsLoading
            }
            onClick={
              handleSaveItems
            }
          >
            Save Items
          </Button>
        </Space>
      </Modal>

      <Modal
        title="Reject Purchase Order"
        open={rejectModalOpen}
        onCancel={() =>
          setRejectModalOpen(false)
        }
        onOk={handleRejectPO}
        confirmLoading={
          rejectLoading
        }
      >
        <Input.TextArea
          rows={4}
          value={rejectReason}
          onChange={(e) =>
            setRejectReason(
              e.target.value
            )
          }
          placeholder="Masukkan alasan reject"
        />
      </Modal>

      <Modal
        title="Purchase Order Detail"
        style={{ top: 20 }}
        open={detailOpen}
        onCancel={() =>
          setDetailOpen(false)
        }
        footer={null}
        width={900}
      >
        {detailPO && (
          <>
            <Card
              title="Informasi PO"
              size="small"
              style={{
                marginBottom: 12,
              }}
            >
              <p>
                <b>PO Number:</b>{" "}
                {detailPO.po_number}
              </p>

              <p>
                <b>Branch:</b>{" "}
                {detailPO.branch_name}
              </p>

              <p>
                <b>Vendor:</b>{" "}
                {detailPO.vendor?.name || "-"}
              </p>

              <p>
                <b>Status:</b>{" "}
                {detailPO.status}
              </p>

              <p>
                <b>Total:</b>{" "}
                {detailPO.total_amount}
              </p>

              <p>
                <b>Catatan:</b>{" "}
                {detailPO.catatan || "-"}
              </p>
            </Card>

            <Table
              rowKey="id"
              pagination={false}
              dataSource={
                detailPO.items || []
              }
              columns={[
                {
                  title: "Item",
                  dataIndex:
                    "item_name",
                },
                {
                  title: "Qty",
                  dataIndex:
                    "quantity",
                },
                {
                  title: "Unit",
                  dataIndex:
                    "unit",
                },
                {
                  title: "Price",
                  dataIndex:
                    "unit_price",
                },
                {
                  title: "Subtotal",
                  dataIndex:
                    "subtotal",
                },
              ]}
            />
          </>
        )}
      </Modal>
    </Card>
  );
}

export default PurchaseOrderListPage;