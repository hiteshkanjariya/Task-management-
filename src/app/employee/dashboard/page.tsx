'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { 
  Search, 
  Filter, 
  Calendar, 
  Flag, 
  CheckCircle2, 
  PlayCircle, 
  HelpCircle,
  Eye,
  Sliders,
  Sparkles
} from 'lucide-react';
import { ITask } from '@/types';
import { useToast } from '@/components/ui/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import Skeleton, { SkeletonCard } from '@/components/ui/Skeleton';

export default function EmployeeDashboardPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Filter states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  // Modals state
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<ITask | null>(null);

  // Edit progress/status temp state
  const [tempStatus, setTempStatus] = useState<'pending' | 'in-progress' | 'completed'>('pending');
  const [tempProgress, setTempProgress] = useState<number>(0);

  // Fetch employee's tasks
  const { data: tasks, isLoading, error } = useQuery({
    queryKey: ['employee-tasks'],
    queryFn: async () => {
      // API automatically filters tasks assigned to session user
      const res = await axios.get('/api/tasks');
      return res.data.data.tasks as ITask[];
    },
  });

  // Task Update Mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, status, progress }: { id: string; status: string; progress: number }) => {
      const res = await axios.put(`/api/tasks/${id}`, { status, progress });
      return res.data;
    },
    onSuccess: (data) => {
      toast(data.message || 'Task progress updated successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['employee-tasks'] });
      setIsDetailOpen(false);
      setSelectedTask(null);
    },
    onError: (err: any) => {
      toast(err.response?.data?.error || 'Failed to update task progress', 'error');
    },
  });

  const openDetailModal = (task: ITask) => {
    setSelectedTask(task);
    setTempStatus(task.status);
    setTempProgress(task.progress);
    setIsDetailOpen(true);
  };

  const handleUpdateProgress = (e: React.FormEvent) => {
    if (!selectedTask) return;
    updateMutation.mutate({
      id: selectedTask._id,
      status: tempStatus,
      progress: tempProgress,
    });
  };

  // Sync range slider with status
  const handleSliderChange = (val: number) => {
    setTempProgress(val);
    if (val === 100) {
      setTempStatus('completed');
    } else if (val > 0 && tempStatus === 'pending') {
      setTempStatus('in-progress');
    } else if (val === 0 && tempStatus === 'in-progress') {
      setTempStatus('pending');
    }
  };

  // Sync status with range slider
  const handleStatusChange = (val: 'pending' | 'in-progress' | 'completed') => {
    setTempStatus(val);
    if (val === 'completed') {
      setTempProgress(100);
    } else if (val === 'pending') {
      setTempProgress(0);
    } else if (val === 'in-progress' && (tempProgress === 0 || tempProgress === 100)) {
      setTempProgress(50); // Default to middle
    }
  };

  if (error) {
    return (
      <div className="bg-rose-950/30 border border-rose-800 p-6 rounded-xl text-rose-300">
        <h3 className="font-semibold text-lg mb-2">Error Connecting</h3>
        <p>Failed to retrieve assigned task configurations. Please reload the dashboard.</p>
      </div>
    );
  }

  // Filter tasks in client side for faster responsiveness
  const filteredTasks = tasks?.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.description.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? task.status === statusFilter : true;
    const matchesPriority = priorityFilter ? task.priority === priorityFilter : true;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Calculate quick metrics for Employee
  const pendingCount = tasks?.filter((t) => t.status === 'pending').length || 0;
  const inProgressCount = tasks?.filter((t) => t.status === 'in-progress').length || 0;
  const completedCount = tasks?.filter((t) => t.status === 'completed').length || 0;

  return (
    <div className="space-y-6">
      {/* Overview stats header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-2 p-6 bg-slate-900 border border-slate-800 rounded-xl relative overflow-hidden flex flex-col justify-center">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full blur-2xl" />
          <h2 className="text-xl font-bold text-gray-100 flex items-center gap-2">
            My Workspace <Sparkles className="w-5 h-5 text-indigo-400" />
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Below is the list of tasks assigned to you. Review description briefs, set status, and adjust completion percentages as you work.
          </p>
        </div>

        {/* Pending card */}
        <div className="bg-[#151d30] border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-amber-950/40 border border-amber-900/40 rounded-xl text-amber-400">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-2xl font-extrabold text-white">{isLoading ? '...' : pendingCount}</h4>
            <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">Pending</p>
          </div>
        </div>

        {/* In progress card */}
        <div className="bg-[#151d30] border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-indigo-950/40 border border-indigo-900/40 rounded-xl text-indigo-400">
            <PlayCircle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-2xl font-extrabold text-white">{isLoading ? '...' : inProgressCount}</h4>
            <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">Active</p>
          </div>
        </div>
      </div>

      {/* Filter panel */}
      <div className="bg-[#151d30] border border-slate-800 rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <Input
              placeholder="Search assigned tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-slate-900 border-slate-800 text-xs py-2"
            />
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500 shrink-0 hidden sm:block" />
            <Select
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'pending', label: 'Pending' },
                { value: 'in-progress', label: 'In Progress' },
                { value: 'completed', label: 'Completed' },
              ]}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-900 border-slate-800 text-xs py-2"
            />
          </div>

          {/* Priority filter */}
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-slate-500 shrink-0 hidden sm:block" />
            <Select
              options={[
                { value: '', label: 'All Priorities' },
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
              ]}
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-slate-900 border-slate-800 text-xs py-2"
            />
          </div>
        </div>
      </div>

      {/* Task Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, idx) => <SkeletonCard key={idx} />)}
        </div>
      ) : !filteredTasks || filteredTasks.length === 0 ? (
        <div className="py-16 text-center bg-[#151d30] border border-slate-800 border-dashed rounded-xl">
          <p className="text-gray-500 text-sm">No tasks assigned to you match these criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map((task) => (
            <div
              key={task._id}
              className="bg-[#151d30] border border-slate-800 rounded-xl p-6 hover:border-indigo-500/25 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Badge variant={task.priority} />
                  <Badge variant={task.status} />
                </div>
                
                <h3 className="text-base font-bold text-gray-100 line-clamp-1 mb-2">
                  {task.title}
                </h3>
                <p className="text-xs text-gray-400 line-clamp-3 mb-6">
                  {task.description}
                </p>
              </div>

              <div className="space-y-4">
                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-gray-500">
                    <span>Task Progress</span>
                    <span>{task.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-1.5">
                    <div
                      className="bg-indigo-500 h-1.5 rounded-full"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-semibold">
                    <Calendar className="w-3.5 h-3.5" />
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex items-center gap-1.5 text-xs py-1.5 cursor-pointer"
                    onClick={() => openDetailModal(task)}
                  >
                    <Eye className="w-4 h-4" />
                    Update
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal - Task Update & Details */}
      <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Update Task Progress">
        {selectedTask && (
          <form onSubmit={(e) => { e.preventDefault(); handleUpdateProgress(e); }} className="space-y-6 text-gray-200">
            {/* Task Info */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant={selectedTask.priority} />
                <span className="text-[10px] text-gray-500 font-semibold flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Due Date: {new Date(selectedTask.dueDate).toLocaleDateString()}
                </span>
              </div>
              <h4 className="text-lg font-bold text-white">{selectedTask.title}</h4>
              <p className="text-xs text-gray-400 leading-relaxed bg-slate-900 border border-slate-800/80 rounded-lg p-3">
                {selectedTask.description}
              </p>
            </div>

            {/* Manager Details */}
            {typeof selectedTask.createdBy === 'object' && (
              <div className="flex items-center gap-3 p-3 bg-slate-900/60 border border-slate-800/80 rounded-lg">
                <img
                  src={selectedTask.createdBy.avatar || 'https://ui-avatars.com/api/?name=Admin'}
                  alt={selectedTask.createdBy.name}
                  className="w-8 h-8 rounded-full border border-slate-700 object-cover"
                />
                <div>
                  <p className="text-xs text-gray-400">Assigned By Manager</p>
                  <p className="text-xs font-semibold text-gray-200">{selectedTask.createdBy.name}</p>
                </div>
              </div>
            )}

            {/* Editable Controls */}
            <div className="space-y-5 pt-3 border-t border-slate-800">
              <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-indigo-400" />
                Work Log Progress
              </h5>

              {/* Status Selector */}
              <div className="w-full">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">
                  Status
                </label>
                <Select
                  options={[
                    { value: 'pending', label: 'Pending' },
                    { value: 'in-progress', label: 'In Progress' },
                    { value: 'completed', label: 'Completed' },
                  ]}
                  value={tempStatus}
                  onChange={(e) => handleStatusChange(e.target.value as any)}
                  className="bg-slate-900 border-slate-800"
                />
              </div>

              {/* Range Slider for Progress */}
              <div className="w-full space-y-2">
                <div className="flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  <span>Percent Completed</span>
                  <span className="text-indigo-400 font-extrabold text-sm">{tempProgress}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={tempProgress}
                  onChange={(e) => handleSliderChange(parseInt(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer h-2 bg-slate-900 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-[10px] text-gray-500 font-semibold px-0.5">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full mt-4"
              isLoading={updateMutation.isPending}
            >
              Update Task Progress
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
