import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BoardPage from './pages/BoardPage';
import RepositoryPage from './pages/RepositoryPage';
import TeamsPage from './pages/TeamsPage';
import CreateTeamPage from './pages/CreateTeamPage';
import JoinTeamPage from './pages/JoinTeamPage';
import { useAuthStore } from './stores/authStore';

function App() {
    const { user, initAuth, initialized } = useAuthStore();

    // Initialize Firebase auth listener
    useEffect(() => {
        initAuth();
    }, [initAuth]);

    // Show loading while auth is initializing
    if (!initialized) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <Router>
            <Toaster position="top-center" />
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                    path="/board"
                    element={user?.emailVerified ? <BoardPage /> : <Navigate to="/login" replace />}
                />
                <Route
                    path="/repository"
                    element={user?.emailVerified ? <RepositoryPage /> : <Navigate to="/login" replace />}
                />
                <Route
                    path="/teams"
                    element={user?.emailVerified ? <TeamsPage /> : <Navigate to="/login" replace />}
                />
                <Route
                    path="/create-team"
                    element={user?.emailVerified ? <CreateTeamPage /> : <Navigate to="/login" replace />}
                />
                <Route
                    path="/join-team"
                    element={user?.emailVerified ? <JoinTeamPage /> : <Navigate to="/login" replace />}
                />
                <Route
                    path="/"
                    element={<Navigate to={user?.emailVerified ? "/board" : "/login"} replace />}
                />
            </Routes>
        </Router>
    );
}

export default App;
