import React, { createContext, useContext, useState, useCallback } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";
import axios from "axios";

const ProjectContext = createContext();

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error("useProject must be used within ProjectProvider");
  }
  return context;
};

export const ProjectProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const fetchProjects = useCallback(async (filters = {}) => {
    setLoading(true);
    console.log(filters);
    try {
      const params = {
        page: filters.page || 1,
        limit: filters.limit || 10,
        search: filters.search || "",
        status: filters.status || "",
        assignedUser: filters.assignedUser || "",
        sortBy: filters.sortBy || "createdAt",
        sortOrder: filters.sortOrder || "desc",
      };

      const response = await api.get("/projects", { params });
      setProjects(response.data.data.projects);
      setPagination(response.data.data.pagination);
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch projects");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const createProject = async (projectData) => {
    setLoading(true);
    try {
      const response = await api.post("/projects", projectData);
      toast.success("Project created successfully");
      await fetchProjects();
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create project");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateProject = async (id, projectData) => {
    setLoading(true);
    try {
      const response = await api.put(`/projects/${id}`, projectData);
      toast.success("Project updated successfully");
      await fetchProjects();
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update project");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteProject = async (id) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this project?"
  );

  if (!confirmed) return;

  setLoading(true);

  try {
    await api.delete(`/projects/${id}`);
    toast.success("Project deleted successfully");
    await fetchProjects();
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Failed to delete project"
    );
    throw error;
  } finally {
    setLoading(false);
  }
};

  const updateProjectStatus = async (id, status) => {
    try {
      const response = await api.patch(`/projects/${id}/status`, { status });
      toast.success("Project status updated");
      await fetchProjects();
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
      throw error;
    }
  };

  const removeUserFromProject = async (projectId, userId) => {
    try {
      const token = localStorage.getItem("token");
      // /:projectId/users/:userId
      const response = await api.delete(
        `/projects/${projectId}/users/${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      console.log(response);
      // Update local state
      setProjects((prevProjects) =>
        prevProjects.map((project) =>
          project._id === projectId
            ? {
                ...project,
                assignedUsers: project.assignedUsers.filter(
                  (u) => u._id !== userId,
                ),
              }
            : project,
        ),
      );

      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  };

  const assignUserToProject = async (projectId, userId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.post(
        `/projects/${projectId}/users/${userId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      // Update local state
      setProjects((prevProjects) =>
        prevProjects.map((project) =>
          project._id === projectId
            ? {
                ...project,
                assignedUsers: [...project.assignedUsers, { _id: userId }],
              }
            : project,
        ),
      );

      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  };

  const value = {
    projects,
    loading,
    pagination,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
    removeUserFromProject,
    updateProjectStatus,
    assignUserToProject,
  };

  return (
    <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
  );
};
