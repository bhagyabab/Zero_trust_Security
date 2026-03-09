import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Public Pages
import LandingPage from "./Home/Landingpage";
import Login from "./Home/Login";
import Signup from "./Home/Signup";

// Admin Layout + Pages
import AdminLayout from "./Admin/AdminLayout";
import AdminDashboard from "./Admin/AdminDashboard";
import UserManagement from "./Admin/UserManagement";
import ManageFiles from "./Admin/ManageFiles";
import Reputation from "./Admin/Reputation";
import MerkleForest from "./Admin/MerkleForest";
//Faculty
import FacultyLayout from "./Faculty/FacultyLayout";
import FacultyDashboard from "./Faculty/FacultyDashboard";
import UploadFile from "./Faculty/UploadFile";
import MyFiles from "./Faculty/Myfiles";
import BrowseFiles from "./Faculty/BrowseFiles";
import FacultyProfile from "./Faculty/FacultyProfile";
//Student
import StudentLayout from "./Student/StudentLayout";
import StudentDashboard from "./Student/StudentDashboard";
import StudentFiles from "./Student/StudentFiles";
import MyDownloads from "./Student/MyDownloads";
import StudentProfile from "./Student/StudentProfile";


function App() {
  return (
    <Router>
      <Routes>

        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register/faculty" element={<Signup />} />
        <Route path="/register/student" element={<Signup />} />

        {/* Admin Routes - wrapped in AdminLayout (shared top navbar) */}
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/files" element={<ManageFiles />} />
          <Route path="/admin/reputation" element={<Reputation />} />
          <Route path="/admin/merkle" element={<MerkleForest />} />
        </Route>

        <Route element={<FacultyLayout />}>
          <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
          <Route path="/faculty/upload" element={<UploadFile />} />
          <Route path="/faculty/my-files" element={<MyFiles />} />
          <Route path="/faculty/browse" element={<BrowseFiles />} />
          <Route path="/faculty/profile" element={<FacultyProfile />} />
        </Route>

        <Route element={<StudentLayout />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/files" element={<StudentFiles />} />
          <Route path="/student/my-downloads" element={<MyDownloads />} />
          <Route path="/student/profile" element={<StudentProfile />} />
        </Route>

      </Routes>
    </Router>
  );
}

export default App;