import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Eye, 
  Edit, 
  Trash2, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  ChevronUp,
  ChevronDown,
  Search,
  Filter,
  Calendar,
  Users
} from 'lucide-react';
import { format } from 'date-fns';

const RecentProjectsTable = ({ 
  projects = [], 
  loading = false, 
  isAdmin = false,
  onDelete,
  onStatusChange,
  showActions = true,
  itemsPerPage = 5
}) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');

  // Get status color and icon
  const getStatusConfig = (status) => {
    switch (status) {
      case 'pending':
        return { 
          color: 'bg-yellow-100 text-yellow-800',
          icon: Clock,
          label: 'Pending'
        };
      case 'in-progress':
        return { 
          color: 'bg-blue-100 text-blue-800',
          icon: AlertCircle,
          label: 'In Progress'
        };
      case 'completed':
        return { 
          color: 'bg-green-100 text-green-800',
          icon: CheckCircle,
          label: 'Completed'
        };
      default:
        return { 
          color: 'bg-gray-100 text-gray-800',
          icon: Clock,
          label: status
        };
    }
  };

  // Get days remaining and status color
  const getDaysRemaining = (endDate, status) => {
    if (status === 'completed') return { days: null, color: 'text-green-600', text: 'Completed' };
    
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return { days: Math.abs(diffDays), color: 'text-red-600', text: `${Math.abs(diffDays)} days overdue` };
    } else if (diffDays === 0) {
      return { days: 0, color: 'text-orange-600', text: 'Due today' };
    } else if (diffDays <= 3) {
      return { days: diffDays, color: 'text-orange-600', text: `${diffDays} days left` };
    } else {
      return { days: diffDays, color: 'text-green-600', text: `${diffDays} days left` };
    }
  };

  // Filter and sort projects
  const getFilteredAndSortedProjects = () => {
    let filtered = [...projects];
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(project =>
        project.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(project => project.status === statusFilter);
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      // Handle date fields
      if (sortField === 'startDate' || sortField === 'endDate' || sortField === 'createdAt') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }
      
      // Handle string fields
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }
      
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    
    return filtered;
  };

  // Pagination
  const filteredProjects = getFilteredAndSortedProjects();
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const paginatedProjects = filteredProjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Handle sort
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Render sort icon
  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronUp size={14} className="opacity-30" />;
    return sortDirection === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  // Loading skeleton
  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="h-20 bg-gray-200 rounded-lg"></div>
          </div>
        ))}
      </div>
    );
  }

  // Empty state
  if (projects.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <Users size={32} className="text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
        <p className="text-gray-500">Projects will appear here once they are created</p>
        {isAdmin && (
          <button
            onClick={() => navigate('/projects/create')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create your first project
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('title')}
              >
                <div className="flex items-center space-x-1">
                  <span>Project</span>
                  <SortIcon field="title" />
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center space-x-1">
                  <span>Status</span>
                  <SortIcon field="status" />
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('startDate')}
              >
                <div className="flex items-center space-x-1">
                  <span>Start Date</span>
                  <SortIcon field="startDate" />
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('endDate')}
              >
                <div className="flex items-center space-x-1">
                  <span>Deadline</span>
                  <SortIcon field="endDate" />
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Assigned To
              </th>
              {showActions && (
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedProjects.map((project) => {
              const StatusIcon = getStatusConfig(project.status).icon;
              const deadline = getDaysRemaining(project.endDate, project.status);
              
              return (
                <tr key={project._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900">{project.title}</div>
                      <div className="text-sm text-gray-500 truncate max-w-xs">
                        {project.description}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center space-x-1 px-2 py-1 text-xs rounded-full ${getStatusConfig(project.status).color}`}>
                      <StatusIcon size={12} />
                      <span>{getStatusConfig(project.status).label}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {format(new Date(project.startDate), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm">
                      <div className={deadline.color}>
                        {deadline.text}
                      </div>
                      <div className="text-xs text-gray-400">
                        {format(new Date(project.endDate), 'MMM dd, yyyy')}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex -space-x-2">
                      {project.assignedUsers?.slice(0, 3).map((user) => (
                        <div
                          key={user._id}
                          className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xs font-medium ring-2 ring-white"
                          title={user.name}
                        >
                          {user.name?.charAt(0)?.toUpperCase()}
                        </div>
                      ))}
                      {project.assignedUsers?.length > 3 && (
                        <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-xs font-medium ring-2 ring-white">
                          +{project.assignedUsers.length - 3}
                        </div>
                      )}
                      {(!project.assignedUsers || project.assignedUsers.length === 0) && (
                        <span className="text-xs text-gray-500">Unassigned</span>
                      )}
                    </div>
                  </td>
                  {showActions && (
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => navigate(`/projects/${project._id}`)}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            onClick={() => navigate(`/projects/${project._id}/edit`)}
                            className="text-green-600 hover:text-green-800 transition-colors"
                            title="Edit Project"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => onDelete?.(project._id)}
                            className="text-red-600 hover:text-red-800 transition-colors"
                            title="Delete Project"
                          >
                            <Trash2 size={18} />
                          </button>
                        </>
                      )}
                      {!isAdmin && project.status !== 'completed' && onStatusChange && (
                        <select
                          onChange={(e) => onStatusChange(project._id, e.target.value)}
                          value={project.status}
                          className="text-sm border rounded px-2 py-1"
                        >
                          <option value="pending">Pending</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {paginatedProjects.map((project) => {
          const StatusIcon = getStatusConfig(project.status).icon;
          const deadline = getDaysRemaining(project.endDate, project.status);
          
          return (
            <div key={project._id} className="bg-white border rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{project.title}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{project.description}</p>
                </div>
                <span className={`inline-flex items-center space-x-1 px-2 py-1 text-xs rounded-full ${getStatusConfig(project.status).color}`}>
                  <StatusIcon size={12} />
                  <span>{getStatusConfig(project.status).label}</span>
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <label className="text-xs text-gray-500">Start Date</label>
                  <p className="font-medium">{format(new Date(project.startDate), 'MMM dd, yyyy')}</p>
                </div>
                <div>
                  <label className="text-xs text-gray-500">Deadline</label>
                  <p className={`font-medium ${deadline.color}`}>{deadline.text}</p>
                  <p className="text-xs text-gray-400">{format(new Date(project.endDate), 'MMM dd, yyyy')}</p>
                </div>
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Assigned To</label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {project.assignedUsers?.map((user) => (
                    <span key={user._id} className="inline-flex items-center px-2 py-1 rounded-full bg-gray-100 text-xs">
                      {user.name}
                    </span>
                  ))}
                  {(!project.assignedUsers || project.assignedUsers.length === 0) && (
                    <span className="text-xs text-gray-500">Unassigned</span>
                  )}
                </div>
              </div>
              
              {showActions && (
                <div className="flex justify-end space-x-3 pt-2 border-t">
                  <button
                    onClick={() => navigate(`/projects/${project._id}`)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    View Details
                  </button>
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => navigate(`/projects/${project._id}/edit`)}
                        className="text-green-600 hover:text-green-800"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => onDelete?.(project._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center pt-4 border-t">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 text-sm border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <div className="flex space-x-2">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                  currentPage === i + 1
                    ? 'bg-blue-600 text-white'
                    : 'border hover:bg-gray-50'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 text-sm border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}

      {/* Results count */}
      {filteredProjects.length > 0 && (
        <div className="text-sm text-gray-500 pt-2">
          Showing {((currentPage - 1) * itemsPerPage) + 1} to{' '}
          {Math.min(currentPage * itemsPerPage, filteredProjects.length)} of {filteredProjects.length} projects
        </div>
      )}
    </div>
  );
};

// Additional component for compact view (sidebar widget)
export const CompactProjectList = ({ projects = [], onProjectClick, limit = 3 }) => {
  const displayProjects = projects.slice(0, limit);
  
  if (displayProjects.length === 0) {
    return (
      <div className="text-center py-6">
        <p className="text-sm text-gray-500">No projects to display</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-3">
      {displayProjects.map((project) => {
        const deadline = getDaysRemaining(project.endDate, project.status);
        
        return (
          <div
            key={project._id}
            onClick={() => onProjectClick?.(project._id)}
            className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
          >
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-medium text-gray-900 text-sm">{project.title}</h4>
              <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusConfig(project.status).color}`}>
                {getStatusConfig(project.status).label}
              </span>
            </div>
            <p className={`text-xs ${deadline.color}`}>{deadline.text}</p>
          </div>
        );
      })}
    </div>
  );
};

export default RecentProjectsTable;