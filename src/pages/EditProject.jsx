import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useProject } from '../context/ProjectContext';
import { useUser } from '../context/UserContext';
import ProjectForm from '../components/ProjectForm';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const EditProject = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateProject, loading } = useProject();
  const { fetchUsers, users } = useUser();
  const [project, setProject] = useState(null);
  const [loadingProject, setLoadingProject] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);

  useEffect(() => {
    loadProject();
    loadUsers();
  }, [id]);

  const loadProject = async () => {
    try {
      const response = await api.get(`/projects/${id}`);
      setProject(response.data.data);
    } catch (error) {
      toast.error('Failed to load project');
      navigate('/projects');
    } finally {
      setLoadingProject(false);
    }
  };

  const loadUsers = async () => {
    await fetchUsers({ limit: 100 });
    setUsersLoading(false);
  };

  const handleSubmit = async (formData) => {
    const success = await updateProject(id, formData);
    if (success) {
      navigate(`/projects/${id}`);
    }
  };

  if (loadingProject || usersLoading) return <LoadingSpinner />;
  if (!project) return <div>Project not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate(`/projects/${id}`)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Edit Project</h1>
          <p className="text-gray-500 mt-1">Update project information</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <ProjectForm 
          initialData={project}
          onSubmit={handleSubmit}
          users={users}
          loading={loading}
          isEdit={true}
        />
      </div>
    </div>
  );
};

export default EditProject;