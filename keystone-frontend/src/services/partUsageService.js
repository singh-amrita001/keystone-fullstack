import api from "./api";

// CREATE PART USAGE
export const createPartUsage = async (partUsageData) => {
  const response = await api.post("/part-usages", partUsageData);
  return response.data;
};

// GET ALL PART USAGES
export const getPartUsages = async () => {
  const response = await api.get("/part-usages");
  return response.data;
};

// GET PART USAGE BY ID
export const getPartUsageById = async (id) => {
  const response = await api.get(`/part-usages/${id}`);
  return response.data;
};

// UPDATE PART USAGE
export const updatePartUsage = async (id, partUsageData) => {
  const response = await api.put(
    `/part-usages/${id}`,
    partUsageData
  );

  return response.data;
};

// DELETE PART USAGE
export const deletePartUsage = async (id) => {
  const response = await api.delete(`/part-usages/${id}`);
  return response.data;
};

// GET PART USAGES BY WORK ORDER
export const getPartUsagesByWorkOrder = async (workOrderId) => {
  const response = await api.get(
    `/part-usages/work-order/${workOrderId}`
  );

  return response.data;
};

// GET PART USAGES BY PART
export const getPartUsagesByPart = async (partId) => {
  const response = await api.get(
    `/part-usages/part/${partId}`
  );

  return response.data;
};