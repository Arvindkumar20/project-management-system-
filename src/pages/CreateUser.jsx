import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useUser } from '../context/UserContext';
import UserForm from '../components/UserForm';

const CreateUser = () => {
  const navigate = useNavigate();
  const { createUser, loading } = useUser();

  const handleSubmit = async (formData) => {
    const success = await createUser(formData);
    if (success) {
      navigate('/users');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/users')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Create New User</h1>
          <p className="text-gray-500 mt-1">Add a new user to the system</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <UserForm 
          onSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default CreateUser;