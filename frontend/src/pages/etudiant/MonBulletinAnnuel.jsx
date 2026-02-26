import { useState, useEffect } from 'react';
import {
    Typography, Card, Tag, Row, Col,
    message, Empty, Spin, Table
} from 'antd';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const { Title, Text } = Typography;

export default function MonBulletinAnnuel() {
    const { user } = useAuth();
    const [bulletin, setBulletin] = useState(null);
    const [loading, setLoading]   = useState(true);

    useEffect(() => {
        chargerBulletinAnnuel();
    }, []);

    const chargerBulletinAnnuel = async () => {
        setLoading(true);
        try {
            const res = await api.get('/mon-bulletin-annuel');
            setBulletin(res.data.bulletin_annuel || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement du bulletin annuel');
        } finally {
            setLoading(false);
        }
    };

    const getMention = (moyenne) => {
        const m = parseFloat(moyenne);
        if (m >= 18) return { text: 'Excellent',  color: 'green' };
        if (m >= 16) return { text: 'Très Bien',  color: 'blue' };
        if (m >= 14) return { text: 'Bien',        color: 'cyan' };
        if (m >= 12) return { text: 'Assez Bien', color: 'geekblue' };
        if (m >= 10) return { text: 'Passable',   color: 'orange' };
        return             { text: 'Insuffisant', color: 'red' };
    };

    if (loading) return (
        <div style={{ textAlign: 'center', padding: 80 }}>
            <Spin size="large" />
        </div>
    );

    if (!bulletin) return (
        <Card>
            <Empty
                description="Bulletin annuel non disponible pour le moment"
                style={{ padding: 40 }}
            />
        </Card>
    );

    const mention = getMention(bulletin.moyenne_annuelle);

    return (
        <div>
            <Title level={3} style={{ marginBottom: 24 }}>Mon Bulletin Annuel</Title>

            <Card style={{ marginBottom: 16 }}>
                <Row gutter={[16, 8]}>
                    <Col xs={24} sm={12}>
                        <Text strong>Nom : </Text>
                        <Text>{user?.prenom} {user?.nom}</Text>
                    </Col>
                    <Col xs={24} sm={12}>
                        <Text strong>Classe : </Text>
                        <Tag color="blue">{bulletin.classe}</Tag>
                    </Col>
                    <Col xs={24} sm={12}>
                        <Text strong>Filière : </Text>
                        <Tag color="purple">{bulletin.filiere}</Tag>
                    </Col>
                    <Col xs={24} sm={12}>
                        <Text strong>Année scolaire : </Text>
                        <Tag color="geekblue">{bulletin.annee_scolaire}</Tag>
                    </Col>
                </Row>
            </Card>

            <Row gutter={16} style={{ marginBottom: 16 }}>
                <Col xs={12} sm={6}>
                    <Card size="small" style={{ textAlign: 'center', background: '#e6f4ff' }}>
                        <div style={{ fontSize: 28, fontWeight: 'bold', color: '#1890ff' }}>
                            {parseFloat(bulletin.moyenne_annuelle).toFixed(2)}
                        </div>
                        <div style={{ fontSize: 12, color: '#888' }}>Moyenne Annuelle</div>
                    </Card>
                </Col>
                <Col xs={12} sm={6}>
                    <Card size="small" style={{ textAlign: 'center', background: '#f6ffed' }}>
                        <div style={{ fontSize: 28, fontWeight: 'bold', color: '#52c41a' }}>
                            {bulletin.rang}
                        </div>
                        <div style={{ fontSize: 12, color: '#888' }}>Rang Annuel</div>
                    </Card>
                </Col>
                <Col xs={12} sm={6}>
                    <Card size="small" style={{ textAlign: 'center' }}>
                        <Tag color={mention.color} style={{ fontSize: 13, margin: '8px 0' }}>
                            {mention.text}
                        </Tag>
                        <div style={{ fontSize: 12, color: '#888' }}>Mention</div>
                    </Card>
                </Col>
                <Col xs={12} sm={6}>
                    <Card size="small" style={{ textAlign: 'center' }}>
                        <Tag
                            color={parseFloat(bulletin.moyenne_annuelle) >= 10 ? 'success' : 'error'}
                            style={{ fontSize: 13, margin: '8px 0' }}
                        >
                            {parseFloat(bulletin.moyenne_annuelle) >= 10 ? 'Admis(e)' : 'Redoublant(e)'}
                        </Tag>
                        <div style={{ fontSize: 12, color: '#888' }}>Décision</div>
                    </Card>
                </Col>
            </Row>

            <Card title="Moyennes par période">
                <Row gutter={16}>
                    {[1, 2, 3].map(num => (
                        <Col xs={24} sm={8} key={num}>
                            <Card size="small" style={{ textAlign: 'center', marginBottom: 8 }}>
                                <div style={{ fontSize: 20, fontWeight: 'bold' }}>
                                    {bulletin[`moyenne_periode_${num}`]
                                        ? parseFloat(bulletin[`moyenne_periode_${num}`]).toFixed(2)
                                        : '—'
                                    }
                                </div>
                                <div style={{ fontSize: 12, color: '#888' }}>Période {num}</div>
                            </Card>
                        </Col>
                    ))}
                </Row>
            </Card>
        </div>
    );
}