import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, Spin } from 'antd';
import frFR from 'antd/locale/fr_FR';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';

// Auth
import Login from './pages/auth/Login';
import ChangerMotDePasse from './pages/auth/ChangerMotDePasse';

// Dashboard
import Dashboard from './pages/Dashboard';

// Super Admin
import Ecoles from './pages/ecoles/Ecoles';

// Directeur
import Personnel from './pages/personnel/Personnel';

// Secrétaire
import Filieres from './pages/filieres/Filieres';
import Classes from './pages/classes/Classes';
import Etudiants from './pages/etudiants/Etudiants';
import Examens from './pages/examens/Examens';
import Convocations from './pages/convocations/Convocations';
import Resultats from './pages/resultats/Resultats';

// Educateur
import Matieres from './pages/matieres/Matieres';
import Periodes from './pages/periodes/Periodes';
import Conduites from './pages/conduites/Conduites';
import Bulletins from './pages/bulletins/Bulletins';
import BulletinsAnnuels from './pages/bulletins/BulletinsAnnuels';

// Professeur
import MesClasses from './pages/professeur/MesClasses';
import Notes from './pages/notes/Notes';

// Etudiant
import MesNotes from './pages/etudiant/MesNotes';
import MonBulletin from './pages/etudiant/MonBulletin';
import MonBulletinAnnuel from './pages/etudiant/MonBulletinAnnuel';
import MesResultats from './pages/etudiant/MesResultats';

// Public
import RechercheResultat from './pages/resultats/RechercheResultat';

function ProtectedRoute({ children }) {
    const { token, loading } = useAuth();

    if (loading) {
        return (
            <div style={{
                height: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Spin size="large" />
            </div>
        );
    }

    return token ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
    const { user } = useAuth();

    const getHomePage = () => {
        if (!user) return '/login';
        const routes = {
            super_admin: '/ecoles',
            directeur:   '/dashboard',
            educateur:   '/dashboard',
            secretaire:  '/dashboard',
            professeur:  '/mes-classes',
            etudiant:    '/mon-bulletin',
        };
        return routes[user.role] || '/dashboard';
    };

    return (
        <Routes>
            {/* Pages publiques sans layout */}
            <Route path="/login" element={<Login />} />
            <Route path="/resultats/recherche" element={<RechercheResultat />} />

            {/* Page changement mot de passe sans layout */}
            <Route path="/changer-mot-de-passe" element={
                <ProtectedRoute>
                    <ChangerMotDePasse />
                </ProtectedRoute>
            } />

            {/* Pages avec layout sidebar */}
            <Route path="/" element={
                <ProtectedRoute>
                    <MainLayout />
                </ProtectedRoute>
            }>
                {/* Redirection automatique selon le rôle */}
                <Route index element={<Navigate to={getHomePage()} replace />} />

                {/* Dashboard - tous les rôles */}
                <Route path="dashboard" element={<Dashboard />} />

                {/* Super Admin */}
                <Route path="ecoles" element={<Ecoles />} />

                {/* Directeur */}
                <Route path="personnel" element={<Personnel />} />

                {/* Secrétaire */}
                <Route path="filieres"     element={<Filieres />} />
                <Route path="classes"      element={<Classes />} />
                <Route path="etudiants"    element={<Etudiants />} />
                <Route path="examens"      element={<Examens />} />
                <Route path="convocations" element={<Convocations />} />
                <Route path="resultats"    element={<Resultats />} />

                {/* Educateur */}
                <Route path="matieres"          element={<Matieres />} />
                <Route path="periodes"          element={<Periodes />} />
                <Route path="conduites"         element={<Conduites />} />
                <Route path="bulletins"         element={<Bulletins />} />
                <Route path="bulletins-annuels" element={<BulletinsAnnuels />} />

                {/* Professeur */}
                <Route path="mes-classes" element={<MesClasses />} />
                <Route path="notes"       element={<Notes />} />

                {/* Etudiant */}
                <Route path="mes-notes"          element={<MesNotes />} />
                <Route path="mon-bulletin"       element={<MonBulletin />} />
                <Route path="mon-bulletin-annuel" element={<MonBulletinAnnuel />} />
                <Route path="mes-resultats"      element={<MesResultats />} />
            </Route>

            {/* Toute autre URL redirige vers login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default function App() {
    return (
        <ConfigProvider locale={frFR} theme={{
            token: {
                colorPrimary: '#1890ff',
                borderRadius: 8,
            }
        }}>
            <BrowserRouter>
                <AuthProvider>
                    <AppRoutes />
                </AuthProvider>
            </BrowserRouter>
        </ConfigProvider>
    );
}