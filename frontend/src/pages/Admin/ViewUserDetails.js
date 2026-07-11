import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiUser, FiMail, FiPhone, FiMapPin, FiCalendar, FiBookOpen } from 'react-icons/fi';
import { usersAPI } from '../../services/api';

const ViewUserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        setLoading(true);
        const response = await usersAPI.getUserById(id);
        if (response.data.success) {
          setUser(response.data.data);
        }
      } catch (error) {
        toast.error('Failed to load user details');
        navigate('/admin/users');
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="card p-12 text-center">
        <div className="spinner w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full mx-auto mb-4"></div>
        <p className="text-gray-600">Loading user details...</p>
      </div>
    );
  }

  if (!user) return null;
  const profile = user.profile || {};

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/admin/users')}
        className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold"
      >
        <FiArrowLeft />
        Back to User Management
      </button>

      {/* Main card */}
      <div className="card p-8 space-y-8">
        {/* Profile header */}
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
            <h2 className="text-3xl font-bold text-gray-900">{user.name}</h2>
            <div className="flex flex-wrap gap-2 items-center justify-center md:justify-start">
              <span className="inline-block bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-xs font-semibold uppercase">
                {user.role}
              </span>
              <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                Account: {user.isActive ? 'Enabled' : 'Disabled'}
              </span>
              {user.role !== 'admin' && (
                <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                  profile.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  Profile: {profile.status || 'Profile Incomplete'}
                </span>
              )}
            </div>
            <p className="text-gray-500 text-sm pt-1">User ID: {user._id}</p>
          </div>
        </div>

        {/* Section info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Section: Account Metadata */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 border-b pb-2 flex items-center gap-2">
              <FiUser /> Account credentials
            </h3>
            <div className="space-y-2">
              <p className="text-gray-600 flex items-center gap-2">
                <FiMail /> <span className="font-semibold text-gray-900">{user.email}</span>
              </p>
              <p className="text-gray-600 flex items-center gap-2">
                <FiCalendar /> Joined: {new Date(user.createdAt).toLocaleDateString()}
              </p>
              <p className="text-gray-600 flex items-center gap-2">
                <FiCalendar /> Last Updated: {new Date(user.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Section: Profile Info (Role specific) */}
          {user.role !== 'admin' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900 border-b pb-2 flex items-center gap-2">
                📂 Profile Details
              </h3>
              <div className="space-y-2">
                {user.role === 'student' && (
                  <>
                    <p className="text-gray-600">
                      Roll Number: <span className="font-semibold text-gray-900">{profile.rollNumber || 'None'}</span>
                    </p>
                    <p className="text-gray-600">
                      Department: <span className="font-semibold text-gray-900">{profile.department || 'None'}</span>
                    </p>
                    <p className="text-gray-600">
                      Semester: <span className="font-semibold text-gray-900">{profile.semester || 'None'}</span>
                    </p>
                    <p className="text-gray-600">
                      Fines Outstanding: <span className="font-semibold text-red-600">${profile.fine || 0}</span>
                    </p>
                  </>
                )}

                {user.role === 'librarian' && (
                  <>
                    <p className="text-gray-600">
                      Employee ID: <span className="font-semibold text-gray-900">{profile.employeeId || 'None'}</span>
                    </p>
                    <p className="text-gray-600">
                      Designation: <span className="font-semibold text-gray-900">{profile.designation || 'None'}</span>
                    </p>
                    <p className="text-gray-600">
                      Permissions: <span className="font-semibold text-gray-900 font-mono text-xs">{profile.permissions?.join(', ') || 'None'}</span>
                    </p>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Section: Contacts */}
        {user.role !== 'admin' && (
          <div className="grid grid-cols-1 gap-6 border-t pt-6">
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900 pb-1 flex items-center gap-2">
                📞 Contact Information
              </h3>
              <div className="space-y-2">
                <p className="text-gray-600 flex items-center gap-2">
                  <FiPhone /> Phone: <span className="font-semibold text-gray-900">{profile.phone || 'None'}</span>
                </p>
                <p className="text-gray-600 flex items-start gap-2">
                  <FiMapPin className="mt-1" /> Address: <span className="font-semibold text-gray-900 max-w-lg leading-relaxed">{profile.address || 'None'}</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Section: Borrow History */}
        {user.role === 'student' && (
          <div className="border-t pt-6 space-y-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <FiBookOpen /> Borrowed Books History
            </h3>
            {profile.borrowedBooks && profile.borrowedBooks.length > 0 ? (
              <div className="space-y-3">
                {profile.borrowedBooks.map((borrow, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-gray-50 border p-4 rounded-lg">
                    <div>
                      <p className="font-semibold text-gray-900">{borrow.bookId?.title || 'Unknown Book Title'}</p>
                      <p className="text-xs text-gray-500 font-mono">ISBN: {borrow.bookId?.isbn || '-'}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                        borrow.isReturned ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {borrow.isReturned ? 'Returned' : 'Active Loan'}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">Due: {new Date(borrow.dueDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No borrow history records found for this student.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewUserDetails;
