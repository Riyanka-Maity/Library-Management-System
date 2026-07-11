import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import useAuthStore from '../../stores/authStore';
import { authAPI, usersAPI } from '../../services/api';

const MyProfile = () => {
  const { user, checkAuth } = useAuthStore();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  // Normalize role check
  const userRole = user?.role?.toLowerCase() || '';

  // Reset form values when profile details load
  useEffect(() => {
    if (user) {
      reset({
        name: user.name || '',
        department: user.profileDetails?.department || '',
        semester: user.profileDetails?.semester || '',
        designation: user.profileDetails?.designation || '',
        phone: user.profileDetails?.phone || '',
        address: user.profileDetails?.address || '',
        profileImage: user.profileDetails?.profileImage || user.profileImage || '',
      });
    }
  }, [user, reset]);

  if (!user) return null;
  const profile = user.profileDetails || {};

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      if (userRole === 'student') {
        const payload = {
          department: data.department,
          semester: Number(data.semester),
          phone: data.phone,
          address: data.address,
          profileImage: data.profileImage || '',
        };
        await authAPI.updateStudentProfile(payload);
      } else if (userRole === 'librarian') {
        const payload = {
          designation: data.designation,
          phone: data.phone,
          address: data.address,
          profileImage: data.profileImage || '',
        };
        await authAPI.updateLibrarianProfile(payload);
      } else if (userRole === 'admin') {
        // Admin edits name and profileImage directly via user update API
        const payload = {
          name: data.name,
          profileImage: data.profileImage || '',
        };
        await usersAPI.updateUser(user._id || user.id, payload);
      }

      toast.success('🎉 Profile updated successfully!');
      await checkAuth(); // Refresh data in Zustand
      setIsEditing(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSubmitting(false);
    }
  };

  const isAdmin = userRole === 'admin';
  const isStudent = userRole === 'student';
  const isLibrarian = userRole === 'librarian';

  // Disabled state determinations
  const isNameDisabled = !isEditing || !isAdmin;
  const isProfileImageDisabled = !isEditing;
  const isPhoneDisabled = !isEditing;
  const isAddressDisabled = !isEditing;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-2">👤 Personal Profile</h1>
          <p className="text-gray-600">View and manage your library account credentials and contact info</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="btn btn-secondary"
        >
          Back to Dashboard
        </button>
      </div>

      <div className="card p-8 space-y-6">
        {/* Profile Card Header */}
        <div className="flex flex-col md:flex-row items-center gap-6 pb-6 border-b">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold overflow-hidden shadow-md">
            {profile.profileImage || user.profileImage ? (
              <img
                src={profile.profileImage || user.profileImage}
                alt={user.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            ) : (
              <span>{user.name.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="text-center md:text-left space-y-1">
            <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
            <p className="text-indigo-600 font-semibold capitalize">{userRole}</p>
            <p className="text-gray-500 text-sm">{user.email}</p>
            <div className="mt-2">
              <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                isAdmin || profile.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {isAdmin ? 'Active' : profile.status || 'Active'}
              </span>
            </div>
          </div>
        </div>

        {/* View / Edit Mode Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Core User Name - Editable ONLY for admin, read-only for student/librarian */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 font-medium">Full Name</label>
              <input
                type="text"
                disabled={isNameDisabled}
                className={`input-field ${isNameDisabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200' : ''}`}
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
            </div>

            {/* Email - Always Read Only */}
            <div>
              <label className="block text-sm font-semibold text-gray-500 mb-1 font-medium">Email Address</label>
              <input
                type="email"
                value={user.email}
                disabled
                className="input-field bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed"
              />
            </div>

            {/* Student Roll Number (Read Only) */}
            {isStudent && (
              <div>
                <label className="block text-sm font-semibold text-gray-500 mb-1 font-medium">Roll Number</label>
                <input
                  type="text"
                  value={profile.rollNumber || 'Not Provided'}
                  disabled
                  className="input-field bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed"
                />
                <span className="text-xs text-gray-500 mt-1 block">Contact Admin to request changes to Roll Number</span>
              </div>
            )}

            {/* Librarian Employee ID (Read Only) */}
            {isLibrarian && (
              <div>
                <label className="block text-sm font-semibold text-gray-500 mb-1 font-medium">Employee ID</label>
                <input
                  type="text"
                  value={profile.employeeId || 'Not Provided'}
                  disabled
                  className="input-field bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed"
                />
                <span className="text-xs text-gray-500 mt-1 block">Contact Admin to request changes to Employee ID</span>
              </div>
            )}

            {/* Student specific fields */}
            {isStudent && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1 font-medium">Department</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    className={`input-field ${!isEditing ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}`}
                    {...register('department', { required: 'Department is required' })}
                  />
                  {errors.department && <p className="text-red-500 text-sm mt-1">{errors.department.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1 font-medium">Semester</label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    disabled={!isEditing}
                    className={`input-field ${!isEditing ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}`}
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

            {/* Librarian designation */}
            {isLibrarian && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1 font-medium">Designation</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  className={`input-field ${!isEditing ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}`}
                  {...register('designation', { required: 'Designation is required' })}
                />
                {errors.designation && <p className="text-red-500 text-sm mt-1">{errors.designation.message}</p>}
              </div>
            )}

            {/* Contact Phone (Hide for Admin) */}
            {!isAdmin && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1 font-medium">Phone Number</label>
                <input
                  type="tel"
                  disabled={isPhoneDisabled}
                  className={`input-field ${isPhoneDisabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200' : ''}`}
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
            )}
          </div>

          {/* Contact Address (Hide for Admin) */}
          {!isAdmin && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 font-medium">Address</label>
              <textarea
                disabled={isAddressDisabled}
                rows={3}
                className={`input-field ${isAddressDisabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200' : ''}`}
                {...register('address', { required: 'Address is required' })}
              />
              {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>}
            </div>
          )}

          {/* Profile Picture Link */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1 font-medium">Profile Image URL</label>
            <input
              type="url"
              disabled={isProfileImageDisabled}
              className={`input-field ${isProfileImageDisabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200' : ''}`}
              {...register('profileImage')}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 border-t pt-6 mt-6">
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="btn btn-primary px-6"
              >
                Edit Profile Info
              </button>
            ) : (
              <>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-success px-6"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    // Reset fields back to original values
                    reset();
                  }}
                  className="btn btn-secondary px-6"
                  disabled={submitting}
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default MyProfile;
