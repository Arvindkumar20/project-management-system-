import React, { useEffect, useState } from 'react';
import { 
  Users, 
  FolderKanban, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  AlertCircle,
  Activity,
  Calendar,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import ProjectStatusChart from '../components/ProjectStatusChart';
import RecentProjectsTable from '../components/RecentProjectsTable';
import ActivityFeed from '../components/ActivityFeed';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('week');

  useEffect(() => {
    fetchDashboardData();
  }, [isAdmin, timeRange]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      let endpoint = '/dashboard';
      if (isAdmin) {
        endpoint = `/dashboard/analytics?range=${timeRange}`;
      } else {
        endpoint = '/dashboard/user';
      }
      const response = await api.get(endpoint);
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAdmin) {
    // User Dashboard View
    const stats = dashboardData?.stats || {};
    const userStats = [
      { title: 'Assigned Projects', value: stats.totalAssigned || 0, icon: FolderKanban, color: 'bg-blue-500' },
      { title: 'In Progress', value: stats.inProgressProjects || 0, icon: Clock, color: 'bg-orange-500' },
      { title: 'Completed', value: stats.completedProjects || 0, icon: CheckCircle, color: 'bg-green-500' },
      { title: 'Completion Rate', value: `${stats.completionRate || 0}%`, icon: TrendingUp, color: 'bg-purple-500' },
    ];

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-500 mt-1">Here's an overview of your projects</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {userStats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>

        {/* Alerts for overdue and due soon projects */}
        {(stats.overdue > 0 || stats.dueSoon > 0) && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Project Alerts</h2>
            <div className="space-y-3">
              {stats.overdue > 0 && (
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center space-x-3">
                    <AlertCircle className="text-red-600" size={20} />
                    <span className="text-red-700">
                      You have {stats.overdue} overdue project{stats.overdue > 1 ? 's' : ''}
                    </span>
                  </div>
                  <Link to="/projects" className="text-red-600 hover:text-red-700 text-sm font-medium">
                    View Details →
                  </Link>
                </div>
              )}
              {stats.dueSoon > 0 && (
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-center space-x-3">
                    <Calendar className="text-yellow-600" size={20} />
                    <span className="text-yellow-700">
                      {stats.dueSoon} project{stats.dueSoon > 1 ? 's are' : ' is'} due within 7 days
                    </span>
                  </div>
                  <Link to="/projects" className="text-yellow-600 hover:text-yellow-700 text-sm font-medium">
                    View Details →
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Upcoming Deadlines */}
        {dashboardData?.upcomingDeadlines?.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Upcoming Deadlines</h2>
              <Link to="/projects" className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center">
                View all <ArrowRight size={16} className="ml-1" />
              </Link>
            </div>
            <div className="space-y-3">
              {dashboardData.upcomingDeadlines.map((project) => (
                <Link
                  key={project._id}
                  to={`/projects/${project._id}`}
                  className="block p-4 border rounded-lg hover:border-blue-300 hover:shadow-sm transition-all"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium text-gray-800">{project.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Due: {new Date(project.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`text-sm font-medium ${
                        project.daysRemaining < 0 ? 'text-red-600' : 
                        project.daysRemaining <= 3 ? 'text-orange-600' : 'text-green-600'
                      }`}>
                        {project.daysRemaining < 0 ? 'Overdue' : `${project.daysRemaining} days left`}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Recent Activity */}
        {dashboardData?.recentActivity?.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h2>
            <ActivityFeed activities={dashboardData.recentActivity} />
          </div>
        )}
      </div>
    );
  }

  // Admin Dashboard View
  const stats = dashboardData?.stats || {};
  const charts = dashboardData?.charts || {};
  
  const adminStats = [
    { title: 'Total Users', value: stats.totalUsers || 0, icon: Users, color: 'bg-blue-500' },
    { title: 'Active Users', value: stats.activeUsers || 0, icon: Activity, color: 'bg-green-500' },
    { title: 'Total Projects', value: stats.totalProjects || 0, icon: FolderKanban, color: 'bg-purple-500' },
    { title: 'Completion Rate', value: `${stats.completionRate || 0}%`, icon: TrendingUp, color: 'bg-indigo-500' },
    { title: 'In Progress', value: stats.inProgressProjects || 0, icon: Clock, color: 'bg-orange-500' },
    { title: 'Overdue', value: stats.overdueProjects || 0, icon: AlertCircle, color: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back! Here's what's happening with your platform.</p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="week">Last 7 Days</option>
          <option value="month">Last 30 Days</option>
          <option value="quarter">Last 90 Days</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {adminStats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Charts Section */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Project Status Distribution</h2>
          <ProjectStatusChart data={charts.projectsByStatus || []} />
        </div>

        {/* Project Timeline */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Project Timeline</h2>
          {charts.projectsTimeline && charts.projectsTimeline.length > 0 ? (
            <div className="space-y-3">
              {charts.projectsTimeline.slice(-6).map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{item.month}</span>
                  <div className="flex-1 mx-4">
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${(item.projects / Math.max(...charts.projectsTimeline.map(t => t.projects))) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-sm font-medium text-gray-700">{item.projects}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No project data available</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Recent Projects</h2>
            <Link to="/projects" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View all →
            </Link>
          </div>
          <RecentProjectsTable projects={dashboardData?.recentData?.projects || []} />
        </div>

        {/* Recent Users */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Recent Users</h2>
            <Link to="/users" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {dashboardData?.recentData?.users?.map((user) => (
              <div key={user._id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {user.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h2>
        <ActivityFeed activities={dashboardData?.recentData?.activities || []} />
      </div>

      {/* Top Performers */}
      {dashboardData?.topPerformers?.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Top Performing Users</h2>
          <div className="space-y-4">
            {dashboardData.topPerformers.map((performer, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-800">{performer.userName}</p>
                  <p className="text-sm text-gray-600">
                    Average completion: {performer.avgCompletionTime} days
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-600">{performer.completedProjects}</p>
                  <p className="text-xs text-gray-500">projects completed</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;