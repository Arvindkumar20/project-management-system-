import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter } from 'lucide-react';
import { useProject } from '../context/ProjectContext';
import { useAuth } from '../context/AuthContext';
import ProjectTable from '../components/ProjectTable';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import StatusFilter from '../components/StatusFilter';

const ProjectList = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { projects, loading, pagination, fetchProjects,deleteProject } = useProject();
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: '',
    status: '',
  });

  useEffect(() => {
    fetchProjects(filters);
  }, [fetchProjects, filters]);

  const handleSearch = useCallback((searchTerm) => {
    setFilters(prev => ({ ...prev, search: searchTerm, page: 1 }));
  }, []);

  const handleStatusFilter = useCallback((status) => {
    setFilters(prev => ({ ...prev, status, page: 1 }));
  }, []);

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Projects</h1>
          <p className="text-gray-500 mt-1">Manage and track all your projects</p>
        </div>
        
        {isAdmin && (
          <button
            onClick={() => navigate('/projects/create')}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            <span>Create Project</span>
          </button>
        )}
      </div>
      
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <SearchBar onSearch={handleSearch} placeholder="Search projects..." />
          </div>
          <div>
            <StatusFilter onFilterChange={handleStatusFilter} />
          </div>
        </div>
        
        <ProjectTable projects={projects} loading={loading} isAdmin={isAdmin} onDelete={deleteProject}/>
        
        {!loading && projects.length > 0 && (
          <div className="mt-6">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectList;