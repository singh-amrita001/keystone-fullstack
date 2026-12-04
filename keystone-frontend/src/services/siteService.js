
import api from "./api";

const getAuthConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: token
      ? { Authorization: `Bearer ${token}` }
      : {},
  };
};

export const getSites = async () => {
  const response = await api.get("/sites", getAuthConfig());
  return response.data;
};

export const getSiteById = async (id) => {
  const response = await api.get(`/sites/${id}`, getAuthConfig());
  return response.data;
};

export const getSitesByCustomer = async (customerId) => {
  const response = await api.get(
    `/sites/customer/${customerId}`,
    getAuthConfig()
  );
  return response.data;
};

export const createSite = async (site) => {
  const response = await api.post("/sites", site, getAuthConfig());
  return response.data;
};

export const updateSite = async (id, site) => {
  const response = await api.put(
    `/sites/${id}`,
    site,
    getAuthConfig()
  );
  return response.data;
};

export const deleteSite = async (id) => {
  const response = await api.delete(
    `/sites/${id}`,
    getAuthConfig()
  );
  return response.data;
};
