import api from "./axios";


// =====================================================
// GET ALL WORK ORDERS
// =====================================================
export const getWorkOrders = (page = 0, status = "ALL", sortBy = "id") => {
    return api.get("/workorders", {
        params: {
            page,
            size: 100,
            sortBy,
            status,
        },
    });
};

export const getWorkOrderById = (id) => {
    return api.get(`/workorders/${id}`);
};

export const createWorkOrder = (workOrderData) => {
    return api.post("/workorders", workOrderData);
};

export const updateWorkOrder = (id, workOrderData) => {
    return api.put(`/workorders/${id}`, workOrderData);
};

export const updateWorkOrderStatus = (id, status) => {
    return api.put(`/workorders/${id}/status`, null, {
        params: {
            status,
        },
    });
};

export const deleteWorkOrder = (id) => {
    return api.delete(`/workorders/${id}`);
};


