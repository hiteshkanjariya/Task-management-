'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  Flag,
  ChevronLeft,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { ITask, IUser } from '@/types';
import { createTaskSchema, editTaskSchema } from '@/validations/task';
import { useToast } from '@/components/ui/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import Skeleton, { SkeletonTableRow } from '@/components/ui/Skeleton';

export default function AdminTasksPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [page, setPage] = useState(1);
  const limit = 5;

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<ITask | null>(null);

  // Query tasks
  const { data: tasksData, isLoading: tasksLoading } = useQuery({
    queryKey: ['admin-tasks', page, search, statusFilter, priorityFilter, employeeFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', limit.toString());
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      if (priorityFilter) params.append('priority', priorityFilter);
      if (employeeFilter) params.append('assignedTo', employeeFilter);

      const res = await axios.get(`/api/tasks?${params.toString()}`);
      return res.data.data;
    },
  });

  // Query users (for assignee dropdown)
  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await axios.get('/api/users');
      return res.data.data as IUser[];
    },
  });

  // Filter out non-employee roles for assign dropdown
  const employees = users?.filter((u) => u.role === 'employee') || [];

  // Create Form
  const {
    register: regCreate,
    handleSubmit: handleCreateSubmit,
    reset: resetCreate,
    formState: { errors: createErrors },
  } = useForm({
    resolver: zodResolver(createTaskSchema),
  });

  // Edit Form
  const {
    register: regEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { errors: editErrors },
  } = useForm({
    resolver: zodResolver(editTaskSchema),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await axios.post('/api/tasks', data);
      return res.data;
    },
    onSuccess: (data) => {
      toast(data.message || 'Task created successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setIsCreateOpen(false);
      resetCreate();
    },
    onError: (err: any) => {
      toast(err.response?.data?.error || 'Failed to create task', 'error');
    },
  });

  const editMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await axios.put(`/api/tasks/${id}`, data);
      return res.data;
    },
    onSuccess: (data) => {
      toast(data.message || 'Task updated successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setIsEditOpen(false);
      setSelectedTask(null);
      resetEdit();
    },
    onError: (err: any) => {
      toast(err.response?.data?.error || 'Failed to update task', 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await axios.delete(`/api/tasks/${id}`);
      return res.data;
    },
    onSuccess: (data) => {
      toast(data.message || 'Task deleted successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
    onError: (err: any) => {
      toast(err.response?.data?.error || 'Failed to delete task', 'error');
    },
  });

  const onCreateSubmit = (data: any) => {
    createMutation.mutate(data);
  };

  const onEditSubmit = (data: any) => {
    if (!selectedTask) return;
    editMutation.mutate({ id: selectedTask._id, data });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteMutation.mutate(id);
    }
  };

  const openEditModal = (task: ITask) => {
    setSelectedTask(task);
    
    // Format date string for HTML date input: YYYY-MM-DD
    const isoDate = task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '';
    const assignedId = typeof task.assignedTo === 'object' ? task.assignedTo._id : task.assignedTo;

    resetEdit({
      title: task.title,
      description: task.description,
      assignedTo: assignedId,
      priority: task.priority,
      status: task.status,
      progress: task.progress,
      dueDate: isoDate,
    });
    setIsEditOpen(true);
  };

  const tasks: ITask[] = tasksData?.tasks || [];
  const pagination = tasksData?.pagination || { total: 0, pages: 1 };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Task Management</h2>
          <p className="text-xs text-gray-500 mt-0.5">Create, schedule, assign, and track employee progress</p>
        </div>
        <Button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-2 text-xs py-2 shadow-md shadow-indigo-600/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create Task
        </Button>
      </div>

      {/* Filter and Search controls */}
      <div className="bg-[#151d30] border border-slate-800 rounded-xl p-4 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <Input
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 bg-slate-900 border-slate-800 text-xs py-2"
            />
          </div>

          {/* Status Filter */}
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
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-900 border-slate-800 text-xs py-2"
            />
          </div>

          {/* Priority Filter */}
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
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-900 border-slate-800 text-xs py-2"
            />
          </div>

          {/* Employee Filter */}
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-slate-500 shrink-0 hidden sm:block" />
            <Select
              options={[
                { value: '', label: 'All Employees' },
                ...employees.map((emp) => ({ value: emp._id, label: emp.name })),
              ]}
              value={employeeFilter}
              onChange={(e) => {
                setEmployeeFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-900 border-slate-800 text-xs py-2"
            />
          </div>
        </div>
      </div>

      {/* Task Table List */}
      <div className="bg-[#151d30] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-sans">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-semibold text-gray-400 uppercase tracking-wider bg-slate-900/40">
                <th className="px-6 py-4">Task Details</th>
                <th className="px-6 py-4">Assigned To</th>
                <th className="px-6 py-4">Status & Progress</th>
                <th className="px-6 py-4">Priority & Due Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-sm">
              {tasksLoading ? (
                Array.from({ length: limit }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={5} className="p-0">
                      <SkeletonTableRow />
                    </td>
                  </tr>
                ))
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500 text-sm">
                    No tasks found matching the criteria. Click Create Task to add one.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task._id} className="hover:bg-slate-800/10 transition-colors">
                    <td className="px-6 py-4 max-w-xs">
                      <p className="font-semibold text-gray-200 truncate">{task.title}</p>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-1">{task.description}</p>
                    </td>
                    <td className="px-6 py-4">
                      {typeof task.assignedTo === 'object' ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={task.assignedTo.avatar || 'https://ui-avatars.com/api/?name=User'}
                            alt={task.assignedTo.name}
                            className="w-7 h-7 rounded-full border border-slate-700 object-cover"
                          />
                          <span className="font-medium text-xs text-gray-300">{task.assignedTo.name}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 space-y-1.5">
                      <Badge variant={task.status} />
                      <div className="flex items-center gap-2 w-32">
                        <div className="w-full bg-slate-900 rounded-full h-1.5">
                          <div
                            className="bg-indigo-500 h-1.5 rounded-full"
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400">{task.progress}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 space-y-1">
                      <Badge variant={task.priority} />
                      <div className="flex items-center gap-1 text-[11px] text-gray-400 font-semibold mt-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {new Date(task.dueDate).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(task)}
                          className="p-1.5 hover:bg-slate-800 rounded-lg text-gray-400 hover:text-emerald-400 transition-colors focus:outline-none"
                          title="Edit Task"
                        >
                          <Edit className="w-4.5 h-4.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(task._id)}
                          className="p-1.5 hover:bg-slate-800 rounded-lg text-gray-400 hover:text-rose-400 transition-colors focus:outline-none"
                          title="Delete Task"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {pagination.pages > 1 && (
          <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-between bg-slate-900/20">
            <span className="text-xs text-gray-500">
              Showing Page <span className="font-semibold text-gray-300">{page}</span> of{' '}
              <span className="font-semibold text-gray-300">{pagination.pages}</span>
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                className="px-2"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="px-2"
                onClick={() => setPage((p) => Math.min(p + 1, pagination.pages))}
                disabled={page === pagination.pages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Modal - Create Task */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Task">
        <form onSubmit={handleCreateSubmit(onCreateSubmit)} className="space-y-4">
          <Input
            label="Task Title"
            placeholder="E.g. Setup deployment branch"
            error={createErrors.title?.message as string}
            {...regCreate('title')}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Task Description
            </label>
            <textarea
              rows={3}
              placeholder="Describe the goals and deliverables..."
              className="w-full px-4 py-2 bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-lg text-sm text-gray-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              {...regCreate('description')}
            />
            {createErrors.description && (
              <span className="text-xs text-rose-400 font-medium mt-0.5">
                {createErrors.description.message as string}
              </span>
            )}
          </div>
          <Select
            label="Assign Employee"
            options={[
              { value: '', label: 'Select Team Member' },
              ...employees.map((emp) => ({ value: emp._id, label: emp.name })),
            ]}
            error={createErrors.assignedTo?.message as string}
            {...regCreate('assignedTo')}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Priority Level"
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
              ]}
              error={createErrors.priority?.message as string}
              {...regCreate('priority')}
            />
            <Input
              label="Due Date"
              type="date"
              error={createErrors.dueDate?.message as string}
              {...regCreate('dueDate')}
            />
          </div>
          <Button type="submit" className="w-full mt-2" isLoading={createMutation.isPending}>
            Assign Task
          </Button>
        </form>
      </Modal>

      {/* Modal - Edit Task */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Task Details">
        <form onSubmit={handleEditSubmit(onEditSubmit)} className="space-y-4">
          <Input
            label="Task Title"
            placeholder="Title"
            error={editErrors.title?.message as string}
            {...regEdit('title')}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Task Description
            </label>
            <textarea
              rows={3}
              placeholder="Description"
              className="w-full px-4 py-2 bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-lg text-sm text-gray-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              {...regEdit('description')}
            />
            {editErrors.description && (
              <span className="text-xs text-rose-400 font-medium mt-0.5">
                {editErrors.description.message as string}
              </span>
            )}
          </div>
          <Select
            label="Assign Employee"
            options={[
              { value: '', label: 'Select Team Member' },
              ...employees.map((emp) => ({ value: emp._id, label: emp.name })),
            ]}
            error={editErrors.assignedTo?.message as string}
            {...regEdit('assignedTo')}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Priority Level"
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
              ]}
              error={editErrors.priority?.message as string}
              {...regEdit('priority')}
            />
            <Input
              label="Due Date"
              type="date"
              error={editErrors.dueDate?.message as string}
              {...regEdit('dueDate')}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Status"
              options={[
                { value: 'pending', label: 'Pending' },
                { value: 'in-progress', label: 'In Progress' },
                { value: 'completed', label: 'Completed' },
              ]}
              error={editErrors.status?.message as string}
              {...regEdit('status')}
            />
            <div className="flex flex-col gap-1.5">
              <Input
                label="Progress %"
                type="number"
                min={0}
                max={100}
                error={editErrors.progress?.message as string}
                {...regEdit('progress', { valueAsNumber: true })}
              />
            </div>
          </div>
          <Button type="submit" className="w-full mt-2" isLoading={editMutation.isPending}>
            Save Changes
          </Button>
        </form>
      </Modal>
    </div>
  );
}
