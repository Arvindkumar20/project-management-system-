import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { useProject } from "../context/ProjectContext";

const EditUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    user: userData,
    fetchUserById,
    updateUserByAdmin,
    loading: userLoading,
  } = useUser();
  const {
    projects,
    fetchProjects,
    loading: projectsLoading,
    assignUserToProject,
    removeUserFromProject,
    updateProjectStatus,
  } = useProject();
  console.log(userData);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [originalData, setOriginalData] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user",
    isActive: true,
    avatar: null,
  });
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarChanged, setAvatarChanged] = useState(false);
  const [passwordData, setPasswordData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [showPasswordFields, setShowPasswordFields] = useState(false);

  // Project related states
  const [assignedProjects, setAssignedProjects] = useState([]);
  const [availableProjects, setAvailableProjects] = useState([]);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectStatus, setProjectStatus] = useState("active");
  const [updatingProject, setUpdatingProject] = useState(false);

  // Fetch user data on component mount
  useEffect(() => {
    loadUserData();
  }, [id]);

  const loadUserData = async () => {
    setLoading(true);
    try {
      // Fetch user data from context
      await fetchUserById(id);

      // Fetch all projects to filter later
      await fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  // Set form data when userData changes
  useEffect(() => {
    if (userData) {
      setOriginalData({
        name: userData.name,
        email: userData.email,
        role: userData.role,
        isActive: userData.isActive,
        avatar: userData.avatar,
      });
      setFormData({
        name: userData.name,
        email: userData.email,
        role: userData.role,
        isActive: userData.isActive,
        avatar: null,
      });
      if (userData.avatar) {
        setAvatarPreview(userData.avatar);
      }

      // Filter projects assigned to this user
      filterUserProjects();
    }
  }, [userData]);

  // Filter projects when projects list changes
  useEffect(() => {
    if (projects && projects.length > 0 && userData) {
      filterUserProjects();
    }
  }, [projects, userData]);

  const filterUserProjects = () => {
    if (!projects || !userData) return;

    // Filter projects where user is assigned
    const assigned = projects.filter(
      (project) =>
        project.assignedUsers &&
        project.assignedUsers.some(
          (u) => u.id === parseInt(id) || u._id === id,
        ),
    );
    setAssignedProjects(assigned);

    // Filter projects not assigned to this user
    const available = projects.filter(
      (project) =>
        !(
          project.assignedUsers &&
          project.assignedUsers.some(
            (u) => u.id === parseInt(id) || u._id === id,
          )
        ),
    );
    setAvailableProjects(available);
  };

  const handleAssignProject = async (projectId) => {
    try {
      await assignUserToProject(projectId,id);
      setSuccess("Project assigned successfully!");

      // Refresh projects after assignment
      await fetchProjects();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.log(err)
      setError(err.response?.data?.message || "Failed to assign project");
      setTimeout(() => setError(""), 3000);
    }
  };

  const handleRemoveProject = async (projectId) => {
    if (!window.confirm("Are you sure you want to remove this project?")) {
      return;
    }

    try {
      await removeUserFromProject(projectId, id);
      setSuccess("Project removed successfully!");

      // Refresh projects after removal
      await fetchProjects();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.log(err)
      setError(err.response?.data?.message || "Failed to remove project");
      setTimeout(() => setError(""), 3000);
    }
  };

  const handleUpdateProjectStatus = async () => {
    if (!selectedProject) return;

    setUpdatingProject(true);
    try {
      await updateProjectStatus(selectedProject.id, projectStatus, id);
      setSuccess("Project status updated successfully!");

      // Refresh projects after status update
      await fetchProjects();
      setShowProjectModal(false);
      setSelectedProject(null);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update project status",
      );
      setTimeout(() => setError(""), 3000);
    } finally {
      setUpdatingProject(false);
    }
  };

  const openProjectModal = (project) => {
    setSelectedProject(project);
    setProjectStatus(project.status || "active");
    setShowProjectModal(true);
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "on-hold":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "active":
        return "Active";
      case "completed":
        return "Completed";
      case "on-hold":
        return "On Hold";
      case "cancelled":
        return "Cancelled";
      default:
        return status || "Pending";
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "image/gif",
      ];
      if (!allowedTypes.includes(file.type)) {
        setError("Please upload a valid image file (JPEG, PNG, JPG, GIF)");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError("Image size should be less than 5MB");
        return;
      }

      setFormData((prev) => ({
        ...prev,
        avatar: file,
      }));
      setAvatarChanged(true);

      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError("Name is required");
      return false;
    }
    if (formData.name.length < 2 || formData.name.length > 50) {
      setError("Name must be between 2 and 50 characters");
      return false;
    }
    if (!formData.email.trim()) {
      setError("Email is required");
      return false;
    }
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      return false;
    }

    if (showPasswordFields && passwordData.password) {
      if (passwordData.password.length < 8) {
        setError("Password must be at least 8 characters");
        return false;
      }
      if (passwordData.password !== passwordData.confirmPassword) {
        setError("Passwords do not match");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const formDataToSend = new FormData();

      if (formData.name !== originalData.name) {
        formDataToSend.append("name", formData.name);
      }

      if (formData.email !== originalData.email) {
        formDataToSend.append("email", formData.email);
      }

      if (formData.role !== originalData.role) {
        formDataToSend.append("role", formData.role);
      }

      if (formData.isActive !== originalData.isActive) {
        formDataToSend.append("isActive", formData.isActive);
      }

      if (avatarChanged && formData.avatar instanceof File) {
        formDataToSend.append("avatar", formData.avatar);
      }

      if (showPasswordFields && passwordData.password) {
        formDataToSend.append("password", passwordData.password);
      }

      // Check if anything changed
      if ([...formDataToSend.keys()].length === 0) {
        setSuccess("No changes to update");

        setTimeout(() => {
          navigate("/users");
        }, 1500);

        setSubmitting(false);
        return;
      }

      await updateUserByAdmin(id, formDataToSend);

      setSuccess("User updated successfully!");

      setTimeout(() => {
        navigate("/users");
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update user");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || userLoading || projectsLoading) {
    return (
      <div className="min-h-screen bg-gray-100 py-8 px-4">
        <div className="max-w-6xl mx-auto flex justify-center items-center h-64">
          <div className="text-gray-600 text-lg">Loading user data...</div>
        </div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-gray-100 py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            User not found
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700">
            <h2 className="text-2xl font-bold text-white">Edit User</h2>
            <button
              onClick={() => navigate("/users")}
              className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-medium"
            >
              ← Back to Users
            </button>
          </div>

          {error && (
            <div className="mx-6 mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}
          {success && (
            <div className="mx-6 mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
              {success}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
            {/* Left Column - User Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">
                User Information
              </h3>

              <form onSubmit={handleSubmit}>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Profile Picture
                  </label>
                  <div className="space-y-3">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-gray-300 flex items-center justify-center bg-gradient-to-r from-blue-500 to-blue-600">
                      {avatarPreview ? (
                        <img
                          src={avatarPreview}
                          alt="Avatar preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-white text-4xl font-bold">
                          {formData.name
                            ? formData.name.charAt(0).toUpperCase()
                            : "U"}
                        </span>
                      )}
                    </div>
                    <input
                      type="file"
                      id="avatar"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    <small className="text-gray-500 text-xs">
                      Accepted formats: JPEG, PNG, JPG, GIF (Max 5MB)
                    </small>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Role
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="mb-6">
                  <label className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                      className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700">
                        Active Account
                      </span>
                      <p className="text-xs text-gray-500">
                        Inactive users cannot log in to the system
                      </p>
                    </div>
                  </label>
                </div>

                <div className="mb-4">
                  <button
                    type="button"
                    onClick={() => setShowPasswordFields(!showPasswordFields)}
                    className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    {showPasswordFields
                      ? "Cancel Password Change"
                      : "Change Password"}
                  </button>
                </div>

                {showPasswordFields && (
                  <div className="space-y-4 mb-4 p-4 bg-gray-50 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        name="password"
                        value={passwordData.password}
                        onChange={handlePasswordChange}
                        placeholder="Min 8 characters"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        placeholder="Confirm new password"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => navigate("/users")}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    disabled={submitting}
                  >
                    {submitting ? "Updating..." : "Update User"}
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column - Projects */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b">
                Assigned Projects ({assignedProjects.length})
              </h3>

              {assignedProjects.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <p className="text-gray-500">No projects assigned yet</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {assignedProjects.map((project) => (
                    <div
                      key={project.id}
                      className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800">
                            {project.name}
                          </h4>
                          {project.description && (
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                              {project.description}
                            </p>
                          )}
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${getStatusBadgeColor(
                                project.status,
                              )}`}
                            >
                              {getStatusText(project.status)}
                            </span>
                            {project.deadline && (
                              <span className="text-xs text-gray-500">
                                📅 Deadline:{" "}
                                {new Date(
                                  project.deadline,
                                ).toLocaleDateString()}
                              </span>
                            )}
                            {project.priority && (
                              <span className="text-xs text-gray-500">
                                ⚡ Priority: {project.priority}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2 ml-4">
                          <button
                            onClick={() => openProjectModal(project)}
                            className="text-blue-600 hover:text-blue-700 text-sm px-3 py-1 border border-blue-600 rounded hover:bg-blue-50"
                          >
                            Edit Status
                          </button>
                          <button
                            onClick={() => handleRemoveProject(project.id)}
                            className="text-red-600 hover:text-red-700 text-sm px-3 py-1 border border-red-600 rounded hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Available Projects to Assign */}
              {availableProjects.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-md font-semibold text-gray-700 mb-3">
                    Available Projects to Assign ({availableProjects.length})
                  </h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {availableProjects.map((project) => (
                      <div
                        key={project.id}
                        className="border border-dashed rounded-lg p-3 flex justify-between items-center hover:bg-gray-50"
                      >
                        <div>
                          <span className="font-medium text-gray-700">
                            {project.name}
                          </span>
                          {project.description && (
                            <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                              {project.description}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleAssignProject(project.id)}
                          className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 text-sm transition-colors"
                        >
                          Assign
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {availableProjects.length === 0 &&
                assignedProjects.length > 0 && (
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-600 text-center">
                      All projects are assigned to this user
                    </p>
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>

      {/* Project Status Update Modal */}
      {showProjectModal && selectedProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">
              Update Project Status
            </h3>
            <p className="text-gray-600 mb-4">
              Project:{" "}
              <span className="font-medium">{selectedProject.name}</span>
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={projectStatus}
                onChange={(e) => setProjectStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="in-progress">In Progress</option>
                {/* <option value="cancelled">Cancelled</option> */}
              </select>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowProjectModal(false);
                  setSelectedProject(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateProjectStatus}
                disabled={updatingProject}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {updatingProject ? "Updating..." : "Update Status"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditUser;
