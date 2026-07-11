import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiUserPlus } from 'react-icons/fi';
import { usersAPI } from '../../services/api';

const AddUser = () => {
  const [selectedRole, setSelectedRole] = useState('student');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      const payload = {
        name: data.name,
        email: data.email,
        password: data.password,
        role: selectedRole,
        // Profile fields passed to create-user admin API
        rollNumber: data.rollNumber || '',
        department: data.department || '',
        semester: data.semester ? Number(data.semester) : null,
        employeeId: data.employeeId || '',
        designation: data.designation || '',
        phone: data.phone || '',
        address: data.address || '',
      };

      await usersAPI.createUser(payload);
      toast.success('🎉 New user registered successfully!');
      navigate('/admin/users');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to register user');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back navigation */}
      <button
        onClick={() => navigate('/admin/users')}
        className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold"
      >
        <FiArrowLeft />
        Back to User Management
      </button>

      <div className="card p-8 space-y-6">
        <div>
          <h1 className="heading-2">👤 Create User Account</h1>
          <p className="text-gray-600">Register new library members, administrative roles, or librarian staff</p>
        </div>

        {/* Role toggle */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Account Role type</label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="input-field"
          >
            <option value="student">Student</option>
            <option value="librarian">Librarian</option>
            <option value="admin">Administrator</option>
          </select>
        </div>

        {/* Dynamic form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Account Credentials */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
              <input
                type="text"
                placeholder="John Doe"
                className="input-field"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
              <input
                type="email"
                placeholder="john@example.com"
                className="input-field"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email address' }
                })}
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
            </div>

            <div className="col-span-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
              <input
                type="password"
                placeholder="Password (min 6 characters)"
                className="input-field"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
              />
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
            </div>
          </div>

          {/* Student Fields */}
          {selectedRole === 'student' && (
            <div className="border-t pt-4 mt-4 space-y-4">
              <h3 className="font-semibold text-gray-900">Student Profile Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number</label>
                  <input
                    type="text"
                    placeholder="Class Roll Number"
                    className="input-field"
                    {...register('rollNumber')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Computer Science"
                    className="input-field"
                    {...register('department')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    placeholder="1"
                    className="input-field"
                    {...register('semester')}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Librarian Fields */}
          {selectedRole === 'librarian' && (
            <div className="border-t pt-4 mt-4 space-y-4">
              <h3 className="font-semibold text-gray-900">Librarian Staff Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID</label>
                  <input
                    type="text"
                    placeholder="e.g. LIB-902"
                    className="input-field"
                    {...register('employeeId')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
                  <input
                    type="text"
                    placeholder="e.g. Archivist, Assistant Librarian"
                    className="input-field"
                    {...register('designation')}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Contact Details (For Student or Librarian) */}
          {selectedRole !== 'admin' && (
            <div className="border-t pt-4 mt-4 space-y-4">
              <h3 className="font-semibold text-gray-900">Contact & Address Info</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+1 555-0199"
                    className="input-field"
                    {...register('phone')}
                  />
                </div>
                <div className="col-span-full">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Home Address</label>
                  <textarea
                    placeholder="Complete home residential address"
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
            className="btn btn-primary w-full py-3 font-semibold mt-6 text-lg"
          >
            {submitting ? 'Creating account...' : 'Create User'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddUser;
