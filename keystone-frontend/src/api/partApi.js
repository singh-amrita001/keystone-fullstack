import api from "./axios";

export const getParts = async () => {
  const response = await api.get("/parts");
  return response.data;
};

export const getPartById = async (id) => {
  const response = await api.get(`/parts/${id}`);
  return response.data;
};

export const createPart = async (partData) => {
  const response = await api.post("/parts", partData);
  return response.data;
};

export const updatePart = async (id, partData) => {
  const response = await api.put(`/parts/${id}`, partData);
  return response.data;
};

export const deletePart = async (id) => {
  const response = await api.delete(`/parts/${id}`);
  return response.data;
};