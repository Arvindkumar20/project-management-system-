import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProjectProvider } from './context/ProjectContext';
import { UserProvider } from './context/UserContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './layouts/Layout';
import LoadingSpinner from './components/LoadingSpinner';
import EditUser from './components/EditUser';

// Lazy load pages for better performance
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ProjectList = lazy(() => import('./pages/ProjectList'));
const ProjectDetails = lazy(() => import('./pages/ProjectDetails'));
const CreateProject = lazy(() => import('./pages/CreateProject'));
const EditProject = lazy(() => import('./pages/EditProject'));
const UserManagement = lazy(() => import('./pages/UserManagement'));
const CreateUser = lazy(() => import('./pages/CreateUser'));
const Profile = lazy(() => import('./pages/Profile'));
const ActivityLogs = lazy(() => import('./pages/ActivityLogs'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const NotFound = lazy(() => import('./pages/NotFound'));

function App() {
  return (
    <Router>
      <AuthProvider>
        <UserProvider>
          <ProjectProvider>
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                  <Route index element={<Navigate to="/dashboard" replace />} />
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="projects" element={<ProjectList />} />
                  <Route path="projects/:id" element={<ProjectDetails />} />
                  <Route path="projects/create" element={<CreateProject />} />
                  <Route path="projects/:id/edit" element={<EditProject />} />
                  <Route path="users" element={
                    <ProtectedRoute requiredRoles={['admin']}>
                      <UserManagement />
                    </ProtectedRoute>
                  } />
                  <Route path="users/create" element={
                    <ProtectedRoute requiredRoles={['admin']}>
                      <CreateUser />
                    </ProtectedRoute>
                  } />
                  <Route path="profile" element={<Profile />} />
                  <Route path="activities" element={
                    <ProtectedRoute requiredRoles={['admin']}>
                      <ActivityLogs />
                    </ProtectedRoute>
                  } />
                </Route>
                 <Route path="/users/:id/edit" element={
                    <ProtectedRoute requiredRoles={['admin']}>
                    <EditUser />
                    </ProtectedRoute>
                  } />
               
                
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
            <Toaster 
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#10b981',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 4000,
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </ProjectProvider>
        </UserProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;