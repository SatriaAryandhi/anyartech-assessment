import axios from "axios";

const axiosInstance = axios.create({
  baseURL:
    "http://localhost:8001/api",
  headers: {
    "Content-Type":
      "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config) => {

    const token =
      localStorage.getItem(
        "access_token"
      );

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  }
);

axiosInstance.interceptors.response.use(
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

        const refreshToken =
          localStorage.getItem(
            "refresh_token"
          );

        const response =
          await axios.post(
            "http://localhost:8001/api/auth/refresh",
            {
              refresh_token:
                refreshToken,
            },
            {
              headers: {
                Authorization:
                  `Bearer ${localStorage.getItem(
                    "access_token"
                  )}`,
              },
            }
          );

        localStorage.setItem(
          "access_token",
          response.data
            .access_token
        );

        localStorage.setItem(
          "refresh_token",
          response.data
            .refresh_token
        );

        originalRequest.headers.Authorization =
          `Bearer ${response.data.access_token}`;

        return axiosInstance(
          originalRequest
        );

      } catch (
        refreshError
      ) {

        localStorage.removeItem(
          "access_token"
        );

        localStorage.removeItem(
          "refresh_token"
        );

        window.location.href =
          "/login";

        return Promise.reject(
          refreshError
        );
      }
    }

    return Promise.reject(
      error
    );
  }
);

export default axiosInstance;