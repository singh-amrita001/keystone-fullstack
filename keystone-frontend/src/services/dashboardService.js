import api from "./api";

export const getDashboardStats = async ({
  status = "",
  priority = "",
  technicianId = "",
  siteId = "",
} = {}) => {
  const response = await api.get("/dashboard", {
    params: {
      status: status || undefined,
      priority: priority || undefined,
      technicianId: technicianId || undefined,
      siteId: siteId || undefined,
    },
  });

  return response.data;
};

