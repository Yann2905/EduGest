import { Card, Row, Col, Statistic, Typography } from 'antd';
import {
    UserOutlined, TeamOutlined, BookOutlined, TrophyOutlined
} from '@ant-design/icons';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const { Title } = Typography;

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);

    useEffect(() => {
        // Charge les statistiques si l'utilisateur est directeur
        if (user?.role === 'directeur') {
            api.get('/statistiques')
               .then(res => setStats(res.data))
               .catch(() => {});
        }
    }, [user]);

    return (
        <div>
            <Title level={3} style={{ marginBottom: 24 }}>
                Bonjour, {user?.prenom} {user?.nom} 👋
            </Title>

            {/* Stats pour le directeur */}
            {stats && (
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12} lg={6}>
                        <Card>
                            <Statistic
                                title="Total Etudiants"
                                value={stats.total_etudiants || 0}
                                prefix={<UserOutlined style={{ color: '#1890ff' }} />}
                                valueStyle={{ color: '#1890ff' }}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                        <Card>
                            <Statistic
                                title="Total Professeurs"
                                value={stats.total_professeurs || 0}
                                prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
                                valueStyle={{ color: '#52c41a' }}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                        <Card>
                            <Statistic
                                title="Total Classes"
                                value={stats.total_classes || 0}
                                prefix={<BookOutlined style={{ color: '#faad14' }} />}
                                valueStyle={{ color: '#faad14' }}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                        <Card>
                            <Statistic
                                title="Total Filières"
                                value={stats.total_filieres || 0}
                                prefix={<TrophyOutlined style={{ color: '#f5222d' }} />}
                                valueStyle={{ color: '#f5222d' }}
                            />
                        </Card>
                    </Col>
                </Row>
            )}

            {/* Message simple pour les autres rôles */}
            {!stats && (
                <Card>
                    <p>Bienvenue sur EduGest. Utilisez le menu à gauche pour naviguer.</p>
                </Card>
            )}
        </div>
    );
}