import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button, Card, Form, Input, message } from "antd";

import { login, getMe } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";



function LoginPage() {
  const navigate = useNavigate();

  const { setUser } = useAuth();

  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    try {
      setLoading(true);

      const loginResponse = await login(
        values.email,
        values.password
      );

      localStorage.setItem(
        "access_token",
        loginResponse.access_token
      );

      localStorage.setItem(
        "refresh_token",
        loginResponse.refresh_token
      );

      const userData = await getMe(
        loginResponse.access_token
      );

      setUser(userData);

      message.success("Login berhasil");

      navigate("/dashboard");
    } catch (error) {
      console.error(error);

      message.error("Email atau password salah");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
      }}
    >
      <Card
        title="AnyarTech Login"
        style={{
          width: 400,
        }}
      >
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              {
                required: true,
                message: "Email wajib diisi",
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[
              {
                required: true,
                message: "Password wajib diisi",
              },
            ]}
          >
            <Input.Password />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={loading}
          >
            Login
          </Button>
        </Form>
      </Card>
    </div>
  );
}

export default LoginPage;