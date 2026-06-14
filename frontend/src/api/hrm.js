import axios from "axios";

import { refreshToken } from "./auth";

const hrmApi = axios.create({
  baseURL: "http://localhost:8002/api",
  headers: {
    "Content-Type": "application/json",
  },
});

hrmApi.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest =
      error.config;

    if (
      error.response?.status ===
        401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry =
        true;

      try {
        const response =
          await refreshToken(
            localStorage.getItem(
              "refresh_token"
            )
          );

        localStorage.setItem(
          "access_token",
          response.access_token
        );

        localStorage.setItem(
          "refresh_token",
          response.refresh_token
        );

        originalRequest.headers.Authorization =
          `Bearer ${response.access_token}`;

        return hrmApi(
          originalRequest
        );
      } catch (e) {
        localStorage.removeItem(
          "access_token"
        );

        localStorage.removeItem(
          "refresh_token"
        );

        window.location.href =
          "/login";

        return Promise.reject(e);
      }
    }

    return Promise.reject(error);
  }
);

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");

  return {
    Authorization: `Bearer ${token}`,
  };
};

export const getBranches = async () => {
  const response = await hrmApi.get("/branches");

  return response.data;
};

export const createBranch = async (data) => {
  const response = await hrmApi.post(
    "/branches",
    data,
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const updateBranch = async (id, data) => {
  const response = await hrmApi.put(
    `/branches/${id}`,
    data,
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const deleteBranch = async (id) => {
  const response = await hrmApi.delete(
    `/branches/${id}`,
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const getBranchOptions = async () => {
  const response = await hrmApi.get("/branches");

  return response.data;
};

export const getPositions = async () => {
  const response = await hrmApi.get(
    "/positions",
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const createPosition = async (data) => {
  const response = await hrmApi.post(
    "/positions",
    data,
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const updatePosition = async (
  id,
  data
) => {
  const response = await hrmApi.put(
    `/positions/${id}`,
    data,
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const deletePosition = async (id) => {
  const response = await hrmApi.delete(
    `/positions/${id}`,
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const getEmployees = async (
  params = {}
) => {
  const response = await hrmApi.get(
    "/employees",
    {
      headers: getAuthHeader(),
      params,
    }
  );

  return response.data;
};

export const createEmployee = async (data) => {
  const response = await hrmApi.post(
    "/employees",
    data,
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const updateEmployee = async (
  id,
  data
) => {
  const response = await hrmApi.put(
    `/employees/${id}`,
    data,
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const deleteEmployee = async (id) => {
  const response = await hrmApi.delete(
    `/employees/${id}`,
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const getEmployeeOrgTree =
  async (id) => {
    const response =
      await hrmApi.get(
        `/employees/${id}/org-tree`,
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const getBranchesForPO =
  async () => {
    const response =
      await hrmApi.get(
        "/branches",
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };