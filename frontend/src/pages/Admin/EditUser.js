import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiSave } from 'react-icons/fi';
import { usersAPI } from '../../services/api';

const EditUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [role, setRole] = useState('');
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        setLoading(true);
        const response = await usersAPI.getUserById(id);
        if (response.data.success) {
          const user = response.data.data;
          setRole(user.role);
          
          // Pre-populate fields
          reset({
            name: user.name || '',
            email: user.email || '',
            rollNumber: user.profile?.rollNumber || '',
            department: user.profile?.department || '',
            semester: user.profile?.semester || '',
            employeeId: user.profile?.employeeId || '',
            designation: user.profile?.designation || '',
            phone: user.profile?.phone || '',
            address: user.profile?.address || '',
            status: user.profile?.status || 'Profile Incomplete',
          });
        }
      } catch (error) {
        toast.error('Failed to load user details');
        navigate('/admin/users');
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [id, reset, navigate]);

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      const payload = {
        name: data.name,
        email: data.email,
        // Profile fields
        rollNumber: data.rollNumber,
        department: data.department,
        semester: data.semester ? Number(data.semester) : null,
        employeeId: data.employeeId,
        designation: data.designation,
        phone: data.phone,
        address: data.address,
        status: data.status,
      };

      await usersAPI.updateUser(id, payload);
      toast.success('✏️ User account updated successfully!');
      navigate('/admin/users');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update user');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="card p-12 text-center">
        <div className="spinner w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full mx-auto mb-4"></div>
        <p className="text-gray-600">Loading user details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/admin/users')}
        className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold"
      >
        <FiArrowLeft />
        Back to User Management
      </button>

      <div className="card p-8 space-y-6">
        <div>
          <h1 className="heading-2">✏️ Edit User Details</h1>
          <p className="text-gray-600">Modify login credentials and profile parameters for <span className="capitalize font-semibold text-indigo-600">{role}</span> profile</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Account Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name *</label>
              <input
                type="text"
                className="input-field"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address *</label>
              <input
                type="email"
                className="input-field"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email address' }
                })}
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
            </div>
          </div>

          {/* Student details */}
          {role === 'student' && (
            <div className="border-t pt-4 mt-4 space-y-4">
              <h3 className="font-semibold text-gray-900">Student Profile Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Roll Number</label>
                  <input
                    type="text"
                    className="input-field"
                    {...register('rollNumber')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Department</label>
                  <input
                    type="text"
                    className="input-field"
                    {...register('department')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Semester</label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    className="input-field"
                    {...register('semester')}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Librarian details */}
          {role === 'librarian' && (
            <div className="border-t pt-4 mt-4 space-y-4">
              <h3 className="font-semibold text-gray-900">Librarian Staff Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Employee ID</label>
                  <input
                    type="text"
                    className="input-field"
                    {...register('employeeId')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Designation</label>
                  <input
                    type="text"
                    className="input-field"
                    {...register('designation')}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Contacts (except Admin) */}
          {role !== 'admin' && (
            <div className="border-t pt-4 mt-4 space-y-4">
              <h3 className="font-semibold text-gray-900">Contact & Status Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    className="input-field"
                    {...register('phone')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Profile Status</label>
                  <select
                    className="input-field"
                    {...register('status')}
                  >
                    <option value="Profile Incomplete">Profile Incomplete</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div className="col-span-full">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Address</label>
                  <textarea
                    rows={3}
                    className="input-field"
                    {...register('address')}
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-full py-3 font-semibold mt-6 text-lg flex items-center justify-center gap-2"
          >
            <FiSave size={18} />
            {submitting ? 'Saving changes...' : 'Save User Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditUser;
