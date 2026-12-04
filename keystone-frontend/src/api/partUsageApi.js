import api from "./axios";

export const getPartUsages = async () => {
  const response = await api.get("/part-usages");
  return response.data;
};

export const getPartUsageById = async (id) => {
  const response = await api.get(`/part-usages/${id}`);
  return response.data;
};

export const createPartUsage = async (partUsageData) => {
  const response = await api.post("/part-usages", partUsageData);
  return response.data;
};

export const updatePartUsage = async (id, partUsageData) => {
  const response = await api.put(`/part-usages/${id}`, partUsageData);
  return response.data;
};

export const deletePartUsage = async (id) => {
  const response = await api.delete(`/part-usages/${id}`);
  return response.data;
};