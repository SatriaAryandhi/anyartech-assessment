import axios from "axios";

import { refreshToken } from "./auth";

const purchasingApi = axios.create({
  baseURL: "http://localhost:8003/api",
  headers: {
    "Content-Type": "application/json",
  },
});

purchasingApi.interceptors.response.use(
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

        return purchasingApi(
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
  const token =
    localStorage.getItem(
      "access_token"
    );

  return {
    Authorization: `Bearer ${token}`,
  };
};

export const getVendors =
  async (params = {}) => {
    const response =
      await purchasingApi.get(
        "/vendors",
        {
          headers:
            getAuthHeader(),
          params,
        }
      );

    return response.data;
  };

export const createVendor =
  async (data) => {
    const response =
      await purchasingApi.post(
        "/vendors",
        data,
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const updateVendor =
  async (id, data) => {
    const response =
      await purchasingApi.put(
        `/vendors/${id}`,
        data,
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const deleteVendor =
  async (id) => {
    const response =
      await purchasingApi.delete(
        `/vendors/${id}`,
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const getVendorPurchaseHistory =
  async (id) => {
    const response =
      await purchasingApi.get(
        `/vendors/${id}/purchase-history`,
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const getItems = async (
  params = {}
) => {
  const response =
    await purchasingApi.get(
      "/items",
      {
        headers:
          getAuthHeader(),
        params,
      }
    );

  return response.data;
};

export const createItem =
  async (data) => {
    const response =
      await purchasingApi.post(
        "/items",
        data,
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const updateItem =
  async (id, data) => {
    const response =
      await purchasingApi.put(
        `/items/${id}`,
        data,
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const deleteItem =
  async (id) => {
    const response =
      await purchasingApi.delete(
        `/items/${id}`,
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const getPurchaseOrders =
  async (params = {}) => {
    const response =
      await purchasingApi.get(
        "/purchase-orders",
        {
          headers:
            getAuthHeader(),
          params,
        }
      );

    return response.data;
  };

export const createPurchaseOrder =
  async (data) => {
    const response =
      await purchasingApi.post(
        "/purchase-orders",
        data,
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const getPurchaseOrder =
  async (id) => {
    const response =
      await purchasingApi.get(
        `/purchase-orders/${id}`,
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const updatePurchaseOrderItems =
  async (id, data) => {
    const response =
      await purchasingApi.put(
        `/purchase-orders/${id}/items`,
        data,
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const submitPurchaseOrder =
  async (id) => {
    const response =
      await purchasingApi.patch(
        `/purchase-orders/${id}/submit`,
        {},
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const approvePurchaseOrder =
  async (id) => {
    const response =
      await purchasingApi.patch(
        `/purchase-orders/${id}/approve`,
        {},
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const receivePurchaseOrder =
  async (id) => {
    const response =
      await purchasingApi.patch(
        `/purchase-orders/${id}/receive`,
        {},
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const cancelPurchaseOrder =
  async (id) => {
    const response =
      await purchasingApi.patch(
        `/purchase-orders/${id}/cancel`,
        {},
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };

export const rejectPurchaseOrder =
  async (
    id,
    rejection_reason
  ) => {
    const response =
      await purchasingApi.patch(
        `/purchase-orders/${id}/reject`,
        {
          rejection_reason,
        },
        {
          headers:
            getAuthHeader(),
        }
      );

    return response.data;
  };