'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  UserPlus, 
  Edit, 
  Trash2, 
  Eye, 
  Search, 
  Mail, 
  Calendar,
  KeyRound,
  UserCheck
} from 'lucide-react';
import { IUser, ITask } from '@/types';
import { createEmployeeSchema, updateEmployeeSchema } from '@/validations/user';
import { useToast } from '@/components/ui/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import Skeleton from '@/components/ui/Skeleton';

export default function EmployeesPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<IUser | null>(null);

  // Fetch Users
  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await axios.get('/api/users');
      return res.data.data as IUser[];
    },
  });

  // Fetch selected user's assigned tasks (conditional query)
  const { data: assignedTasks, isLoading: tasksLoading } = useQuery({
    queryKey: ['user-tasks', selectedUser?._id],
    queryFn: async () => {
      if (!selectedUser) return [];
      const res = await axios.get(`/api/tasks?assignedTo=${selectedUser._id}`);
      return res.data.data.tasks as ITask[];
    },
    enabled: !!selectedUser && isDetailOpen,
  });

  // React Hook Form for Add Employee
  const {
    register: regAdd,
    handleSubmit: handleAddSubmit,
    reset: resetAdd,
    formState: { errors: addErrors },
  } = useForm({
    resolver: zodResolver(createEmployeeSchema),
  });

  // React Hook Form for Edit Employee
  const {
    register: regEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { errors: editErrors },
  } = useForm({
    resolver: zodResolver(updateEmployeeSchema),
  });

  // Mutations
  const addMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await axios.post('/api/users', data);
      return res.data;
    },
    onSuccess: (data) => {
      toast(data.message || 'Employee created successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsAddOpen(false);
      resetAdd();
    },
    onError: (err: any) => {
      toast(err.response?.data?.error || 'Failed to create employee', 'error');
    },
  });

  const editMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await axios.put(`/api/users/${id}`, data);
      return res.data;
    },
    onSuccess: (data) => {
      toast(data.message || 'Employee details updated', 'success');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsEditOpen(false);
      setSelectedUser(null);
      resetEdit();
    },
    onError: (err: any) => {
      toast(err.response?.data?.error || 'Failed to update employee', 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await axios.delete(`/api/users/${id}`);
      return res.data;
    },
    onSuccess: (data) => {
      toast(data.message || 'Employee deleted successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (err: any) => {
      toast(err.response?.data?.error || 'Failed to delete employee', 'error');
    },
  });

  const onAddSubmit = (data: any) => {
    addMutation.mutate(data);
  };

  const onEditSubmit = (data: any) => {
    if (!selectedUser) return;
    // Strip empty values
    const payload: any = {};
    if (data.name) payload.name = data.name;
    if (data.email) payload.email = data.email;
    if (data.role) payload.role = data.role;
    if (data.password && data.password.trim() !== '') {
      payload.password = data.password;
    }
    editMutation.mutate({ id: selectedUser._id, data: payload });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this employee? All reference statistics will remain, but the account is destroyed.')) {
      deleteMutation.mutate(id);
    }
  };

  const openEditModal = (user: IUser) => {
    setSelectedUser(user);
    resetEdit({
      name: user.name,
      email: user.email,
      role: user.role,
      password: '',
    });
    setIsEditOpen(true);
  };

  const openDetailModal = (user: IUser) => {
    setSelectedUser(user);
    setIsDetailOpen(true);
  };

  // Filter users by search term
  const filteredUsers = users?.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Employee Management</h2>
          <p className="text-xs text-gray-500 mt-0.5">Create, edit, delete, and view details of team members</p>
        </div>
        <Button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 text-xs py-2 shadow-md shadow-indigo-600/10 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Add Employee
        </Button>
      </div>

      {/* Search Input Bar */}
      <div className="relative max-w-md w-full">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
        <Input
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9 bg-[#151d30] border-slate-800 text-sm py-2"
        />
      </div>

      {/* Employees Table List */}
      <div className="bg-[#151d30] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-semibold text-gray-400 uppercase tracking-wider bg-slate-900/40">
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Joined Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-sm">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-40" />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </td>
                    <td className="px-6 py-4">
                      <Skeleton className="h-4 w-24" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Skeleton className="h-8 w-20 ml-auto rounded-lg" />
                    </td>
                  </tr>
                ))
              ) : !filteredUsers || filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500 text-sm">
                    No employees found matching the search criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={user.avatar || 'https://ui-avatars.com/api/?name=User'}
                          alt={user.name}
                          className="w-10 h-10 rounded-full border border-slate-700 object-cover"
                        />
                        <div>
                          <p className="font-semibold text-gray-200">{user.name}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3 text-slate-600" />
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={user.role} />
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-xs font-medium">
                      {new Date(user.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openDetailModal(user)}
                          className="p-1.5 hover:bg-slate-800 rounded-lg text-gray-400 hover:text-indigo-400 transition-colors focus:outline-none"
                          title="View Details"
                        >
                          <Eye className="w-4.5 h-4.5" />
                        </button>
                        <button
                          onClick={() => openEditModal(user)}
                          className="p-1.5 hover:bg-slate-800 rounded-lg text-gray-400 hover:text-emerald-400 transition-colors focus:outline-none"
                          title="Edit Employee"
                        >
                          <Edit className="w-4.5 h-4.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(user._id)}
                          className="p-1.5 hover:bg-slate-800 rounded-lg text-gray-400 hover:text-rose-400 transition-colors focus:outline-none"
                          title="Delete Employee"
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
      </div>

      {/* Modal - Add Employee */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add New Employee">
        <form onSubmit={handleAddSubmit(onAddSubmit)} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="E.g. Alan Turing"
            error={addErrors.name?.message as string}
            {...regAdd('name')}
          />
          <Input
            label="Email Address"
            placeholder="turing@example.com"
            type="email"
            error={addErrors.email?.message as string}
            {...regAdd('email')}
          />
          <div className="relative">
            <Input
              label="Password"
              placeholder="Min 6 characters"
              type="password"
              error={addErrors.password?.message as string}
              {...regAdd('password')}
            />
          </div>
          <Select
            label="Workspace Role"
            options={[
              { value: 'employee', label: 'Employee' },
              { value: 'admin', label: 'Admin' },
            ]}
            error={addErrors.role?.message as string}
            {...regAdd('role')}
          />
          <Button type="submit" className="w-full mt-2" isLoading={addMutation.isPending}>
            Add Employee
          </Button>
        </form>
      </Modal>

      {/* Modal - Edit Employee */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Employee Profile">
        <form onSubmit={handleEditSubmit(onEditSubmit)} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="Full Name"
            error={editErrors.name?.message as string}
            {...regEdit('name')}
          />
          <Input
            label="Email Address"
            placeholder="email@example.com"
            type="email"
            error={editErrors.email?.message as string}
            {...regEdit('email')}
          />
          <Input
            label="New Password (Leave blank to keep current)"
            placeholder="Min 6 characters"
            type="password"
            error={editErrors.password?.message as string}
            {...regEdit('password')}
          />
          <Select
            label="Workspace Role"
            options={[
              { value: 'employee', label: 'Employee' },
              { value: 'admin', label: 'Admin' },
            ]}
            error={editErrors.role?.message as string}
            {...regEdit('role')}
          />
          <Button type="submit" className="w-full mt-2" isLoading={editMutation.isPending}>
            Save Changes
          </Button>
        </form>
      </Modal>

      {/* Modal - View Employee Details */}
      <Modal 
        isOpen={isDetailOpen} 
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedUser(null);
        }} 
        title="Employee Detailed View"
      >
        {selectedUser && (
          <div className="space-y-6 text-gray-200">
            {/* Header info */}
            <div className="flex items-center gap-4 p-4 bg-slate-900 border border-slate-800 rounded-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedUser.avatar || 'https://ui-avatars.com/api/?name=User'}
                alt={selectedUser.name}
                className="w-16 h-16 rounded-full border-2 border-slate-700 object-cover"
              />
              <div>
                <h4 className="text-base font-bold text-white">{selectedUser.name}</h4>
                <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-1">
                  <Mail className="w-3.5 h-3.5 text-slate-600" />
                  {selectedUser.email}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant={selectedUser.role} />
                  <span className="text-[10px] text-gray-500 font-medium flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-600" />
                    Joined: {new Date(selectedUser.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Assigned Tasks lists */}
            <div className="space-y-3">
              <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-indigo-400" />
                Assigned Tasks ({assignedTasks?.length || 0})
              </h5>

              {tasksLoading ? (
                <div className="flex justify-center py-6">
                  <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-indigo-500" />
                </div>
              ) : !assignedTasks || assignedTasks.length === 0 ? (
                <p className="text-xs text-gray-500 py-4 bg-slate-900/20 border border-slate-800 border-dashed rounded-lg text-center">
                  This employee does not have any tasks assigned.
                </p>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-2 border border-slate-800 rounded-lg p-2 bg-slate-905">
                  {assignedTasks.map((task) => (
                    <div
                      key={task._id}
                      className="p-3 bg-slate-900/60 border border-slate-800/80 rounded-lg flex items-center justify-between text-xs hover:border-slate-750 transition-colors"
                    >
                      <div className="flex-1 min-w-0 pr-3">
                        <p className="font-semibold text-gray-300 truncate">{task.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-gray-500">
                            Due: {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                          <span className="text-[10px] text-gray-500">|</span>
                          <span className="text-[10px] text-indigo-400 font-semibold uppercase">
                            {task.priority} Priority
                          </span>
                        </div>
                      </div>
                      <Badge variant={task.status} className="shrink-0" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
