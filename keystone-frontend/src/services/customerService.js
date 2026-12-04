import axios from "axios";

const API_URL = "https://keystone-backend-afjc.onrender.com/api/customers";

// =====================================================
// GET CUSTOMERS
// =====================================================

export const getCustomers = async () => {
    const token = localStorage.getItem("token");

    const response = await axios.get(API_URL, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return response.data;
};

// =====================================================
// CREATE CUSTOMER
// =====================================================

export const createCustomer = async (customer) => {
    const token = localStorage.getItem("token");

    console.log("POST CUSTOMER:", customer);

    const response = await axios.post(
        API_URL,
        customer,
        {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        }
    );

    console.log(
        "POST CUSTOMER RESPONSE:",
        response.data
    );

    return response.data;
};

// =====================================================
// UPDATE CUSTOMER
// =====================================================

export const updateCustomer = async (id, customer) => {
    const token = localStorage.getItem("token");

    const response = await axios.put(
        `${API_URL}/${id}`,
        customer,
        {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        }
    );

    return response.data;
};

// =====================================================
// DELETE CUSTOMER
// =====================================================

export const deleteCustomer = async (id) => {
    const token = localStorage.getItem("token");

    const response = await axios.delete(
        `${API_URL}/${id}`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    return response.data;
};

