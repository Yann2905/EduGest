import { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Typography, Space } from 'antd';
import {
    DashboardOutlined, BankOutlined, TeamOutlined, BookOutlined,
    CalendarOutlined, UserOutlined, FileTextOutlined, TrophyOutlined,
    LogoutOutlined, KeyOutlined, MenuFoldOutlined, MenuUnfoldOutlined,
    SolutionOutlined, ScheduleOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

// Menus selon le rôle de l'utilisateur connecté
const menuParRole = {
    super_admin: [
        { key: '/ecoles', icon: <BankOutlined />, label: 'Ecoles' },
    ],
    directeur: [
        { key: '/dashboard',   icon: <DashboardOutlined />, label: 'Dashboard' },
        { key: '/personnel',   icon: <TeamOutlined />,      label: 'Personnel' },
        { key: '/filieres',    icon: <BookOutlined />,      label: 'Filières' },
        { key: '/classes',     icon: <SolutionOutlined />,  label: 'Classes' },
    ],
    educateur: [
        { key: '/dashboard',   icon: <DashboardOutlined />, label: 'Dashboard' },
        { key: '/matieres',    icon: <BookOutlined />,      label: 'Matières' },
        { key: '/periodes',    icon: <CalendarOutlined />,  label: 'Périodes' },
        { key: '/conduites',   icon: <FileTextOutlined />,  label: 'Conduites' },
        { key: '/bulletins',   icon: <FileTextOutlined />,  label: 'Bulletins' },
    ],
    secretaire: [
        { key: '/dashboard',   icon: <DashboardOutlined />, label: 'Dashboard' },
        { key: '/filieres',    icon: <BookOutlined />,      label: 'Filières' },
        { key: '/classes',     icon: <SolutionOutlined />,  label: 'Classes' },
        { key: '/etudiants',   icon: <UserOutlined />,      label: 'Etudiants' },
        { key: '/examens',     icon: <TrophyOutlined />,    label: 'Examens' },
        { key: '/convocations',icon: <ScheduleOutlined />,  label: 'Convocations' },
        { key: '/resultats',   icon: <TrophyOutlined />,    label: 'Résultats' },
    ],
    professeur: [
        { key: '/mes-classes', icon: <BookOutlined />,      label: 'Mes Classes' },
        { key: '/notes',       icon: <FileTextOutlined />,  label: 'Notes' },
    ],
    etudiant: [
        { key: '/mes-notes',    icon: <FileTextOutlined />, label: 'Mes Notes' },
        { key: '/mon-bulletin', icon: <FileTextOutlined />, label: 'Mon Bulletin' },
        { key: '/mes-resultats',icon: <TrophyOutlined />,   label: 'Mes Résultats' },
    ],
};

export default function MainLayout() {
    const [collapsed, setCollapsed] = useState(false);
    const { user, logout }  = useAuth();
    const navigate          = useNavigate();
    const location          = useLocation();

    const handleLogout = async () => {
        try {
            await api.post('/logout');
        } catch (e) {}
        logout();
        navigate('/login');
    };

    // Menu dropdown du profil en haut à droite
    const menuProfil = {
        items: [
            {
                key: 'profil',
                icon: <KeyOutlined />,
                label: 'Changer mot de passe',
                onClick: () => navigate('/changer-mot-de-passe'),
            },
            { type: 'divider' },
            {
                key: 'logout',
                icon: <LogoutOutlined />,
                label: 'Se déconnecter',
                danger: true,
                onClick: handleLogout,
            },
        ]
    };

    const menuItems = menuParRole[user?.role] || [];

    return (
        <Layout style={{ minHeight: '100vh' }}>
            {/* Sidebar */}
            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                style={{ background: '#001529' }}
                width={220}
            >
                {/* Logo */}
                <div style={{
                    height: 64,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderBottom: '1px solid #1890ff33'
                }}>
                    {!collapsed && (
                        <Text style={{ color: '#1890ff', fontSize: 20, fontWeight: 'bold' }}>
                            EduGest
                        </Text>
                    )}
                    {collapsed && (
                        <Text style={{ color: '#1890ff', fontSize: 20, fontWeight: 'bold' }}>
                            EG
                        </Text>
                    )}
                </div>

                {/* Menu de navigation */}
                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onClick={({ key }) => navigate(key)}
                    style={{ marginTop: 8 }}
                />
            </Sider>

            <Layout>
                {/* Header */}
                <Header style={{
                    background: '#fff',
                    padding: '0 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.1)'
                }}>
                    {/* Bouton collapse sidebar */}
                    <div
                        onClick={() => setCollapsed(!collapsed)}
                        style={{ fontSize: 18, cursor: 'pointer', color: '#666' }}
                    >
                        {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                    </div>

                    {/* Profil utilisateur */}
                    <Dropdown menu={menuProfil} placement="bottomRight">
                        <Space style={{ cursor: 'pointer' }}>
                            <Avatar style={{ background: '#1890ff' }} icon={<UserOutlined />} />
                            <Text strong>{user?.prenom} {user?.nom}</Text>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                                {user?.role?.replace('_', ' ')}
                            </Text>
                        </Space>
                    </Dropdown>
                </Header>

                {/* Contenu principal - les pages s'affichent ici */}
                <Content style={{ margin: 24, minHeight: 280 }}>
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    );
}