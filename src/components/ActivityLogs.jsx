import React, { useEffect, useState } from "react";
import {
  RefreshCw,
  Calendar,
  UserPlus,
  UserX,
  FolderPlus,
  FolderSync,
  FolderMinus,
  RefreshCw as StatusChange,
  Upload,
} from "lucide-react";
import { format } from "date-fns";
import api from "../api/axios";
import LoadingSpinner from "../components/LoadingSpinner";
import Pagination from "../components/Pagination";

const ActivityLogs = () => {
  const [activities, setActivities] = useState([]); // Changed to array
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });
  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
    action: "",
    days: 7,
  });

  useEffect(() => {
    fetchActivities();
  }, [filters]);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const response = await api.get("/activities", { params: filters });

      // Handle different response structures
      let activitiesData = [];
      let paginationData = pagination;

      if (response.data.data) {
        // Check if activities is an array or grouped object
        if (Array.isArray(response.data.data.activities)) {
          activitiesData = response.data.data.activities;
        } else if (
          response.data.data.activities &&
          typeof response.data.data.activities === "object"
        ) {
          // If it's grouped by date, flatten it
          activitiesData = Object.values(response.data.data.activities).flat();
        } else if (Array.isArray(response.data.data)) {
          activitiesData = response.data.data;
        }

        paginationData = response.data.data.pagination || pagination;
      } else if (Array.isArray(response.data)) {
        activitiesData = response.data;
      }

      setActivities(activitiesData);
      setPagination(paginationData);
    } catch (error) {
      console.error("Failed to fetch activities:", error);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (action) => {
    switch (action) {
      case "user_created":
        return <UserPlus className="text-green-600" size={20} />;
      case "user_deleted":
        return <UserX className="text-red-600" size={20} />;
      case "project_created":
        return <FolderPlus className="text-blue-600" size={20} />;
      case "project_updated":
        return <FolderSync className="text-yellow-600" size={20} />;
      case "project_deleted":
        return <FolderMinus className="text-red-600" size={20} />;
      case "status_changed":
        return <StatusChange className="text-purple-600" size={20} />;
      case "file_uploaded":
        return <Upload className="text-indigo-600" size={20} />;
      default:
        return <FolderPlus className="text-gray-600" size={20} />;
    }
  };

  const getActivityColor = (action) => {
    switch (action) {
      case "user_created":
      case "project_created":
        return "bg-green-100";
      case "user_deleted":
      case "project_deleted":
        return "bg-red-100";
      case "project_updated":
      case "status_changed":
        return "bg-yellow-100";
      case "file_uploaded":
        return "bg-blue-100";
      default:
        return "bg-gray-100";
    }
  };

  const getActivityMessage = (activity) => {
    const performer = activity.performedBy?.name || "System";

    switch (activity.action) {
      case "user_created":
        return `${performer} created a new user ${activity.targetUser?.name || ""}`;
      case "user_deleted":
        return `${performer} deleted user ${activity.metadata?.email || ""}`;
      case "project_created":
        return `${performer} created project "${activity.targetProject?.title || ""}"`;
      case "project_updated":
        return `${performer} updated project "${activity.targetProject?.title || ""}"`;
      case "project_deleted":
        return `${performer} deleted project "${activity.metadata?.title || ""}"`;
      case "status_changed":
        return `${performer} changed project "${activity.targetProject?.title || ""}" status from ${activity.metadata?.oldStatus} to ${activity.metadata?.newStatus}`;
      case "file_uploaded":
        return `${performer} uploaded files to project "${activity.targetProject?.title || ""}"`;
      default:
        return `${performer} performed ${activity.action}`;
    }
  };

  const handlePageChange = (page) => {
    setFilters((prev) => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleRefresh = () => {
    fetchActivities();
  };

  // Group activities by date for display
  const groupActivitiesByDate = () => {
    const grouped = {};
    activities.forEach((activity) => {
      const date = new Date(activity.createdAt || activity.timestamp)
        .toISOString()
        .split("T")[0];
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(activity);
    });
    return grouped;
  };

  if (loading) return <LoadingSpinner />;

  const groupedActivities = groupActivitiesByDate();
  const hasActivities = Object.keys(groupedActivities).length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Activity Logs</h1>
          <p className="text-gray-500 mt-1">
            Track all system activities and user actions
          </p>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={handleRefresh}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={18} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Action Type
            </label>
            <select
              value={filters.action}
              onChange={(e) => handleFilterChange("action", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Actions</option>
              <option value="user_created">User Created</option>
              <option value="user_deleted">User Deleted</option>
              <option value="project_created">Project Created</option>
              <option value="project_updated">Project Updated</option>
              <option value="project_deleted">Project Deleted</option>
              <option value="status_changed">Status Changed</option>
              <option value="file_uploaded">File Uploaded</option>
            </select>
          </div>

          <div className="w-48">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Time Range
            </label>
            <select
              value={filters.days}
              onChange={(e) =>
                handleFilterChange("days", parseInt(e.target.value))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value={1}>Last 24 Hours</option>
              <option value={7}>Last 7 Days</option>
              <option value={30}>Last 30 Days</option>
              <option value={90}>Last 90 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Activities Timeline */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        {!hasActivities ? (
          <div className="text-center py-12">
            <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500">No activities found</p>
            <p className="text-sm text-gray-400 mt-2">
              Try changing your filters or check back later
            </p>
          </div>
        ) : (
          <div className="flow-root">
            <ul className="-mb-8">
              {Object.entries(groupedActivities).map(
                ([date, dayActivities], dateIndex) => (
                  <li key={date}>
                    <div className="relative pb-8">
                      {dateIndex !==
                        Object.keys(groupedActivities).length - 1 && (
                        <span
                          className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200"
                          aria-hidden="true"
                        />
                      )}
                      <div className="relative flex items-start space-x-3">
                        <div className="relative">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center ring-8 ring-white">
                            <Calendar size={18} className="text-gray-600" />
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-gray-900 mb-4">
                            {format(new Date(date), "EEEE, MMMM dd, yyyy")}
                          </div>
                          <div className="space-y-4">
                            {/* dayActivities is guaranteed to be an array from groupActivitiesByDate */}
                            {dayActivities.map((activity) => (
                              <div
                                key={activity._id}
                                className="flex items-start space-x-3"
                              >
                                <div
                                  className={`p-2 rounded-full ${getActivityColor(activity.action)}`}
                                >
                                  {getActivityIcon(activity.action)}
                                </div>
                                <div className="flex-1">
                                  <p className="text-sm text-gray-900">
                                    <span className="font-medium">
                                      {activity.performedBy?.name || "System"}
                                    </span>{" "}
                                    {getActivityMessage(activity)}
                                  </p>
                                  {activity.targetProject && (
                                    <p className="text-sm text-gray-500 mt-1">
                                      Project: {activity.targetProject.title}
                                    </p>
                                  )}
                                  {activity.targetUser && (
                                    <p className="text-sm text-gray-500 mt-1">
                                      User: {activity.targetUser.name} (
                                      {activity.targetUser.email})
                                    </p>
                                  )}
                                  {activity.metadata &&
                                    Object.keys(activity.metadata).length >
                                      0 && (
                                      <div className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded">
                                        <pre className="whitespace-pre-wrap">
                                          {JSON.stringify(
                                            activity.metadata,
                                            null,
                                            2,
                                          )}
                                        </pre>
                                      </div>
                                    )}
                                  <p className="text-xs text-gray-400 mt-1">
                                    {format(
                                      new Date(
                                        activity.createdAt ||
                                          activity.timestamp,
                                      ),
                                      "h:mm:ss a",
                                    )}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ),
              )}
            </ul>
          </div>
        )}

        {pagination.total > 0 && (
          <div className="mt-6 pt-6 border-t">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-500">
                Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
                of {pagination.total} activities
              </p>
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.pages}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLogs;
