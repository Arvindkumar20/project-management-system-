import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { 
  X, 
  Plus, 
  Calendar, 
  Users, 
  FileText, 
  AlertCircle,
  CheckCircle,
  Clock,
  Upload,
  Trash2,
  UserPlus
} from 'lucide-react';
import { format } from 'date-fns';
import api from '../api/axios';
import toast from 'react-hot-toast';

const ProjectForm = ({ 
  initialData, 
  onSubmit, 
  isEdit = false,
  users = [],
  loading = false 
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    status: 'pending',
    assignedUsers: [],
    attachments: []
  });
  
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [uploading, setUploading] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  // Available statuses
  const statuses = [
    { value: 'pending', label: 'Pending', icon: Clock, color: 'yellow' },
    { value: 'in-progress', label: 'In Progress', icon: AlertCircle, color: 'blue' },
    { value: 'completed', label: 'Completed', icon: CheckCircle, color: 'green' }
  ];

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        startDate: initialData.startDate ? initialData.startDate.split('T')[0] : '',
        endDate: initialData.endDate ? initialData.endDate.split('T')[0] : '',
        status: initialData.status || 'pending',
        assignedUsers: initialData.assignedUsers?.map(u => u._id) || [],
        attachments: initialData.attachments || []
      });
      setSelectedUsers(initialData.assignedUsers || users||[]);
    }
  }, [initialData]);

  // Validation functions
  const validateTitle = (title) => {
    if (!title) return 'Project title is required';
    if (title.length < 3) return 'Project title must be at least 3 characters';
    if (title.length > 100) return 'Project title cannot exceed 100 characters';
    if (!/^[a-zA-Z0-9\s\-_!?.]+$/.test(title)) {
      return 'Title can only contain letters, numbers, spaces, and basic punctuation';
    }
    return null;
  };

  const validateDescription = (description) => {
    if (!description) return 'Project description is required';
    if (description.length < 10) return 'Description must be at least 10 characters';
    if (description.length > 2000) return 'Description cannot exceed 2000 characters';
    return null;
  };

  const validateStartDate = (startDate) => {
    if (!startDate) return 'Start date is required';
    const date = new Date(startDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (isNaN(date.getTime())) return 'Invalid start date';
    if (date < today) return 'Start date cannot be in the past';
    return null;
  };

  const validateEndDate = (endDate) => {
    if (!endDate) return 'End date is required';
    const end = new Date(endDate);
    const start = formData.startDate ? new Date(formData.startDate) : null;
    
    if (isNaN(end.getTime())) return 'Invalid end date';
    if (start && end <= start) return 'End date must be after start date';
    
    if (start) {
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays < 1) return 'Project duration must be at least 1 day';
      if (diffDays > 365) return 'Project duration cannot exceed 365 days';
    }
    return null;
  };

  const validateAssignedUsers = (users) => {
    if (users && users.length > 50) return 'Cannot assign more than 50 users';
    return null;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Real-time validation
    let error = null;
    switch (name) {
      case 'title':
        error = validateTitle(value);
        break;
      case 'description':
        error = validateDescription(value);
        break;
      case 'startDate':
        error = validateStartDate(value);
        if (!error && formData.endDate) {
          const endDateError = validateEndDate(formData.endDate);
          if (endDateError) setErrors(prev => ({ ...prev, endDate: endDateError }));
        }
        break;
      case 'endDate':
        error = validateEndDate(value);
        break;
    }
    
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // Validate on blur
    let error = null;
    switch (name) {
      case 'title':
        error = validateTitle(formData.title);
        break;
      case 'description':
        error = validateDescription(formData.description);
        break;
      case 'startDate':
        error = validateStartDate(formData.startDate);
        break;
      case 'endDate':
        error = validateEndDate(formData.endDate);
        break;
    }
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleAddUser = (user) => {
    if (formData.assignedUsers.includes(user._id)) {
      toast.error('User already assigned');
      return;
    }
    if (formData.assignedUsers.length >= 50) {
      toast.error('Cannot assign more than 50 users');
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      assignedUsers: [...prev.assignedUsers, user._id]
    }));
    setSelectedUsers(prev => [...prev, user]);
    setShowUserDropdown(false);
    setUserSearchTerm('');
  };

  const handleRemoveUser = (userId) => {
    setFormData(prev => ({
      ...prev,
      assignedUsers: prev.assignedUsers.filter(id => id !== userId)
    }));
    setSelectedUsers(prev => prev.filter(user => user._id !== userId));
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    
    // Validate files
    const validFiles = [];
    const invalidFiles = [];
    
    for (const file of files) {
      const isValidType = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'].includes(file.type);
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB
      
      if (isValidType && isValidSize) {
        validFiles.push(file);
      } else {
        invalidFiles.push(file.name);
      }
    }
    
    if (invalidFiles.length > 0) {
      toast.error(`Invalid files: ${invalidFiles.join(', ')}. Only images and PDFs under 5MB allowed.`);
    }
    
    if (validFiles.length === 0) return;
    
    if (formData.attachments.length + validFiles.length > 10) {
      toast.error('Maximum 10 files per project');
      return;
    }
    
    setUploading(true);
    const uploadFormData = new FormData();
    validFiles.forEach(file => uploadFormData.append('files', file));
    
    try {
      const response = await api.post('/upload', uploadFormData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setFormData(prev => ({
        ...prev,
        attachments: [...prev.attachments, ...response.data.data.files]
      }));
      
      toast.success(`${validFiles.length} file(s) uploaded successfully`);
    } catch (error) {
      toast.error('Failed to upload files');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveAttachment = (attachmentIndex) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== attachmentIndex)
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    newErrors.title = validateTitle(formData.title);
    newErrors.description = validateDescription(formData.description);
    newErrors.startDate = validateStartDate(formData.startDate);
    newErrors.endDate = validateEndDate(formData.endDate);
    newErrors.assignedUsers = validateAssignedUsers(formData.assignedUsers);
    
    // Remove null values
    Object.keys(newErrors).forEach(key => {
      if (newErrors[key] === null) delete newErrors[key];
    });
    
    setErrors(newErrors);
    
    // Mark all fields as touched
    const allTouched = {
      title: true,
      description: true,
      startDate: true,
      endDate: true
    };
    setTouched(allTouched);
    
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors before submitting');
      return;
    }
    
    const submitData = {
      title: formData.title,
      description: formData.description,
      startDate: formData.startDate,
      endDate: formData.endDate,
      status: formData.status,
      assignedUsers: formData.assignedUsers,
      attachments: formData.attachments
    };
    
    await onSubmit(submitData);
  };

  const getFieldError = (fieldName) => {
    return touched[fieldName] && errors[fieldName] ? errors[fieldName] : null;
  };

  // Filter available users based on search
  const availableUsers = users.filter(user => 
    !formData.assignedUsers.includes(user._id) &&
    (user.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
     user.email.toLowerCase().includes(userSearchTerm.toLowerCase()))
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Project Title <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors
            ${getFieldError('title') ? 'border-red-500' : 'border-gray-300'}`}
          placeholder="Enter project title"
        />
        {getFieldError('title') && (
          <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
            <AlertCircle size={14} />
            <span>{getFieldError('title')}</span>
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          {formData.title.length}/100 characters
        </p>
      </div>
      
      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          onBlur={handleBlur}
          rows="5"
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors
            ${getFieldError('description') ? 'border-red-500' : 'border-gray-300'}`}
          placeholder="Enter project description"
        />
        {getFieldError('description') && (
          <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
            <AlertCircle size={14} />
            <span>{getFieldError('description')}</span>
          </p>
        )}
        <div className="flex justify-between mt-1">
          <p className="text-xs text-gray-500">
            {formData.description.length}/2000 characters
          </p>
          {formData.description.length > 1800 && (
            <p className="text-xs text-orange-500">
              Approaching limit
            </p>
          )}
        </div>
      </div>
      
      {/* Dates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Date <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors
                ${getFieldError('startDate') ? 'border-red-500' : 'border-gray-300'}`}
            />
          </div>
          {getFieldError('startDate') && (
            <p className="mt-1 text-sm text-red-600">{getFieldError('startDate')}</p>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            End Date <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors
                ${getFieldError('endDate') ? 'border-red-500' : 'border-gray-300'}`}
            />
          </div>
          {getFieldError('endDate') && (
            <p className="mt-1 text-sm text-red-600">{getFieldError('endDate')}</p>
          )}
        </div>
      </div>
      
      {/* Status */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Status
        </label>
        <div className="flex flex-wrap gap-3">
          {statuses.map((status) => {
            const StatusIcon = status.icon;
            const isSelected = formData.status === status.value;
            return (
              <button
                key={status.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, status: status.value }))}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border-2 transition-all duration-200
                  ${isSelected 
                    ? `border-${status.color}-500 bg-${status.color}-50 text-${status.color}-700`
                    : 'border-gray-300 bg-white text-gray-600 hover:border-gray-400'
                  }`}
              >
                <StatusIcon size={18} />
                <span>{status.label}</span>
                {isSelected && <CheckCircle size={14} />}
              </button>
            );
          })}
        </div>
      </div>
      
      {/* Assigned Users */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Assigned Users
        </label>
        
        {/* Selected Users */}
        {selectedUsers.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {selectedUsers.map((user) => (
              <div
                key={user._id}
                className="inline-flex items-center space-x-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-medium">
                  {user.name.charAt(0)}
                </div>
                <span>{user.name}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveUser(user._id)}
                  className="hover:text-blue-900"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
        
        {/* Add User Dropdown */}
        <div className="relative">
          <div className="flex">
            <div className="relative flex-1">
              <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={userSearchTerm}
                onChange={(e) => {
                  setUserSearchTerm(e.target.value);
                  setShowUserDropdown(true);
                }}
                onFocus={() => setShowUserDropdown(true)}
                placeholder="Search users to assign..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="ml-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <UserPlus size={18} />
            </button>
          </div>
          
          {/* User Dropdown */}
          {showUserDropdown && availableUsers.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {availableUsers.map((user) => (
                <button
                  key={user._id}
                  type="button"
                  onClick={() => handleAddUser(user)}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-medium">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
          
          {showUserDropdown && userSearchTerm && availableUsers.length === 0 && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4 text-center">
              <p className="text-sm text-gray-500">No users found</p>
            </div>
          )}
        </div>
        
        {errors.assignedUsers && (
          <p className="mt-1 text-sm text-red-600">{errors.assignedUsers}</p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          {formData.assignedUsers.length}/50 users assigned
        </p>
      </div>
      
      {/* Attachments */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Attachments
        </label>
        
        {/* File Upload */}
        <div className="mb-3">
          <label className="flex items-center justify-center w-full p-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 transition-colors">
            <Upload size={20} className="text-gray-400 mr-2" />
            <span className="text-sm text-gray-600">
              {uploading ? 'Uploading...' : 'Click or drag files to upload'}
            </span>
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
          <p className="mt-1 text-xs text-gray-500">
            Accepted files: JPG, PNG, PDF (Max 5MB per file, up to 10 files)
          </p>
        </div>
        
        {/* Attachments List */}
        {formData.attachments.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Uploaded Files:</p>
            {formData.attachments.map((attachment, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <FileText size={18} className="text-gray-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">{attachment.filename}</p>
                    <p className="text-xs text-gray-500">
                      {attachment.uploadedAt && new Date(attachment.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveAttachment(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-4 border-t">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || uploading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>{isEdit ? 'Updating...' : 'Creating...'}</span>
            </>
          ) : (
            <>
              <span>{isEdit ? 'Update Project' : 'Create Project'}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default ProjectForm;