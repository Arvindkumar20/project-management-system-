import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Lock, 
  Shield, 
  Eye, 
  EyeOff,
  Camera,
  CheckCircle,
  XCircle,
  AlertCircle,
  Save,
  UserPlus
} from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const UserForm = ({ 
  initialData, 
  onSubmit, 
  isEdit = false, 
  loading = false 
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
    isActive: true,
    avatar: ''
  });
  
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, level: 'none', message: '' });

  // Password strength levels
  const strengthLevels = {
    weak: { label: 'Weak', color: 'red', bgColor: 'bg-red-500', width: '25%' },
    medium: { label: 'Medium', color: 'yellow', bgColor: 'bg-yellow-500', width: '50%' },
    strong: { label: 'Strong', color: 'green', bgColor: 'bg-green-500', width: '75%' },
    veryStrong: { label: 'Very Strong', color: 'green', bgColor: 'bg-green-600', width: '100%' }
  };

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        email: initialData.email || '',
        password: '',
        confirmPassword: '',
        role: initialData.role || 'user',
        isActive: initialData.isActive !== undefined ? initialData.isActive : true,
        avatar: initialData.avatar || ''
      });
    }
  }, [initialData]);

  // Password strength calculator
  const calculatePasswordStrength = (password) => {
    if (!password) {
      setPasswordStrength({ score: 0, level: 'none', message: 'Enter a password' });
      return;
    }
    
    let score = 0;
    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      numbers: /\d/.test(password),
      special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
      noSpaces: !/\s/.test(password)
    };
    
    if (checks.length) score++;
    if (checks.uppercase) score++;
    if (checks.lowercase) score++;
    if (checks.numbers) score++;
    if (checks.special) score++;
    if (checks.noSpaces) score++;
    
    let level, message;
    if (score <= 2) {
      level = 'weak';
      message = 'Weak password - add more variety';
    } else if (score <= 4) {
      level = 'medium';
      message = 'Medium password - could be stronger';
    } else {
      level = 'veryStrong';
      message = 'Excellent password!';
    }
    
    setPasswordStrength({ score, level, message, checks });
  };

  // Validation functions
  const validateName = (name) => {
    if (!name) return 'Name is required';
    if (name.length < 2) return 'Name must be at least 2 characters';
    if (name.length > 50) return 'Name cannot exceed 50 characters';
    if (!/^[a-zA-Z\s\-']+$/.test(name)) {
      return 'Name can only contain letters, spaces, hyphens, and apostrophes';
    }
    if (/\s{2,}/.test(name)) return 'Name cannot contain multiple consecutive spaces';
    return null;
  };

  const validateEmail = (email) => {
    if (!email) return 'Email is required';
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) return 'Please enter a valid email address';
    
    // Check for common disposable email domains
    const disposableDomains = [
      'tempmail.com', 'throwaway.com', 'mailinator.com', 'guerrillamail.com',
      '10minutemail.com', 'yopmail.com', 'trashmail.com'
    ];
    const domain = email.split('@')[1];
    if (disposableDomains.includes(domain)) {
      return 'Please use a valid email address (disposable emails are not allowed)';
    }
    if (email.length > 100) return 'Email address is too long (maximum 100 characters)';
    return null;
  };

  const validatePassword = (password) => {
    if (!isEdit && !password) return 'Password is required';
    if (password && password.length < 8) return 'Password must be at least 8 characters';
    if (password && password.length > 50) return 'Password cannot exceed 50 characters';
    if (password && !/(?=.*[a-z])/.test(password)) {
      return 'Password must contain at least one lowercase letter';
    }
    if (password && !/(?=.*[A-Z])/.test(password)) {
      return 'Password must contain at least one uppercase letter';
    }
    if (password && !/(?=.*\d)/.test(password)) {
      return 'Password must contain at least one number';
    }
    if (password && !/(?=.*[!@#$%^&*])/.test(password)) {
      return 'Password must contain at least one special character (!@#$%^&*)';
    }
    if (password && /\s/.test(password)) return 'Password cannot contain spaces';
    return null;
  };

  const validateConfirmPassword = (confirmPassword) => {
    if (!isEdit && !confirmPassword) return 'Please confirm your password';
    if (formData.password && confirmPassword && formData.password !== confirmPassword) {
      return 'Passwords do not match';
    }
    return null;
  };

  const validateRole = (role) => {
    if (!role) return 'Role is required';
    if (!['admin', 'user'].includes(role)) return 'Invalid role selected';
    return null;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setFormData(prev => ({ ...prev, [name]: newValue }));
    
    // Real-time validation
    let error = null;
    switch (name) {
      case 'name':
        error = validateName(value);
        break;
      case 'email':
        error = validateEmail(value);
        break;
      case 'password':
        error = validatePassword(value);
        if (value) calculatePasswordStrength(value);
        else setPasswordStrength({ score: 0, level: 'none', message: '' });
        // Also validate confirm password if it exists
        if (formData.confirmPassword) {
          const confirmError = validateConfirmPassword(formData.confirmPassword);
          setErrors(prev => ({ ...prev, confirmPassword: confirmError }));
        }
        break;
      case 'confirmPassword':
        error = validateConfirmPassword(value);
        break;
      case 'role':
        error = validateRole(value);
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
      case 'name':
        error = validateName(formData.name);
        break;
      case 'email':
        error = validateEmail(formData.email);
        break;
      case 'password':
        error = validatePassword(formData.password);
        break;
      case 'confirmPassword':
        error = validateConfirmPassword(formData.confirmPassword);
        break;
      case 'role':
        error = validateRole(formData.role);
        break;
    }
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size should be less than 2MB');
      return;
    }
    
    setUploadingAvatar(true);
    const uploadFormData = new FormData();
    uploadFormData.append('file', file);
    
    try {
      const response = await api.post('/upload/avatar', uploadFormData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setFormData(prev => ({ ...prev, avatar: response.data.data.url }));
      toast.success('Avatar uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload avatar');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const removeAvatar = () => {
    setFormData(prev => ({ ...prev, avatar: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    newErrors.name = validateName(formData.name);
    newErrors.email = validateEmail(formData.email);
    newErrors.password = validatePassword(formData.password);
    newErrors.confirmPassword = validateConfirmPassword(formData.confirmPassword);
    newErrors.role = validateRole(formData.role);
    
    // Remove null values
    Object.keys(newErrors).forEach(key => {
      if (newErrors[key] === null) delete newErrors[key];
    });
    
    setErrors(newErrors);
    
    // Mark all fields as touched
    const allTouched = {
      name: true,
      email: true,
      role: true
    };
    if (!isEdit || formData.password) {
      allTouched.password = true;
      allTouched.confirmPassword = true;
    }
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
      name: formData.name,
      email: formData.email,
      role: formData.role,
      isActive: formData.isActive
    };
    
    if (formData.password) {
      submitData.password = formData.password;
    }
    
    if (formData.avatar) {
      submitData.avatar = formData.avatar;
    }
    
    await onSubmit(submitData);
  };

  const getFieldError = (fieldName) => {
    return touched[fieldName] && errors[fieldName] ? errors[fieldName] : null;
  };

  const getFieldClass = (fieldName) => {
    const hasError = getFieldError(fieldName);
    return `w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors
      ${hasError ? 'border-red-500' : 'border-gray-300'}
      ${fieldName === 'email' && !isEdit && initialData ? 'bg-gray-50 cursor-not-allowed' : ''}`;
  };

  // Get password strength display
  const getPasswordStrengthDisplay = () => {
    if (!formData.password) return null;
    
    const strength = strengthLevels[passwordStrength.level] || strengthLevels.weak;
    const requirements = [
      { label: 'At least 8 characters', met: passwordStrength.checks?.length },
      { label: 'Uppercase letter', met: passwordStrength.checks?.uppercase },
      { label: 'Lowercase letter', met: passwordStrength.checks?.lowercase },
      { label: 'Number', met: passwordStrength.checks?.numbers },
      { label: 'Special character', met: passwordStrength.checks?.special },
      { label: 'No spaces', met: passwordStrength.checks?.noSpaces }
    ];
    
    return (
      <div className="mt-2 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className={`h-full ${strength.bgColor} transition-all duration-300`}
              style={{ width: strength.width }}
            />
          </div>
          <span className={`ml-2 text-xs font-medium text-${strength.color}-600`}>
            {strength.label}
          </span>
        </div>
        <p className="text-xs text-gray-500">{passwordStrength.message}</p>
        <div className="grid grid-cols-2 gap-1 text-xs">
          {requirements.map((req, index) => (
            <div key={index} className="flex items-center space-x-1">
              {req.met ? (
                <CheckCircle size={12} className="text-green-500" />
              ) : (
                <XCircle size={12} className="text-gray-300" />
              )}
              <span className={req.met ? 'text-gray-700' : 'text-gray-400'}>
                {req.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Avatar Upload */}
      <div className="flex justify-center">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center overflow-hidden">
            {formData.avatar ? (
              <img 
                src={formData.avatar} 
                alt={formData.name || 'Avatar'} 
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-3xl text-white font-bold">
                {formData.name?.charAt(0)?.toUpperCase() || '?'}
              </span>
            )}
          </div>
          <label className="absolute bottom-0 right-0 p-1.5 bg-blue-600 rounded-full cursor-pointer hover:bg-blue-700 transition-colors">
            <Camera size={14} className="text-white" />
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
              disabled={uploadingAvatar}
            />
          </label>
          {formData.avatar && (
            <button
              type="button"
              onClick={removeAvatar}
              className="absolute -top-1 -right-1 p-1 bg-red-500 rounded-full text-white hover:bg-red-600 transition-colors"
            >
              <XCircle size={14} />
            </button>
          )}
        </div>
      </div>
      {uploadingAvatar && (
        <p className="text-center text-sm text-gray-500">Uploading avatar...</p>
      )}

      {/* Name Field */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Full Name <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            className={getFieldClass('name')}
            placeholder="Enter full name"
          />
        </div>
        {getFieldError('name') && (
          <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
            <AlertCircle size={14} />
            <span>{getFieldError('name')}</span>
          </p>
        )}
      </div>

      {/* Email Field */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Email Address <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={isEdit && initialData}
            className={getFieldClass('email')}
            placeholder="user@example.com"
          />
        </div>
        {getFieldError('email') && (
          <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
            <AlertCircle size={14} />
            <span>{getFieldError('email')}</span>
          </p>
        )}
        {isEdit && initialData && (
          <p className="mt-1 text-xs text-gray-500">Email cannot be changed</p>
        )}
      </div>

      {/* Password Field */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {isEdit ? 'New Password (optional)' : 'Password'} {!isEdit && <span className="text-red-500">*</span>}
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            className={getFieldClass('password')}
            placeholder={isEdit ? "Leave blank to keep current password" : "Enter password"}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {getFieldError('password') && (
          <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
            <AlertCircle size={14} />
            <span>{getFieldError('password')}</span>
          </p>
        )}
        {getPasswordStrengthDisplay()}
      </div>

      {/* Confirm Password Field */}
      {(formData.password || !isEdit) && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Confirm Password {!isEdit && <span className="text-red-500">*</span>}
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              className={getFieldClass('confirmPassword')}
              placeholder="Confirm password"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {getFieldError('confirmPassword') && (
            <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
              <AlertCircle size={14} />
              <span>{getFieldError('confirmPassword')}</span>
            </p>
          )}
        </div>
      )}

      {/* Role Field */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Role <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            onBlur={handleBlur}
            className={getFieldClass('role')}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        {getFieldError('role') && (
          <p className="mt-1 text-sm text-red-600">{getFieldError('role')}</p>
        )}
        {formData.role === 'admin' && (
          <p className="mt-1 text-xs text-blue-600 flex items-center space-x-1">
            <AlertCircle size={12} />
            <span>Admin users have full system access</span>
          </p>
        )}
      </div>

      {/* Status Field (Only for edit) */}
      {isEdit && (
        <div>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Account Active</span>
          </label>
          <p className="mt-1 text-xs text-gray-500 ml-6">
            Inactive users cannot log in to the system
          </p>
        </div>
      )}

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
          disabled={loading || uploadingAvatar}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>{isEdit ? 'Updating...' : 'Creating...'}</span>
            </>
          ) : (
            <>
              {isEdit ? <Save size={18} /> : <UserPlus size={18} />}
              <span>{isEdit ? 'Update User' : 'Create User'}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default UserForm;