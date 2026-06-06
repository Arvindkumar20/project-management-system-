import React from 'react';
import { Edit, Trash2, UserCheck, UserX } from 'lucide-react';
import { format } from 'date-fns';

const UserTable = ({ users, loading, onDelete, onEdit }) => {
  const getRoleColor = (role) => {
    return role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800';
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

  if (users.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No users found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {users.map((user) => (
            <tr key={user._id} className="hover:bg-gray-50">
              <td className="px-6 py-4">
                <div className="flex items-center space-x-3">
                 <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-blue-500 text-white font-medium">
  {user?.avatar ? (
    <img
      src={user.avatar}
      alt={user.name}
      className="w-full h-full object-cover"
    />
  ) : (
    user?.name?.charAt(0)?.toUpperCase()
  )}
</div>
                  <div className="font-medium text-gray-900">{user.name}</div>
                </div>
               </td>
              <td className="px-6 py-4 text-sm text-gray-500">{user.email}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 text-xs rounded-full ${getRoleColor(user.role)}`}>
                  {user.role}
                </span>
               </td>
              <td className="px-6 py-4">
                {user.isActive ? (
                  <span className="flex items-center text-green-600 text-sm">
                    <UserCheck size={14} className="mr-1" />
                    Active
                  </span>
                ) : (
                  <span className="flex items-center text-red-600 text-sm">
                    <UserX size={14} className="mr-1" />
                    Inactive
                  </span>
                )}
               </td>
              <td className="px-6 py-4 text-sm text-gray-500">
                {format(new Date(user.createdAt), 'MMM dd, yyyy')}
               </td>
              <td className="px-6 py-4 text-right space-x-2">
                <button
                  onClick={() => onEdit?.(user)}
                  className="text-green-600 hover:text-green-800"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => onDelete?.(user._id)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 size={18} />
                </button>
               </td>
             </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserTable;