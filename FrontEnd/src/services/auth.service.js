import api from "./api";

export const register = async (userData) => {
  const response = await api.post("/api/v1/users/register", userData);
  return response.data;
};

export const login = async (credentials) => {
  const response = await api.post("/api/v1/users/login", credentials);
  return response.data;
};

export const logout = async () => {
  const response = await api.post("/api/v1/users/logout");
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/api/v1/users/current-user");
  return response.data;
};

export const refreshAccessToken = async () => {
  const response = await api.post("/api/v1/users/refresh-token");
  return response.data;
};

export const changePassword = async (passwords) => {
  const response = await api.post("/api/v1/users/change-password", passwords);
  return response.data;
};

export const updateAccountDetails = async (details) => {
  const response = await api.patch("/api/v1/users/update-account", details);
  return response.data;
};

export const deleteAccount = async () => {
  const response = await api.delete("/api/v1/users/delete-account");
  return response.data;
};
