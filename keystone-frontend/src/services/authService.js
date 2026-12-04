import api from "./api";

// =========================
// LOGIN
// =========================

export const login = async (email, password) => {

    const response = await api.post("/auth/login", {

        email,
        password,

    });

    console.log("LOGIN RESPONSE:", response.data);

    // Save authentication token
    if (response.data.token) {

        localStorage.setItem(
            "token",
            response.data.token
        );

    }

    // Save user information
    if (response.data.name) {

        localStorage.setItem(
            "name",
            response.data.name
        );

    }

    if (response.data.email) {

        localStorage.setItem(
            "email",
            response.data.email
        );

    }

    if (response.data.role) {

        localStorage.setItem(
            "role",
            response.data.role
        );

    }

    if (response.data.profilePic) {

        localStorage.setItem(
            "profilePic",
            response.data.profilePic
        );

    }

    return response.data;
};


// =========================
// REGISTER
// =========================

export const register = async (name, email, password) => {

    const response = await api.post("/auth/register", {

        name,
        email,
        password,

    });

    console.log("REGISTER RESPONSE:", response.data);

    return response.data;
};


// =========================
// LOGOUT
// =========================

export const logout = () => {

    localStorage.removeItem("token");

    localStorage.removeItem("name");

    localStorage.removeItem("email");

    localStorage.removeItem("role");

    localStorage.removeItem("profilePic");

};


// =========================
// CHECK LOGIN
// =========================

export const isAuthenticated = () => {

    return !!localStorage.getItem("token");

};


// =========================
// GET CURRENT USER
// =========================

export const getCurrentUser = () => {

    return {

        name: localStorage.getItem("name"),

        email: localStorage.getItem("email"),

        role: localStorage.getItem("role"),

        profilePic: localStorage.getItem("profilePic"),

    };

};