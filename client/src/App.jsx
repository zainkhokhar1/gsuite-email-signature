import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Templates from './pages/Templates';
import BulkDeploy from './pages/BulkDeploy';
import Audit from './pages/Audit';
import Gallery from './pages/Gallery';

export default function App() {
    return (
        <BrowserRouter>
            <Layout>
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/users" element={<Users />} />
                    <Route path="/templates" element={<Templates />} />
                    <Route path="/bulk-deploy" element={<BulkDeploy />} />
                    <Route path="/audit" element={<Audit />} />
                    <Route path="/gallery" element={<Gallery />} />
                </Routes>
            </Layout>
        </BrowserRouter>
    );
}
