import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useProject } from "../context/ProjectContext";
import { useUser } from "../context/UserContext";
import ProjectForm from "../components/ProjectForm";
import LoadingSpinner from "../components/LoadingSpinner";

const CreateProject = () => {
  const navigate = useNavigate();
  const { createProject, loading } = useProject();
  const { fetchUsers, users } = useUser();
  const [usersLoading, setUsersLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setUsersLoading(true);
    await fetchUsers({
      limit: 50,
      page: 1,

      search: "",
      role: "",
      isActive: true,
    });
    setUsersLoading(false);
  };

  const handleSubmit = async (formData) => {
    const success = await createProject(formData);
    if (success) {
      navigate("/projects");
    }
  };
  console.log(users);
  if (usersLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate("/projects")}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Create New Project
          </h1>
          <p className="text-gray-500 mt-1">
            Fill in the details to create a new project
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <ProjectForm onSubmit={handleSubmit} users={users} loading={loading} />
      </div>
    </div>
  );
};

export default CreateProject;
