import api from "../lib/axios";

export const searchUsers = async (query = "") => {
  const response = await api.get("/api/users/search", {
    params: { q: query },
  });
  return response.data;
};

export const getAllUsers = async () => {
  const response = await api.get("/api/users");
  return response.data;
};

export const updateUserProfile = async (profileData) => {
  const response = await api.put("/api/users/profile", profileData);
  return response.data;
};

export const getUserById = async (userId) => {
  const response = await api.get(`/api/users/${userId}`);
  return response.data;
};

// Account Settings & Security APIs
export const getAccountSecurity = async () => {
  const response = await api.get("/api/users/account/security");
  return response.data;
};

export const updateSecurityNotifications = async (securityNotifications) => {
  const response = await api.put("/api/users/account/security", {
    securityNotifications,
  });
  return response.data;
};

export const manageTwoStepVerification = async ({ action, pin, currentPin }) => {
  const response = await api.post("/api/users/account/two-step", {
    action,
    pin,
    currentPin,
  });
  return response.data;
};

export const exportAccountInfo = async () => {
  const response = await api.get("/api/users/account/export");
  return response.data;
};

export const changeAccountPassword = async ({ currentPassword, newPassword }) => {
  const response = await api.put("/api/users/account/password", {
    currentPassword,
    newPassword,
  });
  return response.data;
};

export const deleteMyAccount = async (password) => {
  const response = await api.delete("/api/users/account", {
    data: { password },
  });
  return response.data;
};

// Privacy Settings & Blocked Contacts APIs
export const getPrivacySettings = async () => {
  const response = await api.get("/api/users/privacy");
  return response.data;
};

export const updatePrivacySettings = async (patch) => {
  const response = await api.put("/api/users/privacy", patch);
  return response.data;
};

export const blockUserById = async (userId) => {
  const response = await api.post(`/api/users/privacy/block/${userId}`);
  return response.data;
};

export const unblockUserById = async (userId) => {
  const response = await api.delete(`/api/users/privacy/block/${userId}`);
  return response.data;
};
