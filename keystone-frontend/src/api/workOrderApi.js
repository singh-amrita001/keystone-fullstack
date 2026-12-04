import api from "./axios";

export const getWorkOrders = async () => {
  const response = await api.get("/work-orders");
  return response.data;
};

export const getWorkOrderById = async (id) => {
  const response = await api.get(`/work-orders/${id}`);
  return response.data;
};

export const createWorkOrder = async (workOrderData) => {
  const response = await api.post("/work-orders", workOrderData);
  return response.data;
};

export const updateWorkOrder = async (id, workOrderData) => {
  const response = await api.put(`/work-orders/${id}`, workOrderData);
  return response.data;
};

export const deleteWorkOrder = async (id) => {
  const response = await api.delete(`/work-orders/${id}`);
  return response.data;
};