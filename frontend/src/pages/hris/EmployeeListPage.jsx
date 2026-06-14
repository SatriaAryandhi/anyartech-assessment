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
  DatePicker,
  Tag,
  Space,
  Popconfirm,
} from "antd";

import dayjs from "dayjs";

import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getBranches,
  getPositions,
  getEmployeeOrgTree,
} from "../../api/hrm";

function EmployeeListPage() {
  const [employees, setEmployees] =
    useState([]);

  const [currentPage, setCurrentPage] =
    useState(1);

  const [total, setTotal] =
    useState(0);

  const [perPage, setPerPage] =
    useState(10);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [branchFilter, setBranchFilter] =
    useState("");

  const [levelFilter, setLevelFilter] =
    useState("");

  const [divisionFilter, setDivisionFilter] =
    useState("");

  const [branches, setBranches] =
    useState([]);

  const [positions, setPositions] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [submitLoading, setSubmitLoading] =
    useState(false);
  
  const [editingEmployee, setEditingEmployee] =
    useState(null);

  const [orgTreeOpen,
    setOrgTreeOpen] =
      useState(false);
      
  const [detailEmployee,
    setDetailEmployee] =
      useState(null);

  const [orgTreeData,
    setOrgTreeData] =
      useState(null);

  const [orgTreeLoading,
    setOrgTreeLoading] =
      useState(false);

  const [selectedOrgTreeId,
    setSelectedOrgTreeId] =
      useState(null);

  const divisionOptions = [
    ...new Set(
      positions.map(
        (position) =>
          position.division
      )
    ),
  ].map((division) => ({
    label: division,
    value: division,
  }));

  const [form] = Form.useForm();

  const selectedBranchId =
    Form.useWatch(
      "branch_id",
      form
    );

  const loadEmployees = async (
    page = currentPage
  ) => {
    try {
      setLoading(true);

      const response =
        await getEmployees({
          search,
          status: statusFilter,
          branch_id: branchFilter,
          level: levelFilter,
          division: divisionFilter,
          page,
        });

      setEmployees(
        response.data || []
      );

      setCurrentPage(
        response.current_page
      );

      setTotal(
        response.total
      );

      setPerPage(
        response.per_page
      );
    } catch (error) {
      console.error(error);

      message.error(
        "Gagal mengambil data employee"
      );
    } finally {
      setLoading(false);
    }
  };

  const loadBranches = async () => {
    try {
      const data =
        await getBranches();

      const flattenBranches = [];

      data.forEach((branch) => {
        flattenBranches.push(branch);

        if (branch.children) {
          flattenBranches.push(
            ...branch.children
          );
        }
      });

      setBranches(flattenBranches);
    } catch (error) {
      console.error(error);
    }
  };

  const loadPositions = async () => {
    try {
      const data =
        await getPositions();

      const flattenTree = (
        items
      ) => {
        let result = [];

        items.forEach((item) => {
          result.push(item);

          if (
            item.sub_positions &&
            item.sub_positions.length
          ) {
            result = result.concat(
              flattenTree(
                item.sub_positions
              )
            );
          }
        });

        return result;
      };

      setPositions(
        flattenTree(data)
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (
    values
  ) => {
    try {
      setSubmitLoading(true);

      const payload = {
        user_id: 1,

        nama_lengkap:
          values.nama_lengkap,

        nomor_induk_karyawan:
          values.nomor_induk_karyawan,

        alamat: values.alamat,

        branch_id:
          values.branch_id,

        position_id:
          values.position_id,

        tanggal_gabung:
          values.tanggal_gabung.format(
            "YYYY-MM-DD"
          ),

        tanggal_mulai_kontrak:
          values.tanggal_mulai_kontrak.format(
            "YYYY-MM-DD"
          ),

        tanggal_akhir_kontrak:
          values.tanggal_akhir_kontrak
            ? values.tanggal_akhir_kontrak.format(
                "YYYY-MM-DD"
              )
            : null,

        status: values.status,
      };

      if (editingEmployee) {
        await updateEmployee(
          editingEmployee.id,
          payload
        );

        message.success(
          "Employee berhasil diupdate"
        );
      } else {
        await createEmployee(payload);

        message.success(
          "Employee berhasil dibuat"
        );
      }

      setIsModalOpen(false);

      setEditingEmployee(null);

      form.resetFields();

      await loadEmployees();
    } catch (error) {
      console.error(error);
      
      console.log(
  JSON.stringify(
    error.response?.data,
    null,
    2
  )
);

      message.error(
        "Gagal membuat employee"
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);

    form.setFieldsValue({
      nama_lengkap:
        employee.nama_lengkap,

      nomor_induk_karyawan:
        employee.nomor_induk_karyawan,

      alamat: employee.alamat,

      branch_id:
        employee.branch_id,

      position_id:
        employee.position_id,

      tanggal_gabung:
        dayjs(
          employee.tanggal_gabung
        ),

      tanggal_mulai_kontrak:
        dayjs(
          employee.tanggal_mulai_kontrak
        ),

      tanggal_akhir_kontrak:
        employee.tanggal_akhir_kontrak
          ? dayjs(
              employee.tanggal_akhir_kontrak
            )
          : null,

      status: employee.status,
    });

    setIsModalOpen(true);
  };

  const handleDetail =
    async (employee) => {
      try {
        setSelectedOrgTreeId(
          employee.id
        );

        setOrgTreeLoading(true);

        const response =
          await getEmployeeOrgTree(
            employee.id
          );

        setOrgTreeData(
          response.data
        );

        setDetailEmployee(
          employee
        );

        setOrgTreeOpen(true);
      } catch (error) {
        console.error(error);

        message.error(
          "Gagal mengambil Hierarchy"
        );
      } finally {
        setOrgTreeLoading(false);

        setSelectedOrgTreeId(
          null
        );
      }
    };

  const handleDelete = async (id) => {
    try {
      await deleteEmployee(id);

      message.success(
        "Employee berhasil dihapus"
      );

      await loadEmployees();
    } catch (error) {
      console.error(error);

      message.error(
        "Gagal menghapus employee"
      );
    }
  };

  useEffect(() => {
    loadEmployees();
    loadBranches();
    loadPositions();
  }, []);

  const columns = [
    {
      title: "NIK",
      dataIndex: "nomor_induk_karyawan",
    },

    {
      title: "Nama",
      dataIndex: "nama_lengkap",
    },

    {
      title: "Branch",
      render: (_, record) =>
        record.branch?.name || "-",
    },

    {
      title: "Position",
      render: (_, record) =>
        record.position?.name || "-",
    },

    {
      title: "Status",
      dataIndex: "status",
      render: (status) => {
        if (status === "aktif") {
          return (
            <Tag color="green">
              Aktif
            </Tag>
          );
        }

        if (status === "nonaktif") {
          return (
            <Tag color="red">
              Nonaktif
            </Tag>
          );
        }

        if (status === "kontrak_berakhir") {
          return (
            <Tag color="orange">
              Kontrak Berakhir
            </Tag>
          );
        }

        return status;
      },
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
                orgTreeLoading &&
                selectedOrgTreeId ===
                  record.id
              }
              onClick={() =>
                handleDetail(record)
              }
            >
              Detail
            </Button>

          <Popconfirm
            title="Hapus employee?"
            onConfirm={() =>
              handleDelete(record.id)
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
      title="Employee Management"
      extra={
        <Button
          type="primary"
          onClick={() =>
            setIsModalOpen(true)
          }
        >
          Add Employee
        </Button>
      }
    >

      <div
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 16,
          alignItems: "center",
        }}
      >
        <Input
          placeholder="Cari nama atau NIK..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          style={{
            flex: 1,
          }}
        />

        <Select
          placeholder="Status"
          allowClear
          style={{
            width: 180,
          }}
          value={
            statusFilter || undefined
          }
          onChange={(value) =>
            setStatusFilter(
              value || ""
            )
          }
          options={[
            {
              label: "Aktif",
              value: "aktif",
            },
            {
              label: "Nonaktif",
              value: "nonaktif",
            },
            {
              label:
                "Kontrak Berakhir",
              value:
                "kontrak_berakhir",
            },
          ]}
        />

        <Select
          placeholder="Branch"
          allowClear
          style={{
            width: 220,
          }}
          value={
            branchFilter || undefined
          }
          onChange={(value) =>
            setBranchFilter(
              value || ""
            )
          }
          options={branches.map(
            (branch) => ({
              label: branch.name,
              value: branch.id,
            })
          )}
        />

        <Select
          placeholder="Level"
          allowClear
          style={{
            width: 120,
          }}
          value={
            levelFilter || undefined
          }
          onChange={(value) =>
            setLevelFilter(
              value || ""
            )
          }
          options={[
            {
              label: "Level 1",
              value: 1,
            },
            {
              label: "Level 2",
              value: 2,
            },
            {
              label: "Level 3",
              value: 3,
            },
            {
              label: "Level 4",
              value: 4,
            },
          ]}
        />

        <Select
          placeholder="Division"
          allowClear
          style={{
            width: 180,
          }}
          value={
            divisionFilter || undefined
          }
          onChange={(value) =>
            setDivisionFilter(
              value || ""
            )
          }
          options={divisionOptions}
        />

        <Button
          type="primary"
          onClick={() =>
            loadEmployees(1)
          }
        >
          Search
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={employees}
        loading={loading}
        pagination={{
          current: currentPage,
          total: total,
          pageSize: perPage,
          onChange: (page) => {
            loadEmployees(page);
          },
        }}
      />

      <Modal
        title={
          editingEmployee
            ? "Edit Employee"
            : "Create Employee"
        }
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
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
            label="Nama Lengkap"
            name="nama_lengkap"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="NIK"
            name="nomor_induk_karyawan"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Alamat"
            name="alamat"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input.TextArea />
          </Form.Item>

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
              onChange={() => {
                form.setFieldValue(
                  "position_id",
                  null
                );
              }}
              options={branches.map(
                (branch) => ({
                  label: branch.name,
                  value: branch.id,
                })
              )}
            />
          </Form.Item>

          <Form.Item
            label="Position"
            name="position_id"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Select
              options={positions
                .filter(
                  (position) =>
                    position.branch_id === null ||
                    position.branch_id ===
                      selectedBranchId
                )
                .map((position) => ({
                  label: `${position.name} (Level ${position.level})`,
                  value: position.id,
                }))}
            />
          </Form.Item>

          <Form.Item
            label="Tanggal Gabung"
            name="tanggal_gabung"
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
            label="Tanggal Mulai Kontrak"
            name="tanggal_mulai_kontrak"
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
            label="Tanggal Akhir Kontrak"
            name="tanggal_akhir_kontrak"
          >
            <DatePicker
              style={{
                width: "100%",
              }}
            />
          </Form.Item>

          <Form.Item
            label="Status"
            name="status"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Select
              options={[
                {
                  label:
                    "Aktif",
                  value:
                    "aktif",
                },
                {
                  label:
                    "Nonaktif",
                  value:
                    "nonaktif",
                },
                {
                  label:
                    "Kontrak Berakhir",
                  value:
                    "kontrak_berakhir",
                },
              ]}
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
        title="Employee Detail"
        open={orgTreeOpen}
        onCancel={() =>
          setOrgTreeOpen(false)
        }
        footer={null}
        style={{ top: 20 }}
      >
        {orgTreeLoading ? (
          <p>Loading...</p>
        ) : orgTreeData ? (
          <>
            <Card
              size="small"
              title="Informasi Karyawan"
              style={{
                marginBottom: 12,
              }}
            >
              <p>
                <b>Nama:</b>{" "}
                {detailEmployee?.nama_lengkap}
              </p>

              <p>
                <b>NIK:</b>{" "}
                {detailEmployee?.nomor_induk_karyawan}
              </p>

              <p>
                <b>Alamat:</b>{" "}
                {detailEmployee?.alamat}
              </p>

              <p>
                <b>Cabang:</b>{" "}
                {detailEmployee?.branch?.name}
              </p>

              <p>
                <b>Jabatan:</b>{" "}
                {detailEmployee?.position?.name}
              </p>

              <p>
                <b>Status:</b>{" "}
                {detailEmployee?.status}
              </p>
            </Card>

            <Card
              size="small"
              title="Atasan"
              style={{
                marginBottom: 12,
              }}
            >
              {orgTreeData.atasan ? (
                <>
                  <p>
                    <b>Nama:</b>{" "}
                    {orgTreeData.atasan.nama}
                  </p>

                  <p>
                    <b>Jabatan:</b>{" "}
                    {orgTreeData.atasan.jabatan}
                  </p>
                </>
              ) : (
                <p>Tidak ada atasan</p>
              )}
            </Card>

            <Card
              size="small"
              title="Bawahan"
            >
              {orgTreeData.bawahan
                ?.length ? (
                orgTreeData.bawahan.map(
                  (
                    bawahan,
                    index
                  ) => (
                    <Card
                      key={index}
                      size="small"
                      style={{
                        marginBottom: 8,
                      }}
                    >
                      <p>
                        <b>Nama:</b>{" "}
                        {bawahan.nama}
                      </p>

                      <p>
                        <b>Jabatan:</b>{" "}
                        {bawahan.jabatan}
                      </p>
                    </Card>
                  )
                )
              ) : (
                <p>Tidak ada bawahan</p>
              )}
            </Card>
          </>
        ) : null}
      </Modal>
    </Card>
  );
}

export default EmployeeListPage;