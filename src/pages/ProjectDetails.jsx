import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Users,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  Upload,
  FileText,
  Download,
  X,
  UserCheck,
} from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "../context/AuthContext";
import { useProject } from "../context/ProjectContext";
import api from "../api/axios";
import toast from "react-hot-toast";
import LoadingSpinner from "../components/LoadingSpinner";
import ConfirmationDialog from "../components/ConfirmationDialog";

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { deleteProject, updateProjectStatus } = useProject();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const fetchProjectDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/projects/${id}`);
      setProject(response.data.data);
    } catch (error) {
      toast.error("Failed to load project details");
      navigate("/projects");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    await deleteProject(id);
    navigate("/projects");
  };

  const handleStatusChange = async () => {
    if (selectedStatus) {
      await updateProjectStatus(id, selectedStatus);
      setShowStatusDialog(false);
      fetchProjectDetails();
    }
  };

  const handleFileUpload = async (e) => {
    const selectedFiles = Array.from(e.target.files);

    // Validate files
    const validFiles = [];
    const invalidFiles = [];

    for (const file of selectedFiles) {
      const isValidType = [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "application/pdf",
      ].includes(file.type);
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB

      if (isValidType && isValidSize) {
        validFiles.push(file);
      } else {
        invalidFiles.push(file.name);
      }
    }

    if (invalidFiles.length > 0) {
      toast.error(
        `Invalid files: ${invalidFiles.join(", ")}. Only images and PDFs under 5MB allowed.`,
      );
    }

    if (validFiles.length === 0) return;
    if (project.attachments.length + validFiles.length > 10) {
      toast.error("Maximum 10 files per project");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    validFiles.forEach((file) => formData.append("files", file));

    try {
      const response = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Update project with new attachments
      const updatedAttachments = [
        ...project.attachments,
        ...response.data.data.files,
      ];
      await api.put(`/projects/${id}`, { attachments: updatedAttachments });

      toast.success("Files uploaded successfully");
      fetchProjectDetails();
    } catch (error) {
      toast.error("Failed to upload files");
    } finally {
      setUploading(false);
      setFiles([]);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (window.confirm("Are you sure you want to delete this file?")) {
      const updatedAttachments = project.attachments.filter(
        (att) => att._id !== attachmentId,
      );
      try {
        await api.put(`/projects/${id}`, { attachments: updatedAttachments });
        toast.success("File deleted successfully");
        fetchProjectDetails();
      } catch (error) {
        toast.error("Failed to delete file");
      }
    }
  };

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

  const getDaysRemaining = () => {
    const today = new Date();
    const endDate = new Date(project?.endDate);
    const diffTime = endDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading) return <LoadingSpinner />;
  if (!project) return <div>Project not found</div>;

  const isAssigned = project.assignedUsers?.some((u) => u._id === user?._id);
  const canEdit = isAdmin || isAssigned;
  const daysRemaining = getDaysRemaining();
  const isOverdue =
    project.status !== "completed" && new Date(project.endDate) < new Date();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate("/projects")}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {project.title}
            </h1>
            <p className="text-gray-500 mt-1">Project ID: {project._id}</p>
          </div>
        </div>

        <div className="flex space-x-3">
          {!isAdmin && isAssigned && project.status !== "completed" && (
            <button
              onClick={() => {
                setSelectedStatus(project.status);
                setShowStatusDialog(true);
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Clock size={18} />
              <span>Update Status</span>
            </button>
          )}

          {isAdmin && (
            <>
              <Link
                to={`/projects/${id}/edit`}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Edit size={18} />
                <span>Edit</span>
              </Link>
              {/* <button
                onClick={() => setShowDeleteDialog(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 size={18} />
                <span>Delete</span>
              </button> */}
            </>
          )}
        </div>
      </div>

      {/* Status Banner */}
      <div
        className={`p-4 rounded-lg ${
          isOverdue
            ? "bg-red-50 border border-red-200"
            : daysRemaining <= 3 && project.status !== "completed"
              ? "bg-yellow-50 border border-yellow-200"
              : "bg-gray-50 border border-gray-200"
        }`}
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-3">
            {isOverdue ? (
              <AlertCircle className="text-red-600" size={24} />
            ) : daysRemaining <= 3 && project.status !== "completed" ? (
              <Clock className="text-yellow-600" size={24} />
            ) : project.status === "completed" ? (
              <CheckCircle className="text-green-600" size={24} />
            ) : (
              <Clock className="text-blue-600" size={24} />
            )}
            <div>
              <p className="font-medium">
                Status:
                <span
                  className={`ml-2 px-2 py-1 text-xs rounded-full ${getStatusColor(project.status)}`}
                >
                  {getStatusText(project.status)}
                </span>
              </p>
              {!isOverdue &&
                project.status !== "completed" &&
                daysRemaining > 0 && (
                  <p className="text-sm text-gray-600 mt-1">
                    {daysRemaining} days remaining until deadline
                  </p>
                )}
              {isOverdue && (
                <p className="text-sm text-red-600 mt-1">
                  Project is overdue by {Math.abs(daysRemaining)} days
                </p>
              )}
              {project.status === "completed" && (
                <p className="text-sm text-green-600 mt-1">
                  Project completed successfully
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">
              Description
            </h2>
            <p className="text-gray-600 whitespace-pre-wrap">
              {project.description}
            </p>
          </div>

          {/* Attachments */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                Attachments
              </h2>
              {canEdit && (
                <label className="cursor-pointer flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                  <Upload size={16} />
                  <span className="text-sm">Upload Files</span>
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
              )}
            </div>

            {uploading && (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-sm text-gray-500 mt-2">Uploading files...</p>
              </div>
            )}

            {project.attachments && project.attachments.length > 0 ? (
              <div className="space-y-2">
                {project.attachments.map((attachment) => (
                  <div
                    key={attachment._id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <FileText size={20} className="text-gray-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {attachment.filename}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(attachment.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <a
                        href={attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 text-blue-600 hover:text-blue-800"
                      >
                        <Download size={18} />
                      </a>
                      {canEdit && (
                        <button
                          onClick={() => handleDeleteAttachment(attachment._id)}
                          className="p-1 text-red-600 hover:text-red-800"
                        >
                          <X size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                No attachments yet
              </p>
            )}
          </div>
        </div>

        {/* Right Column - Info */}
        <div className="space-y-6">
          {/* Project Info */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Project Information
            </h2>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <Calendar size={18} className="text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Start Date</p>
                  <p className="font-medium">
                    {format(new Date(project.startDate), "MMMM dd, yyyy")}
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Calendar size={18} className="text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">End Date</p>
                  <p className="font-medium">
                    {format(new Date(project.endDate), "MMMM dd, yyyy")}
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <UserCheck size={18} className="text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Created By</p>
                  <p className="font-medium">{project.createdBy?.name}</p>
                  <p className="text-xs text-gray-500">
                    {project.createdBy?.email}
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Calendar size={18} className="text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Created At</p>
                  <p className="font-medium">
                    {format(new Date(project.createdAt), "MMMM dd, yyyy")}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Assigned Users */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Users size={18} className="text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-800">
                Assigned Users
              </h2>
            </div>
            {project.assignedUsers && project.assignedUsers.length > 0 ? (
              <div className="space-y-3">
                {project.assignedUsers.map((assignedUser) => (
                  <div
                    key={assignedUser._id}
                    className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg"
                  >
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium">
                      {assignedUser.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">
                        {assignedUser.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {assignedUser.email}
                      </p>
                    </div>
                    {assignedUser._id === user?._id && (
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        You
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                No users assigned
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Dialogs */}
      <ConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Project"
        message={`Are you sure you want to delete "${project.title}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />

      <ConfirmationDialog
        isOpen={showStatusDialog}
        onClose={() => setShowStatusDialog(false)}
        onConfirm={handleStatusChange}
        title="Update Project Status"
        message={
          <div className="space-y-3">
            <p>Select new status for "{project.title}":</p>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        }
        confirmText="Update Status"
        cancelText="Cancel"
        type="info"
      />
    </div>
  );
};

export default ProjectDetails;
