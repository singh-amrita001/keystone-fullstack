import api from "./api";

// CREATE TIME LOG
export const createTimeLog = async (timeLog) => {
  const response = await api.post("/time-logs", timeLog);
  return response.data;
};

// GET ALL TIME LOGS


export const getTimeLogs = async (page = 0, size = 10) => {
  const response = await api.get("/time-logs", {
    params: {
      page: page,
      size: size,
    },
  });

  console.log("Requested page:", page);
  console.log("Returned page response:", response.data);

  return response.data;
};



// GET BY ID
export const getTimeLogById = async (id) => {
  const response = await api.get(`/time-logs/${id}`);
  return response.data;
};

// UPDATE
export const updateTimeLog = async (id, timeLog) => {
  const response = await api.put(`/time-logs/${id}`, timeLog);
  return response.data;
};

// DELETE
export const deleteTimeLog = async (id) => {
  const response = await api.delete(`/time-logs/${id}`);
  return response.data;
};