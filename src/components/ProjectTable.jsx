import React from "react";
import { useNavigate } from "react-router-dom";
import { Edit, Trash2, Eye } from "lucide-react";
import { format } from "date-fns";

const ProjectTable = ({ projects, loading, isAdmin, onDelete }) => {
  const navigate = useNavigate();

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "in-progress":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "pending":
        return "Pending";
      case "in-progress":
        return "In Progress";
      case "completed":
        return "Completed";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No projects found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Title
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Start Date
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              End Date
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Assigned Users
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {projects.map((project) => (
            <tr key={project._id} className="hover:bg-gray-50">
              <td className="px-6 py-4">
                <div className="font-medium text-gray-900">{project.title}</div>
                <div className="text-sm text-gray-500 truncate max-w-xs">
                  {project.description}
                </div>
              </td>
              <td className="px-6 py-4">
                <span
                  className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status)}`}
                >
                  {getStatusText(project.status)}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-gray-500">
                {format(new Date(project.startDate), "MMM dd, yyyy")}
              </td>
              <td className="px-6 py-4 text-sm text-gray-500">
                {format(new Date(project.endDate), "MMM dd, yyyy")}
              </td>
              <td className="px-6 py-4">
                <div className="flex -space-x-2">
                  {project.assignedUsers?.slice(0, 3).map((user) => (
                   <div
  key={user._id}
  className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-blue-500 text-white text-xs font-medium ring-2 ring-white"
  title={user.name}
>
  {user?.avatar ? (
    <img
      src={user.avatar}
      alt={user.name}
      className="w-full h-full object-cover"
    />
  ) : (
    (user?.name?.[0] || "U").toUpperCase()
  )}
</div>
                  ))}
                  {project.assignedUsers?.length > 3 && (
                    <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-xs font-medium ring-2 ring-white">
                      +{project.assignedUsers.length - 3}
                    </div>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 text-right space-x-2">
                <button
                  onClick={() => navigate(`/projects/${project._id}`)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <Eye size={18} />
                </button>
                {isAdmin && (
                  <>
                    <button
                      onClick={() => navigate(`/projects/${project._id}/edit`)}
                      className="text-green-600 hover:text-green-800"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => onDelete?.(project._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={18} />
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProjectTable;
