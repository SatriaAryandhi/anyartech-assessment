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
  getPositions,
  createPosition,
  updatePosition,
  deletePosition,
} from "../../api/hrm";

function PositionListPage() {
  const [flattenPositions, setFlattenPositions] = useState([]);
  const [positions, setPositions] = useState([]);
  const [branches, setBranches] = useState([]);

  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [submitLoading, setSubmitLoading] = useState(false);

  const [editingPosition, setEditingPosition] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState(null);

  const [form] = Form.useForm();

  const loadBranchOptions = async () => {
    try {
      const data = await getBranches();

      const flattenBranches = [];

      data.forEach((branch) => {
        flattenBranches.push(branch);

        if (branch.children) {
          flattenBranches.push(...branch.children);
        }
      });

      setBranches(flattenBranches);
    } catch (error) {
      console.error(error);
    }
  };

  const loadPositions = async () => {
    try {
      setLoading(true);

      const data = await getPositions();

      const flattenTree = (items) => {
        let result = [];

        items.forEach((item) => {
          result.push(item);

          if (
            item.sub_positions &&
            item.sub_positions.length
          ) {
            result = result.concat(
              flattenTree(item.sub_positions)
            );
          }
        });

        return result;
      };

      setFlattenPositions(
        flattenTree(data)
      );

      const transformTree = (items) => {
        return items.map((item) => ({
          ...item,
          children: item.sub_positions
            ? transformTree(item.sub_positions)
            : [],
        }));
      };

      setPositions(transformTree(data));
    } catch (error) {
      console.error(error);

      message.error("Gagal mengambil data position");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (position) => {
    setEditingPosition(position);
    setSelectedLevel(position.level);

    form.setFieldsValue({
      name: position.name,
      level: position.level,
      division: position.division,
      parent_position_id:
        position.parent_position_id,
      branch_id: position.branch_id,
    });

    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deletePosition(id);

      message.success("Position berhasil dihapus");

      await loadPositions();
    } catch (error) {
      console.error(error);

      message.error("Gagal menghapus position");
    }
  };

  const handleSubmit = async (values) => {
    try {
      setSubmitLoading(true);

      const payload = {
        name: values.name,
        level: Number(values.level),
        division: values.division,
        parent_position_id:
          values.parent_position_id || null,
        branch_id:
          values.branch_id || null,
      };

      if (editingPosition) {
        await updatePosition(
          editingPosition.id,
          payload
        );

        message.success(
          "Position berhasil diupdate"
        );
      } else {
        await createPosition(payload);

        message.success(
          "Position berhasil dibuat"
        );
      }

      setIsModalOpen(false);

      setEditingPosition(null);

      form.resetFields();

      await loadPositions();
    } catch (error) {
      console.error(error);

      message.error("Proses gagal");
    } finally {
      setSubmitLoading(false);
    }
  };

  useEffect(() => {
    loadPositions();
    loadBranchOptions();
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
      title: "Level",
      dataIndex: "level",
      render: (level) => {
        const levelMap = {
          1: "Staff",
          2: "Supervisor",
          3: "Manager",
          4: "Direktur",
        };

        return `${level} - ${levelMap[level]}`;
      },
    },
    {
      title: "Division",
      dataIndex: "division",
    },
    {
      title: "Parent",
      render: (_, record) => {

        const parent =
          positions.find(
            (position) =>
              position.id ===
              record.parent_position_id
          );

        return parent
          ? parent.name
          : "-";
      },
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

        return branch
          ? branch.name
          : "-";
      },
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
            title="Hapus position?"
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

  const getParentOptions = () => {

    if (!selectedLevel) {
      return [];
    }

    return flattenPositions
      .filter((position) => {
        if (
          position.id === editingPosition?.id
        ) {
          return false;
        }

        return (
          position.level === selectedLevel + 1
        );
      })
      .map((position) => ({
        label:
          position.name +
          " (Level " +
          position.level +
          ")",
        value: position.id,
      }));
  };

  return (
    <Card
      title="Position Management"
      extra={
        <Button
          type="primary"
          onClick={() => {
            setEditingPosition(null);

            setSelectedLevel(null);

            form.resetFields();

            setIsModalOpen(true);
          }}
        >
          Add Position
        </Button>
      }
    >
      <Table
        rowKey="id"
        columns={columns}
        dataSource={positions}
        loading={loading}
      />

      <Modal
        title={
          editingPosition
            ? "Edit Position"
            : "Create Position"
        }
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingPosition(null);
          form.resetFields();
        }}
        footer={null}
        style={{ top: 20 }}
      >
        <Form
          layout="vertical"
          form={form}
          onFinish={handleSubmit}
          onValuesChange={(changedValues) => {
            if (changedValues.level) {
              form.setFieldValue(
                "parent_position_id",
                null
              );
            }
          }}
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
            label="Level"
            name="level"
            rules={[
              {
                required: true,
                message: "Level wajib diisi",
              },
            ]}
          >
            <Select
              onChange={(value) => {
                setSelectedLevel(value);

                form.setFieldValue(
                  "parent_position_id",
                  null
                );
              }}
              options={[
                { label: "Level 1", value: 1 },
                { label: "Level 2", value: 2 },
                { label: "Level 3", value: 3 },
                { label: "Level 4", value: 4 },
              ]}
            />
          </Form.Item>

          <Form.Item
            label="Division"
            name="division"
            rules={[
              {
                required: true,
                message: "Division wajib diisi",
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Parent Position"
            name="parent_position_id"
          >
            <Select
              allowClear
              options={getParentOptions()}
            />
          </Form.Item>

          <Form.Item
            label="Branch"
            name="branch_id"
          >
            <Select
              allowClear
              options={branches.map((branch) => ({
                label: branch.name,
                value: branch.id,
              }))}
            />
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

export default PositionListPage;