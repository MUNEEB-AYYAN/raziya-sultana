import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
// import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Fees from './pages/Fees';
import Batches from './pages/Batches';
import Notices from './pages/Notices';
import Messages from './pages/Messages';
import Attendance from './pages/Attendance';
import { useAuth } from './context/AuthContext';

export default function App(){
 const {admin}=useAuth();
 return <><Toaster position="top-right" toastOptions={{duration:3500}}/><Routes>
  {/* <Route path="/" element={<Landing/>}/> */}
  <Route path="/login" element={admin?<Navigate to="/admin" replace/>:<Login/>}/>
  <Route path="/admin" element={<ProtectedRoute/>}><Route element={<Layout/>}>
   <Route index element={<Dashboard/>}/><Route path="students" element={<Students/>}/><Route path="fees" element={<Fees/>}/><Route path="batches" element={<Batches/>}/><Route path="attendance" element={<Attendance/>}/><Route path="notices" element={<Notices/>}/><Route path="messages" element={<Messages/>}/>
  </Route></Route>
  <Route path="*" element={<Navigate to="/login" replace/>}/>
 </Routes></>;
}
