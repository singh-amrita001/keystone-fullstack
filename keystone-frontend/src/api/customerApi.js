import api from "./axios";

// GET ALL CUSTOMERS
export const getCustomers = async () => {
    const response = await api.get("/customers");
    return response.data;
};

// GET CUSTOMER BY ID
export const getCustomerById = async (id) => {
    const response = await api.get(`/customers/${id}`);
    return response.data;
};

// CREATE CUSTOMER
export const createCustomer = async (customerData) => {
    const response = await api.post("/customers", customerData);
    return response.data;
};

// UPDATE CUSTOMER
export const updateCustomer = async (id, customerData) => {
    const response = await api.put(
        `/customers/${id}`,
        customerData
    );
    return response.data;
};

// DELETE CUSTOMER
export const deleteCustomer = async (id) => {
    const response = await api.delete(`/customers/${id}`);
    return response.data;
};