import api from "./api";

const getAuthConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: token
      ? { Authorization: `Bearer ${token}` }
      : {},
  };
};

export const updateProfile = async (email, name) => {
  const response = await api.put(
    `/users/profile/${encodeURIComponent(email)}`,
    { name },
    getAuthConfig()
  );

  return response.data;
};





export const getAllUsers = async (page = 0, size = 10) => {
  const response = await api.get("/users", {
    ...getAuthConfig(),
    params: { page, size },
  });

  return response.data;
};
export const createUser = async (userData) => {
  const response = await api.post(
    "/users",
    userData,
    getAuthConfig()
  );
  return response.data;
};

export const updateUserRole = async (userId, role) => {
  const response = await api.put(
    `/users/${userId}/role`,
    { role },
    getAuthConfig()
  );
  return response.data;
};

export const uploadProfilePic = async (email, file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(
    `/profile/upload/${encodeURIComponent(email)}`,
    formData,
    {
      ...getAuthConfig(),
      headers: {
        ...getAuthConfig().headers,
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};
