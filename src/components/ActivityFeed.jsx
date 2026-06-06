import React from "react";
import { formatDistanceToNow } from "date-fns";
import {
  UserPlus,
  UserX,
  FolderPlus,
  FolderSync,
  FolderMinus,
  RefreshCw,
  Upload,
} from "lucide-react";

const ActivityFeed = ({ activities }) => {
  const getActivityIcon = (action) => {
    switch (action) {
      case "user_created":
        return <UserPlus className="text-green-600" size={18} />;
      case "user_deleted":
        return <UserX className="text-red-600" size={18} />;
      case "project_created":
        return <FolderPlus className="text-blue-600" size={18} />;
      case "project_updated":
        return <FolderSync className="text-yellow-600" size={18} />;
      case "project_deleted":
        return <FolderMinus className="text-red-600" size={18} />;
      case "status_changed":
        return <RefreshCw className="text-purple-600" size={18} />;
      case "file_uploaded":
        return <Upload className="text-indigo-600" size={18} />;
      default:
        return <FolderPlus className="text-gray-600" size={18} />;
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

  if (!activities || activities.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No recent activity</p>
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {activities.map((activity, index) => (
          <li key={activity._id || index}>
            <div className="relative pb-8">
              {index !== activities.length - 1 && (
                <span
                  className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                  aria-hidden="true"
                />
              )}
              <div className="relative flex space-x-3">
                <div>
                  <span className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center ring-8 ring-white">
                    {getActivityIcon(activity.action)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-gray-500">
                    {getActivityMessage(activity)}
                  </div>
                  <div className="mt-0.5 text-xs text-gray-400">
                    {formatDistanceToNow(
                      new Date(activity.createdAt || activity.timestamp),
                      { addSuffix: true },
                    )}
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ActivityFeed;
