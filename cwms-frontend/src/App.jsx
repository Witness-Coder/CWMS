
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Home from './Home';
import Login from './Login';

import ManagerLayout from './layouts/ManagerLayout';
import ManagerDashboard from './pages/ManagerDashboard';
import CarRecords from './pages/CarRecords';
import ManagerService from './pages/ManagerService';
import ManagerReceptionist from './pages/ManagerReceptionist';
import ManagerSettings from './pages/ManagerSettings';
import ManagerReports from './pages/ManagerReports';
import DeveloperContacts from "./pages/DeveloperContacts";
import ReceptionSettings from "./pages/ReceptionSettings";
import ReceptionLayout from "./layouts/ReceptionLayout";
import ReceptionDashboard from "./pages/ReceptionDashboard"
import ReceptionCars from "./pages/ReceptionCars"

function App() {

    return (

        <BrowserRouter>

            <Routes>

                {/* PUBLIC PAGES */}
                <Route path="/" element={<Home />} />

                <Route path="/login" element={<Login />} />


                {/* RECEPTION PAGES */}
               <Route path="/reception" element={<ReceptionLayout />}>

                    <Route
                        path="dashboard"
                        element={<ReceptionDashboard />}
                    />
                    <Route 
                        path="cars" 
                        element={<ReceptionCars />} />

                    <Route 
                        path="settings" 
                        element={<ReceptionSettings />} />
                    
                </Route>


                {/* MANAGER PAGES */}
                <Route path="/manager" element={<ManagerLayout />}>

                    <Route
                        path="dashboard"
                        element={<ManagerDashboard />}
                    />

                    <Route
                        path="cars"
                        element={<CarRecords />}
                    />
                    <Route 
                        path="services" 
                        element={<ManagerService />} 
                    />


                    <Route
                        path="receptionists"
                        element={<ManagerReceptionist />}
                    />
                    <Route
                        path="settings"
                        element={<ManagerSettings />}
                    />
                    <Route path="reports" 
                        element={<ManagerReports />} 
                    />
                    <Route
                        path="system-support"
                        element={<DeveloperContacts />}
                    />
                </Route>

            </Routes>

        </BrowserRouter>

    );
}

export default App;
