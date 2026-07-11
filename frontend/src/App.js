import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import useAuthStore from './stores/authStore';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import CompleteProfile from './pages/Auth/CompleteProfile';
import BrowseBooks from './pages/Books/BrowseBooks';
import BookDetail from './pages/Books/BookDetail';
import BrowseDigitalContent from './pages/DigitalContent/BrowseDigitalContent';
import ContentDetail from './pages/DigitalContent/ContentDetail';
import Search from './pages/Search';
import Dashboard from './pages/Dashboard/Dashboard';
import MyLibrary from './pages/Dashboard/MyLibrary';
import MyDownloads from './pages/Dashboard/MyDownloads';
import UploadContent from './pages/Dashboard/UploadContent';
import ManageBooks from './pages/Dashboard/ManageBooks';
import Admin from './pages/Admin/Admin';
import MyProfile from './pages/Dashboard/MyProfile';
import UserManagement from './pages/Admin/UserManagement';
import AddUser from './pages/Admin/AddUser';
import EditUser from './pages/Admin/EditUser';
import ViewUserDetails from './pages/Admin/ViewUserDetails';

function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow container-responsive py-8">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/complete-profile"
              element={
                <PrivateRoute isCompleteProfilePage={true}>
                  <CompleteProfile />
                </PrivateRoute>
              }
            />
            <Route path="/books" element={<BrowseBooks />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/digital-content" element={<BrowseDigitalContent />} />
            <Route path="/digital-content/:id" element={<ContentDetail />} />
            <Route path="/search" element={<Search />} />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <MyProfile />
                </PrivateRoute>
              }
            />
            <Route
              path="/my-library"
              element={
                <PrivateRoute>
                  <MyLibrary />
                </PrivateRoute>
              }
            />
            <Route
              path="/dashboard/downloads"
              element={
                <PrivateRoute>
                  <MyDownloads />
                </PrivateRoute>
              }
            />
            <Route
              path="/upload"
              element={
                <PrivateRoute allowedRoles={["librarian", "admin"]}>
                  <UploadContent />
                </PrivateRoute>
              }
            />
            <Route
              path="/manage-books"
              element={
                <PrivateRoute allowedRoles={["librarian", "admin"]}>
                  <ManageBooks />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <PrivateRoute allowedRoles={["admin"]}>
                  <Admin />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <PrivateRoute allowedRoles={["admin"]}>
                  <UserManagement />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/users/add"
              element={
                <PrivateRoute allowedRoles={["admin"]}>
                  <AddUser />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/users/edit/:id"
              element={
                <PrivateRoute allowedRoles={["admin"]}>
                  <EditUser />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/users/view/:id"
              element={
                <PrivateRoute allowedRoles={["admin"]}>
                  <ViewUserDetails />
                </PrivateRoute>
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
