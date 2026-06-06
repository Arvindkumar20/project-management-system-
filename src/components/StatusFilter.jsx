import React, { useState, useEffect } from 'react';
import { 
  Filter, 
  X, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  ChevronDown,
  ListFilter,
  RefreshCw
} from 'lucide-react';

const StatusFilter = ({ 
  onFilterChange, 
  initialValue = 'all',
  showCounts = true,
  counts = { pending: 0, 'in-progress': 0, completed: 0 },
  type = 'dropdown', // 'dropdown', 'buttons', 'tabs', 'chips'
  size = 'md', // 'sm', 'md', 'lg'
  className = '',
  placeholder = 'Filter by status',
  showClearButton = true,
  showAllOption = true
}) => {
  const [selectedStatus, setSelectedStatus] = useState(initialValue);
  const [isOpen, setIsOpen] = useState(false);

  const statuses = [
    { 
      value: 'all', 
      label: 'All Projects', 
      icon: ListFilter,
      color: 'gray',
      bgColor: 'bg-gray-100',
      textColor: 'text-gray-700',
      hoverColor: 'hover:bg-gray-200'
    },
    { 
      value: 'pending', 
      label: 'Pending', 
      icon: Clock,
      color: 'yellow',
      bgColor: 'bg-yellow-100',
      textColor: 'text-yellow-800',
      hoverColor: 'hover:bg-yellow-200'
    },
    { 
      value: 'in-progress', 
      label: 'In Progress', 
      icon: AlertCircle,
      color: 'blue',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-800',
      hoverColor: 'hover:bg-blue-200'
    },
    { 
      value: 'completed', 
      label: 'Completed', 
      icon: CheckCircle,
      color: 'green',
      bgColor: 'bg-green-100',
      textColor: 'text-green-800',
      hoverColor: 'hover:bg-green-200'
    }
  ];

  const sizeClasses = {
    sm: {
      button: 'px-2 py-1 text-xs',
      icon: 'w-3 h-3',
      dropdown: 'text-sm'
    },
    md: {
      button: 'px-3 py-2 text-sm',
      icon: 'w-4 h-4',
      dropdown: 'text-sm'
    },
    lg: {
      button: 'px-4 py-2 text-base',
      icon: 'w-5 h-5',
      dropdown: 'text-base'
    }
  };

  useEffect(() => {
    setSelectedStatus(initialValue);
  }, [initialValue]);

  const handleStatusChange = (statusValue) => {
    setSelectedStatus(statusValue);
    onFilterChange?.(statusValue);
    setIsOpen(false);
  };

  const handleClear = () => {
    setSelectedStatus('all');
    onFilterChange?.('all');
  };

  // Dropdown style filter
  const renderDropdown = () => {
    const currentStatus = statuses.find(s => s.value === selectedStatus) || statuses[0];
    const CurrentIcon = currentStatus.icon;

    return (
      <div className={`relative ${className}`}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`inline-flex items-center justify-between space-x-2 border border-gray-300 rounded-lg ${sizeClasses[size].button} bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 min-w-[140px]`}
        >
          <div className="flex items-center space-x-2">
            <CurrentIcon className={`${sizeClasses[size].icon} ${currentStatus.textColor}`} />
            <span className="text-gray-700">{currentStatus.label}</span>
            {showCounts && counts[selectedStatus] > 0 && selectedStatus !== 'all' && (
              <span className={`ml-1 px-1.5 py-0.5 text-xs rounded-full ${currentStatus.bgColor} ${currentStatus.textColor}`}>
                {counts[selectedStatus]}
              </span>
            )}
          </div>
          <ChevronDown className={`${sizeClasses[size].icon} text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
            <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-20 py-1">
              {statuses.map((status) => {
                const StatusIcon = status.icon;
                const isSelected = selectedStatus === status.value;
                
                if (!showAllOption && status.value === 'all') return null;
                
                return (
                  <button
                    key={status.value}
                    onClick={() => handleStatusChange(status.value)}
                    className={`w-full px-4 py-2 text-left flex items-center justify-between hover:bg-gray-50 transition-colors ${sizeClasses[size].dropdown}`}
                  >
                    <div className="flex items-center space-x-2">
                      <StatusIcon className={`${sizeClasses[size].icon} ${status.textColor}`} />
                      <span className="text-gray-700">{status.label}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {showCounts && counts[status.value] > 0 && (
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${status.bgColor} ${status.textColor}`}>
                          {counts[status.value]}
                        </span>
                      )}
                      {isSelected && (
                        <CheckCircle className={`${sizeClasses[size].icon} text-blue-500`} />
                      )}
                    </div>
                  </button>
                );
              })}
              
              {showClearButton && selectedStatus !== 'all' && (
                <>
                  <div className="border-t my-1" />
                  <button
                    onClick={handleClear}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                  >
                    <X className="w-4 h-4" />
                    <span>Clear filter</span>
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    );
  };

  // Buttons style filter
  const renderButtons = () => {
    const visibleStatuses = showAllOption ? statuses : statuses.filter(s => s.value !== 'all');
    
    return (
      <div className={`flex flex-wrap gap-2 ${className}`}>
        {visibleStatuses.map((status) => {
          const StatusIcon = status.icon;
          const isSelected = selectedStatus === status.value;
          const count = counts[status.value];
          
          return (
            <button
              key={status.value}
              onClick={() => handleStatusChange(status.value)}
              className={`
                inline-flex items-center space-x-2 rounded-lg transition-all duration-200
                ${sizeClasses[size].button}
                ${isSelected 
                  ? `${status.bgColor} ${status.textColor} ring-2 ring-offset-1 ring-${status.color}-400`
                  : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
                }
              `}
            >
              <StatusIcon className={sizeClasses[size].icon} />
              <span>{status.label}</span>
              {showCounts && count > 0 && (
                <span className={`ml-1 px-1.5 py-0.5 text-xs rounded-full ${
                  isSelected ? 'bg-white bg-opacity-30' : 'bg-gray-100'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
        
        {showClearButton && selectedStatus !== 'all' && (
          <button
            onClick={handleClear}
            className={`inline-flex items-center space-x-2 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 transition-all duration-200 ${sizeClasses[size].button}`}
          >
            <X className={sizeClasses[size].icon} />
            <span>Clear</span>
          </button>
        )}
      </div>
    );
  };

  // Tabs style filter
  const renderTabs = () => {
    const visibleStatuses = showAllOption ? statuses : statuses.filter(s => s.value !== 'all');
    
    return (
      <div className={`border-b border-gray-200 ${className}`}>
        <nav className="-mb-px flex space-x-4">
          {visibleStatuses.map((status) => {
            const StatusIcon = status.icon;
            const isSelected = selectedStatus === status.value;
            const count = counts[status.value];
            
            return (
              <button
                key={status.value}
                onClick={() => handleStatusChange(status.value)}
                className={`
                  flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-all duration-200
                  ${isSelected
                    ? `border-${status.color}-500 text-${status.color}-600`
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <StatusIcon className="w-4 h-4" />
                <span>{status.label}</span>
                {showCounts && count > 0 && (
                  <span className={`ml-1 px-1.5 py-0.5 text-xs rounded-full ${
                    isSelected ? `bg-${status.color}-100 text-${status.color}-700` : 'bg-gray-100 text-gray-600'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    );
  };

  // Chips style filter
  const renderChips = () => {
    const visibleStatuses = showAllOption ? statuses : statuses.filter(s => s.value !== 'all');
    
    return (
      <div className={`flex flex-wrap gap-2 ${className}`}>
        {visibleStatuses.map((status) => {
          const StatusIcon = status.icon;
          const isSelected = selectedStatus === status.value;
          const count = counts[status.value];
          
          return (
            <button
              key={status.value}
              onClick={() => handleStatusChange(status.value)}
              className={`
                inline-flex items-center space-x-1 rounded-full transition-all duration-200
                ${sizeClasses[size].button}
                ${isSelected
                  ? `${status.bgColor} ${status.textColor}`
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }
              `}
            >
              <StatusIcon className={sizeClasses[size].icon} />
              <span>{status.label}</span>
              {showCounts && count > 0 && (
                <span className="ml-0.5 text-xs opacity-75">{count}</span>
              )}
            </button>
          );
        })}
        
        {showClearButton && selectedStatus !== 'all' && (
          <button
            onClick={handleClear}
            className={`inline-flex items-center space-x-1 rounded-full border border-red-200 text-red-600 hover:bg-red-50 transition-all duration-200 ${sizeClasses[size].button}`}
          >
            <X className={sizeClasses[size].icon} />
            <span>Clear</span>
          </button>
        )}
      </div>
    );
  };

  // Select based on type
  const renderFilter = () => {
    switch (type) {
      case 'dropdown':
        return renderDropdown();
      case 'buttons':
        return renderButtons();
      case 'tabs':
        return renderTabs();
      case 'chips':
        return renderChips();
      default:
        return renderDropdown();
    }
  };

  return renderFilter();
};

// Advanced Filter Component with more options
export const AdvancedStatusFilter = ({ 
  onFilterChange,
  initialFilters = {},
  className = ''
}) => {
  const [filters, setFilters] = useState({
    status: initialFilters.status || 'all',
    priority: initialFilters.priority || 'all',
    dateRange: initialFilters.dateRange || 'all',
    assignedTo: initialFilters.assignedTo || 'all'
  });

  const [isExpanded, setIsExpanded] = useState(false);

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' }
  ];

  const priorityOptions = [
    { value: 'all', label: 'All Priority' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' }
  ];

  const dateRangeOptions = [
    { value: 'all', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'overdue', label: 'Overdue' }
  ];

  const handleFilterUpdate = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const handleReset = () => {
    const resetFilters = {
      status: 'all',
      priority: 'all',
      dateRange: 'all',
      assignedTo: 'all'
    };
    setFilters(resetFilters);
    onFilterChange?.(resetFilters);
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== 'all');

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
      <div className="p-4">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <span className="font-medium text-gray-700">Advanced Filters</span>
            {hasActiveFilters && (
              <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
                Active
              </span>
            )}
          </div>
          <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
        </button>

        {isExpanded && (
          <div className="mt-4 space-y-4">
            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterUpdate('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <select
                value={filters.priority}
                onChange={(e) => handleFilterUpdate('priority', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {priorityOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Range
              </label>
              <select
                value={filters.dateRange}
                onChange={(e) => handleFilterUpdate('dateRange', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {dateRangeOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3 pt-2">
              <button
                onClick={handleReset}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Reset All
              </button>
              <button
                onClick={() => setIsExpanded(false)}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Status Badge Component (for displaying status)
export const StatusBadge = ({ status, size = 'md', showIcon = true, className = '' }) => {
  const statusConfig = {
    pending: {
      label: 'Pending',
      icon: Clock,
      color: 'yellow',
      bgColor: 'bg-yellow-100',
      textColor: 'text-yellow-800'
    },
    'in-progress': {
      label: 'In Progress',
      icon: AlertCircle,
      color: 'blue',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-800'
    },
    completed: {
      label: 'Completed',
      icon: CheckCircle,
      color: 'green',
      bgColor: 'bg-green-100',
      textColor: 'text-green-800'
    }
  };

  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base'
  };

  return (
    <span className={`inline-flex items-center space-x-1 rounded-full font-medium ${sizeClasses[size]} ${config.bgColor} ${config.textColor} ${className}`}>
      {showIcon && <Icon className={`${size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'}`} />}
      <span>{config.label}</span>
    </span>
  );
};

// Status Select Component (for forms)
export const StatusSelect = ({ value, onChange, className = '', disabled = false }) => {
  const statuses = [
    { value: 'pending', label: 'Pending', icon: Clock },
    { value: 'in-progress', label: 'In Progress', icon: AlertCircle },
    { value: 'completed', label: 'Completed', icon: CheckCircle }
  ];

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={`px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${className}`}
    >
      {statuses.map(status => (
        <option key={status.value} value={status.value}>
          {status.label}
        </option>
      ))}
    </select>
  );
};

export default StatusFilter;