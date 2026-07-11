import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiSearch, FiUserPlus, FiEdit, FiTrash2, FiEye, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { usersAPI } from '../../services/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('student'); // 'student', 'librarian', 'admin'
  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getAllUsers();
      if (response.data.success) {
        setUsers(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (id) => {
    try {
      const response = await usersAPI.toggleUserStatus(id);
      if (response.data.success) {
        toast.success(response.data.message);
        // Refresh local state list
        setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !u.isActive } : u));
      }
    } catch (error) {
      toast.error('Failed to change user status');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('🚨 WARNING: Deleting this user will remove both their login account and all profile metadata. This action is transactional and irreversible. Do you want to proceed?')) {
      try {
        const response = await usersAPI.deleteUser(id);
        if (response.data.success) {
          toast.success('🗑️ User and linked documents deleted successfully!');
          setUsers(prev => prev.filter(u => u._id !== id));
        }
      } catch (error) {
        toast.error('Failed to delete user');
      }
    }
  };

  // Filtered lists
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      if (user.role !== activeTab) return false;
      
      const matchQuery = searchTerm.toLowerCase();
      const matchesSearch = 
        user.name?.toLowerCase().includes(matchQuery) ||
        user.email?.toLowerCase().includes(matchQuery) ||
        user.profile?.rollNumber?.toLowerCase().includes(matchQuery) ||
        user.profile?.employeeId?.toLowerCase().includes(matchQuery) ||
        user.profile?.department?.toLowerCase().includes(matchQuery);
      
      return matchesSearch;
    });
  }, [users, activeTab, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
        <div>
          <h1 className="heading-2">👥 User & Access Management</h1>
          <p className="text-gray-600">Register and manage Student profiles, Librarian staff permissions, and Admin roles</p>
        </div>
        <button
          onClick={() => navigate('/admin/users/add')}
          className="btn btn-primary inline-flex items-center gap-2"
        >
          <FiUserPlus size={18} />
          Create New User
        </button>
      </div>

      {/* Tabs Selection */}
      <div className="flex gap-2 border-b">
        {['student', 'librarian', 'admin'].map((role) => (
          <button
            key={role}
            onClick={() => {
              setActiveTab(role);
              setSearchTerm('');
            }}
            className={`px-6 py-3 font-semibold border-b-2 capitalize transition ${
              activeTab === role
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-indigo-600'
            }`}
          >
            {role}s ({users.filter(u => u.role === role).length})
          </button>
        ))}
      </div>

      {/* Search filters */}
      <div className="card p-4 border border-gray-200 rounded-xl">
        <div className="relative">
          <FiSearch className="absolute left-3 top-3 text-gray-400" size={18} />
          <input
            type="text"
            placeholder={`Search ${activeTab}s by name, email, department, roll/employee id...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent pl-10 pr-4 py-2 border rounded-lg w-full outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
          />
        </div>
      </div>

      {/* Table Section */}
      {loading ? (
        <div className="card p-12 text-center">
          <div className="spinner w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Fetching user records...</p>
        </div>
      ) : filteredUsers.length > 0 ? (
        <div className="overflow-x-auto card border border-gray-200 rounded-xl shadow-sm">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Name & Email</th>
                {activeTab === 'student' && (
                  <>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Roll No</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Department</th>
                  </>
                )}
                {activeTab === 'librarian' && (
                  <>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Employee ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Designation</th>
                  </>
                )}
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Login Access</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredUsers.map((u) => (
                <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-900">{u.name}</p>
                    <p className="text-sm text-gray-500">{u.email}</p>
                  </td>
                  {activeTab === 'student' && (
                    <>
                      <td className="px-6 py-4 font-mono text-sm">{u.profile?.rollNumber || '-'}</td>
                      <td className="px-6 py-4 text-sm">{u.profile?.department || '-'}</td>
                    </>
                  )}
                  {activeTab === 'librarian' && (
                    <>
                      <td className="px-6 py-4 font-mono text-sm">{u.profile?.employeeId || '-'}</td>
                      <td className="px-6 py-4 text-sm">{u.profile?.designation || '-'}</td>
                    </>
                  )}
                  <td className="px-6 py-4">
                    <span className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-full ${
                      u.profile?.status === 'Active' || u.role === 'admin'
                        ? 'bg-green-100 text-green-800'
                        : u.profile?.status === 'Profile Incomplete'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {u.role === 'admin' ? 'Active' : u.profile?.status || 'Profile Incomplete'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleStatus(u._id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
                        u.isActive
                          ? 'bg-green-50 text-green-700 hover:bg-green-100'
                          : 'bg-red-50 text-red-700 hover:bg-red-100'
                      }`}
                      title={u.isActive ? 'Deactivate account access' : 'Activate account access'}
                    >
                      {u.isActive ? <FiCheckCircle /> : <FiXCircle />}
                      {u.isActive ? 'Enabled' : 'Disabled'}
                    </button>
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    <button
                      onClick={() => navigate(`/admin/users/view/${u._id}`)}
                      className="btn btn-secondary p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
                      title="View user details"
                    >
                      <FiEye size={16} />
                    </button>
                    {u.role !== 'admin' && (
                      <>
                        <button
                          onClick={() => navigate(`/admin/users/edit/${u._id}`)}
                          className="btn btn-secondary p-2 text-amber-600 bg-amber-50 hover:bg-amber-100"
                          title="Edit user details"
                        >
                          <FiEdit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(u._id)}
                          className="btn btn-secondary p-2 text-red-600 bg-red-50 hover:bg-red-100"
                          title="Delete user"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card p-12 text-center bg-gray-50 border border-gray-200 rounded-xl">
          <p className="text-gray-500 text-lg font-semibold">No {activeTab}s found matching filters</p>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
