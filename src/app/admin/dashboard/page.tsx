'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { 
  Users, 
  CheckSquare, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import Link from 'next/link';
import { DashboardStats, ITask } from '@/types';
import { SkeletonCard, SkeletonTableRow } from '@/components/ui/Skeleton';
import Badge from '@/components/ui/Badge';

export default function AdminDashboardPage() {
  // Query dashboard statistics
  const { data: statsData, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res = await axios.get('/api/dashboard/stats');
      return res.data.data as DashboardStats;
    },
  });

  // Query high priority / recent tasks
  const { data: tasksData, isLoading: tasksLoading } = useQuery({
    queryKey: ['admin-recent-tasks'],
    queryFn: async () => {
      const res = await axios.get('/api/tasks?limit=5');
      return res.data.data.tasks as ITask[];
    },
  });

  if (statsError) {
    return (
      <div className="bg-rose-950/30 border border-rose-800 p-6 rounded-xl text-rose-300">
        <h3 className="font-semibold text-lg mb-2">Error Loading Dashboard</h3>
        <p>Failed to connect to the backend stats service. Please try reloading or check database connection.</p>
      </div>
    );
  }

  const statItems = statsData
    ? [
        {
          title: 'Total Employees',
          value: statsData.totalEmployees,
          icon: Users,
          color: 'text-sky-400 bg-sky-950/40 border-sky-900/40',
          desc: 'Registered team members',
        },
        {
          title: 'Total Tasks',
          value: statsData.totalTasks,
          icon: CheckSquare,
          color: 'text-violet-400 bg-violet-950/40 border-violet-900/40',
          desc: 'All active and closed tasks',
        },
        {
          title: 'Completed Tasks',
          value: statsData.completedTasks,
          icon: CheckCircle,
          color: 'text-emerald-400 bg-emerald-950/40 border-emerald-900/40',
          desc: `${Math.round(
            (statsData.completedTasks / (statsData.totalTasks || 1)) * 100
          )}% completion rate`,
        },
        {
          title: 'In Progress Tasks',
          value: statsData.inProgressTasks,
          icon: Clock,
          color: 'text-indigo-400 bg-indigo-950/40 border-indigo-900/40',
          desc: 'Tasks currently being updated',
        },
        {
          title: 'Pending Tasks',
          value: statsData.pendingTasks,
          icon: AlertCircle,
          color: 'text-amber-400 bg-amber-950/40 border-amber-900/40',
          desc: 'Tasks waiting to be started',
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-slate-900 border border-slate-800 rounded-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 rounded-full blur-3xl" />
        <div className="relative z-10 space-y-1">
          <h2 className="text-2xl font-bold text-gray-100 flex items-center gap-2">
            Workspace Overview <TrendingUp className="w-5 h-5 text-indigo-400" />
          </h2>
          <p className="text-sm text-gray-400">
            Monitor employee task workflows, completion percentages, and active project timelines.
          </p>
        </div>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {statsLoading
          ? Array.from({ length: 5 }).map((_, idx) => <SkeletonCard key={idx} />)
          : statItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#151d30] border border-slate-800 rounded-xl p-5 hover:border-indigo-500/20 hover:shadow-lg transition-all duration-300 group"
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      {item.title}
                    </span>
                    <div className={`p-2 rounded-lg border ${item.color} group-hover:scale-105 transition-transform`}>
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-3xl font-extrabold text-white">{item.value}</h3>
                    <p className="text-[11px] text-gray-500 font-medium truncate">{item.desc}</p>
                  </div>
                </div>
              );
            })}
      </div>

      {/* Tasks Overview / Table Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Tasks List */}
        <div className="lg:col-span-2 bg-[#151d30] border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Recent Task Pipeline</h3>
                <p className="text-xs text-gray-500 mt-0.5">Quick lookup of recently added assignments</p>
              </div>
              <Link
                href="/admin/tasks"
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 group transition-colors"
              >
                View all tasks
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            <div className="divide-y divide-slate-850">
              {tasksLoading ? (
                Array.from({ length: 4 }).map((_, idx) => <SkeletonTableRow key={idx} />)
              ) : !tasksData || tasksData.length === 0 ? (
                <div className="py-12 text-center text-gray-500 text-sm">
                  No tasks found in the database. Use Task Management to create one.
                </div>
              ) : (
                tasksData.map((task) => (
                  <div key={task._id} className="py-4 flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-200 truncate">{task.title}</p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">{task.description}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant={task.status} />
                      <div className="hidden sm:block text-right">
                        <p className="text-xs font-semibold text-gray-300">
                          {typeof task.assignedTo === 'object' ? task.assignedTo.name : 'Unassigned'}
                        </p>
                        <p className="text-[10px] text-gray-500 mt-0.5">Assigned Employee</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Task Completion Gauge card */}
        <div className="bg-[#151d30] border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-6">Workflow Distribution</h3>
            {statsLoading ? (
              <div className="h-48 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500" />
              </div>
            ) : !statsData || statsData.totalTasks === 0 ? (
              <div className="py-12 text-center text-gray-500 text-sm">No task data available.</div>
            ) : (
              <div className="space-y-5">
                {/* Completed */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-gray-400">
                    <span>Completed</span>
                    <span className="text-emerald-400">
                      {Math.round((statsData.completedTasks / statsData.totalTasks) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2">
                    <div
                      className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(statsData.completedTasks / statsData.totalTasks) * 100}%` }}
                    />
                  </div>
                </div>

                {/* In Progress */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-gray-400">
                    <span>In Progress</span>
                    <span className="text-indigo-400">
                      {Math.round((statsData.inProgressTasks / statsData.totalTasks) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2">
                    <div
                      className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(statsData.inProgressTasks / statsData.totalTasks) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Pending */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-gray-400">
                    <span>Pending</span>
                    <span className="text-amber-400">
                      {Math.round((statsData.pendingTasks / statsData.totalTasks) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2">
                    <div
                      className="bg-amber-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(statsData.pendingTasks / statsData.totalTasks) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 pt-4 border-t border-slate-800 text-center">
            <span className="text-[11px] font-medium text-gray-500">
              Data refreshes dynamically via client caching.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
