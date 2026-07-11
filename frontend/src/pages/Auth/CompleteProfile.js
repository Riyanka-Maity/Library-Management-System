import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import useAuthStore from '../../stores/authStore';
import { authAPI } from '../../services/api';

const CompleteProfile = () => {
  const { user, checkAuth } = useAuthStore();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  // If already active, redirect away
  useEffect(() => {
    if (user && user.status === 'Active') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  if (!user) return null;

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      if (user.role === 'student') {
        const payload = {
          rollNumber: data.rollNumber,
          department: data.department,
          semester: Number(data.semester),
          phone: data.phone,
          address: data.address,
          profileImage: data.profileImage || '',
        };
        await authAPI.completeStudentProfile(payload);
      } else if (user.role === 'librarian') {
        const payload = {
          employeeId: data.employeeId,
          designation: data.designation,
          phone: data.phone,
          address: data.address,
          profileImage: data.profileImage || '',
        };
        await authAPI.completeLibrarianProfile(payload);
      }

      toast.success('🎉 Profile completed successfully!');
      // Sync local Zustand auth state
      await checkAuth();
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to complete profile');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-lg card p-8 space-y-6">
        <div className="text-center">
          <h1 className="heading-2 mb-2">📋 Complete Your Profile</h1>
          <p className="text-gray-600">
            Please fill in your details to activate your account as a <span className="font-semibold capitalize text-indigo-600">{user.role}</span>.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {user.role === 'student' && (
            <>
              {/* Roll Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number *</label>
                <input
                  type="text"
                  placeholder="Enter your Class Roll Number"
                  className="input-field"
                  {...register('rollNumber', { required: 'Roll Number is required' })}
                />
                {errors.rollNumber && <p className="text-red-500 text-sm mt-1">{errors.rollNumber.message}</p>}
              </div>

              {/* Department */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science, Mechanical"
                  className="input-field"
                  {...register('department', { required: 'Department is required' })}
                />
                {errors.department && <p className="text-red-500 text-sm mt-1">{errors.department.message}</p>}
              </div>

              {/* Semester */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Semester *</label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  placeholder="1"
                  className="input-field"
                  {...register('semester', {
                    required: 'Semester is required',
                    min: { value: 1, message: 'Semester must be between 1 and 8' },
                    max: { value: 8, message: 'Semester must be between 1 and 8' }
                  })}
                />
                {errors.semester && <p className="text-red-500 text-sm mt-1">{errors.semester.message}</p>}
              </div>
            </>
          )}

          {user.role === 'librarian' && (
            <>
              {/* Employee ID */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID *</label>
                <input
                  type="text"
                  placeholder="Enter your Employee ID"
                  className="input-field"
                  {...register('employeeId', { required: 'Employee ID is required' })}
                />
                {errors.employeeId && <p className="text-red-500 text-sm mt-1">{errors.employeeId.message}</p>}
              </div>

              {/* Designation */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Designation *</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Librarian, Assistant"
                  className="input-field"
                  {...register('designation', { required: 'Designation is required' })}
                />
                {errors.designation && <p className="text-red-500 text-sm mt-1">{errors.designation.message}</p>}
              </div>
            </>
          )}

          {/* Contact Details */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
            <input
              type="tel"
              placeholder="e.g. +1 555-0199"
              className="input-field"
              {...register('phone', {
                required: 'Phone number is required',
                pattern: {
                  value: /^[+]?[0-9\s-]{7,15}$/,
                  message: 'Please enter a valid phone number'
                }
              })}
            />
            {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Residential Address *</label>
            <textarea
              placeholder="Enter your complete home address"
              rows={3}
              className="input-field"
              {...register('address', { required: 'Address is required' })}
            />
            {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>}
          </div>

          {/* Profile Picture Link */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Profile Image URL (Optional)</label>
            <input
              type="url"
              placeholder="https://example.com/image.png"
              className="input-field"
              {...register('profileImage')}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-full py-3 font-semibold mt-4 text-lg"
          >
            {submitting ? 'Activating Account...' : 'Complete Registration'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CompleteProfile;
