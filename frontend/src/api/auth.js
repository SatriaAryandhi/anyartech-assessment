import axiosInstance from "./axios";

export const login = async (email, password) => {
  const response = await axiosInstance.post(
    "/auth/login",
    {
      email,
      password,
    }
  );

  return response.data;
};

export const getMe = async (token) => {
  console.log("GET ME TOKEN", token);

  const response = await axiosInstance.get(
    "/auth/me",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  console.log("GET ME RESPONSE", response.data);

  return response.data;
};

export const getUsers = async () => {
  const token =
    localStorage.getItem(
      "access_token"
    );

  const response =
    await axiosInstance.get(
      "/auth/users",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

  return response.data;
};

export const createUser =
  async (payload) => {
    const token =
      localStorage.getItem(
        "access_token"
      );

    const response =
      await axiosInstance.post(
        "/auth/users",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const updateUser =
  async (id, payload) => {
    const token =
      localStorage.getItem(
        "access_token"
      );

    const response =
      await axiosInstance.put(
        `/auth/users/${id}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const deleteUser =
  async (id) => {
    const token =
      localStorage.getItem(
        "access_token"
      );

    const response =
      await axiosInstance.delete(
        `/auth/users/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const refreshToken =
  async (refreshToken) => {

    const response =
      await axiosInstance.post(
        "/auth/refresh",
        {
          refresh_token:
            refreshToken,
        }
      );

    return response.data;
  };

export const logout = async (
  refreshToken
) => {
  const response =
    await axiosInstance.post(
      "/auth/logout",
      {
        refresh_token:
          refreshToken,
      }
    );

  return response.data;
};