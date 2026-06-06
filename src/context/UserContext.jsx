import React, { createContext, useContext, useState, useCallback } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within UserProvider");
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const fetchUsers = useCallback(async (filters = {}) => {
    setLoading(true);
    try {
      const params = {
        page: filters.page || 1,
        limit: filters.limit || 10,
        search: filters.search || "",
        role: filters.role || "",
        isActive: filters.isActive !== undefined ? filters.isActive : "",
      };

      const response = await api.get("/users", { params });
      console.log(response);
      setUsers(response.data.data.users);
      setPagination(response.data.data.pagination);
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch users");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = async (userData) => {
    setLoading(true);
    try {
      const response = await api.post("/users", userData);
      toast.success("User created successfully");
      await fetchUsers();
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create user");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (id, userData) => {
    setLoading(true);
    try {
      const response = await api.patch(`/users/${id}`, userData);
      toast.success("User updated successfully");
      await fetchUsers();
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update user");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    setLoading(true);
    try {
      await api.delete(`/users/${id}`);
      toast.success("User deleted successfully");
      await fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete user");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (id, role) => {
    try {
      const response = await api.patch(`/users/${id}/role`, { role });
      toast.success("User role updated");
      await fetchUsers();
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update role");
      throw error;
    }
  };
  const fetchUserById = async (id) => {
    try {
      const response = await api.get(`/users/${id}`);

      setUser(response.data.data);

      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch user");
      throw error;
    }
  };

  const updateUserByAdmin = async (id, formData) => {
    try {
      const response = await api.patch(`/users/by-admin/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success(response.data.message || "User updated successfully");

      return response.data;
    } catch (error) {
      console.log(error)
      toast.error(error.response?.data?.message || "Failed to update user");
      throw error;
    }
  };

  const value = {
    users,
    loading,
    pagination,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    updateUserRole,
    fetchUserById,
    updateUserByAdmin,
    user,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
