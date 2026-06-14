import { useAuth } from "../context/AuthContext";

import {
  useEffect,
  useState,
} from "react";

import {
  Row,
  Col,
  Card,
  List,
  Table,
  Tag,
} from "antd";

import {
  getEmployees,
  getBranches,
} from "../api/hrm";

import {
  getPurchaseOrders,
} from "../api/purchasing";

function DashboardPage() {
  const { user } = useAuth();

  const isHrisDashboard =
    ["superadmin", "admin_hrd"].includes(
      user?.role
    );

  const isPurchasingDashboard =
    [
      "superadmin",
      "admin_purchasing",
      "admin_cabang",
      "staff_purchasing",
    ].includes(user?.role);

  const [
    activeEmployeeCount,
    setActiveEmployeeCount,
  ] = useState(0);

  const [
    branchCount,
    setBranchCount,
  ] = useState(0);

  const [
    divisionStats,
    setDivisionStats,
  ] = useState([]);

  const [
    expiringContracts,
    setExpiringContracts,
  ] = useState([]);

  const [
    totalPoThisMonth,
    setTotalPoThisMonth,
  ] = useState(0);

  const [
    pendingPoCount,
    setPendingPoCount,
  ] = useState(0);

  const [
    totalPoAmount,
    setTotalPoAmount,
  ] = useState(0);

  const [
    recentPurchaseOrders,
    setRecentPurchaseOrders,
  ] = useState([]);

  const [
    draftCount,
    setDraftCount,
  ] = useState(0); 

  const [
    approvedCount,
    setApprovedCount,
  ] = useState(0);

  const [
    rejectedCount,
    setRejectedCount,
  ] = useState(0);

  const [
    receivedCount,
    setReceivedCount,
  ] = useState(0);

  const [
    cancelledCount,
    setCancelledCount,
  ] = useState(0);

  const [
    dashboardLoading,
    setDashboardLoading,
  ] = useState(true);

  useEffect(() => {
    const loadDashboard =
      async () => {
        try {
          setDashboardLoading(true);

          if (isHrisDashboard) {
            await loadHrisDashboard();
          }

          if (
            isPurchasingDashboard
          ) {
            await loadPurchasingDashboard();
          }
        } finally {
          setDashboardLoading(false);
        }
      };

    loadDashboard();
  }, []);

  const loadHrisDashboard =
    async () => {
      try {        
        const employees =
          await getEmployees();

        const branches =
          await getBranches();

        const activeEmployees =
          employees.data.filter(
            (employee) =>
              employee.status ===
              "aktif"
          );

        setActiveEmployeeCount(
          activeEmployees.length
        );

        const divisionMap = {};

        employees.data.forEach(
          (employee) => {
            const division =
              employee.position
                ?.division ||
              "Tidak Ada Divisi";

            divisionMap[division] =
              (divisionMap[
                division
              ] || 0) + 1;
          }
        );

        setDivisionStats(
          Object.entries(
            divisionMap
          )
        );

        const today =
          new Date();

        const next30Days =
          new Date();

        next30Days.setDate(
          today.getDate() + 30
        );

        const contractsEnding =
          employees.data.filter(
            (employee) => {
              if (
                !employee.tanggal_akhir_kontrak
              ) {
                return false;
              }

              const contractDate =
                new Date(
                  employee.tanggal_akhir_kontrak
                );

              return (
                contractDate >=
                  today &&
                contractDate <=
                  next30Days
              );
            }
          );

        setExpiringContracts(
          contractsEnding
        );

        const countBranches = (
          branchList
        ) => {
          let total = 0;

          const walk = (items) => {
            items.forEach(
              (item) => {
                total++;

                if (
                  item.children &&
                  item.children.length
                ) {
                  walk(
                    item.children
                  );
                }
              }
            );
          };

          walk(branchList);

          return total;
        };

        setBranchCount(
          countBranches(
            branches
          )
        );
      } catch (error) {
        console.error(error);
      } 
    };
  
  const loadPurchasingDashboard =
    async () => {
      try {
        const purchaseOrders =
          await getPurchaseOrders();

        const poData =
          purchaseOrders.data || [];

          console.log(
  "PO DATA",
  poData
);

        const currentMonth =
          new Date().getMonth();

        const currentYear =
          new Date().getFullYear();

        const poThisMonth =
          poData.filter((po) => {
            const poDate =
              new Date(
                po.tanggal_po
              );

            return (
              poDate.getMonth() ===
                currentMonth &&
              poDate.getFullYear() ===
                currentYear
            );
          });

        setTotalPoThisMonth(
          poThisMonth.length
        );

        setPendingPoCount(
          poData.filter(
            (po) =>
              po.status ===
              "submitted"
          ).length
        );

        setDraftCount(
          poData.filter(
            (po) =>
              po.status ===
              "draft"
          ).length
        );

        setApprovedCount(
          poData.filter(
            (po) =>
              po.status ===
              "approved"
          ).length
        );

        setRejectedCount(
          poData.filter(
            (po) =>
              po.status ===
              "rejected"
          ).length
        );

        setReceivedCount(
          poData.filter(
            (po) =>
              po.status ===
              "received"
          ).length
        );

        setCancelledCount(
          poData.filter(
            (po) =>
              po.status ===
              "cancelled"
          ).length
        );

        const totalAmount =
          poData.reduce(
            (sum, po) =>
              sum +
              Number(
                po.total_amount || 0
              ),
            0
          );

        setTotalPoAmount(
          totalAmount
        );

        setRecentPurchaseOrders(
          [...poData]
            .sort(
              (a, b) =>
                new Date(
                  b.created_at
                ) -
                new Date(
                  a.created_at
                )
            )
            .slice(0, 5)
        );
      } catch (error) {
        console.error(error);
      } 
    };

  return (
    <div
      style={{
        padding: "24px",
      }}
    >
      <div
        style={{
          textAlign: "center",
          marginTop: "10px",
          marginBottom: "50px",
        }}
      >
        <h1
          style={{
            fontSize: "48px",
          }}
        >
          SELAMAT DATANG!
        </h1>
        <h2>{user?.name}!</h2>
      </div>

      {isHrisDashboard && (
        <div
          style={{
            marginBottom: "40px",
          }}
        >
          <h2>
            Dashboard HRIS
          </h2>

          <Row gutter={16}>
            <Col span={12}>
              <Card title="Total Karyawan Aktif" loading={dashboardLoading}>
                <h2>
                  {activeEmployeeCount}
                </h2>
              </Card>
            </Col>

            <Col span={12}>
              <Card title="Total Cabang" loading={dashboardLoading}>
                <h2>
                  {branchCount}
                </h2>
              </Card>
            </Col>
          </Row>

          <Row
            gutter={16}
            style={{
              marginTop: 16,
            }}
          >
            <Col span={24}>
              <Card
                title="Breakdown Karyawan per Divisi"
                loading={dashboardLoading}
              >
                {divisionStats.map(
                  ([division, count]) => (
                    <div
                      key={division}
                      style={{
                        marginBottom: 8,
                      }}
                    >
                      <strong>
                        {division}
                      </strong>
                      {" : "}
                      {count}
                    </div>
                  )
                )}
              </Card>
            </Col>
          </Row>

          <Row
            gutter={16}
            style={{
              marginTop: 16,
            }}
          >
            <Col span={24}>
              <Card
                title="Kontrak Berakhir Dalam 30 Hari"
                loading={dashboardLoading}
              >
                <List
                  dataSource={
                    expiringContracts
                  }
                  locale={{
                    emptyText:
                      "Tidak ada kontrak yang akan berakhir",
                  }}
                  renderItem={(
                    employee
                  ) => (
                    <List.Item>
                      <strong>
                        {
                          employee.nama_lengkap
                        }
                      </strong>

                      {" - "}

                      {
                        employee.tanggal_akhir_kontrak
                      }
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
          </Row>
        </div>
      )}

      {isPurchasingDashboard && (
        <div>
          <h2>
            Dashboard Purchasing
          </h2>

          <Row gutter={16}>
            <Col span={8}>
              <Card loading={dashboardLoading}>
                <h3>
                  Total PO Bulan Ini
                </h3>

                <h2>
                  {totalPoThisMonth}
                </h2>
              </Card>
            </Col>

            <Col span={8}>
              <Card loading={dashboardLoading}>
                <h3>
                  PO Pending Approval
                </h3>

                <h2>
                  {pendingPoCount}
                </h2>
              </Card>
            </Col>

            <Col span={8}>
              <Card loading={dashboardLoading}>
                <h3>
                  Total Nilai PO
                </h3>

                <h2>
                  Rp{" "}
                  {Number(
                    totalPoAmount
                  ).toLocaleString(
                    "id-ID"
                  )}
                </h2>
              </Card>
            </Col>
          </Row>

          <Row
            gutter={16}
            style={{
              marginTop: 16,
            }}
          >
            <Col span={4}>
              <Card loading={dashboardLoading}>
                <h3>Draft</h3>
                <h2>{draftCount}</h2>
              </Card>
            </Col>

            <Col span={4}>
              <Card loading={dashboardLoading}>
                <h3>Submitted</h3>
                <h2>{pendingPoCount}</h2>
              </Card>
            </Col>

            <Col span={4}>
              <Card loading={dashboardLoading}>
                <h3>Approved</h3>
                <h2>{approvedCount}</h2>
              </Card>
            </Col>

            <Col span={4}>
              <Card loading={dashboardLoading}>
                <h3>Rejected</h3>
                <h2>{rejectedCount}</h2>
              </Card>
            </Col>

            <Col span={4}>
              <Card loading={dashboardLoading}>
                <h3>Received</h3>
                <h2>{receivedCount}</h2>
              </Card>
            </Col>

            <Col span={4}>
              <Card loading={dashboardLoading}>
                <h3>Cancelled</h3>
                <h2>{cancelledCount}</h2>
              </Card>
            </Col>
          </Row>

          <Row
            style={{
              marginTop: 16,
            }}
          >
            <Col span={24}>
              <Card
                title="PO Terbaru"
                loading={dashboardLoading}
              >
                <Table
                  rowKey="id"
                  pagination={false}
                  dataSource={
                    recentPurchaseOrders
                  }
                  columns={[
                    {
                      title: "PO Number",
                      dataIndex:
                        "po_number",
                    },
                    {
                      title: "Cabang",
                      dataIndex:
                        "branch_name",
                    },
                    {
                      title: "Tanggal",
                      dataIndex:
                        "tanggal_po",
                    },
                    {
                      title:
                        "Total Amount",
                      render: (
                        _,
                        record
                      ) =>
                        `Rp ${Number(
                          record.total_amount
                        ).toLocaleString(
                          "id-ID"
                        )}`,
                    },
                    {
                      title: "Status",
                      render: (
                        _,
                        record
                      ) => {
                        const colorMap =
                          {
                            draft:
                              "default",

                            submitted:
                              "blue",

                            approved:
                              "green",

                            rejected:
                              "red",

                            received:
                              "cyan",

                            cancelled:
                              "black",
                          };

                        return (
                          <Tag
                            color={
                              colorMap[
                                record.status
                              ]
                            }
                          >
                            {
                              record.status.toUpperCase()
                            }
                          </Tag>
                        );
                      },
                    },
                  ]}
                />
              </Card>
            </Col>
          </Row>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;