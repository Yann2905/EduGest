import { useState, useEffect } from 'react';
import {
    Typography, Card, Tag, message,
    Row, Col, Empty, Spin, List, Avatar
} from 'antd';
import { BookOutlined, UserOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

export default function MesClasses() {
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        chargerMesClasses();
    }, []);

    const chargerMesClasses = async () => {
        setLoading(true);
        try {
            const res = await api.get('/mes-classes');
            setClasses(res.data.classes || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement de vos classes');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div style={{ textAlign: 'center', padding: 80 }}>
            <Spin size="large" />
        </div>
    );

    return (
        <div>
            <Title level={3} style={{ marginBottom: 24 }}>Mes Classes</Title>

            {classes.length === 0 ? (
                <Card>
                    <Empty
                        description="Aucune classe assignée pour le moment"
                        style={{ padding: 40 }}
                    />
                </Card>
            ) : (
                <Row gutter={[16, 16]}>
                    {classes.map((item, index) => {
                        const classe   = item.classe || item;
                        const matieres = item.matieres || [];

                        return (
                            <Col xs={24} sm={12} lg={8} key={index}>
                                <Card
                                    hoverable
                                    style={{ borderRadius: 12 }}
                                    onClick={() => navigate('/notes')}
                                >
                                    {/* Header carte */}
                                    <div style={{
                                        background: 'linear-gradient(135deg, #1890ff, #096dd9)',
                                        margin: '-24px -24px 16px -24px',
                                        padding: '20px 24px',
                                        borderRadius: '12px 12px 0 0',
                                    }}>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 12
                                        }}>
                                            <Avatar
                                                size={48}
                                                style={{ background: 'rgba(255,255,255,0.2)' }}
                                                icon={<BookOutlined />}
                                            />
                                            <div>
                                                <div style={{
                                                    color: '#fff',
                                                    fontSize: 18,
                                                    fontWeight: 'bold'
                                                }}>
                                                    {classe.nom}
                                                </div>
                                                <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>
                                                    {classe.filiere?.nom}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Matières enseignées */}
                                    <div style={{ marginBottom: 12 }}>
                                        <Text strong style={{ fontSize: 13 }}>
                                            Matières enseignées :
                                        </Text>
                                        <div style={{ marginTop: 8 }}>
                                            {matieres.length > 0
                                                ? matieres.map(m => (
                                                    <Tag key={m.id} color="blue" style={{ marginBottom: 4 }}>
                                                        {m.nom}
                                                    </Tag>
                                                ))
                                                : <Text type="secondary">Aucune matière</Text>
                                            }
                                        </div>
                                    </div>

                                    {/* Infos */}
                                    <Row gutter={16}>
                                        <Col span={12}>
                                            <Card
                                                size="small"
                                                style={{ textAlign: 'center', background: '#f0f5ff' }}
                                            >
                                                <div style={{
                                                    fontSize: 20,
                                                    fontWeight: 'bold',
                                                    color: '#1890ff'
                                                }}>
                                                    {classe.etudiants?.length ||
                                                     classe.etudiants_count || 0}
                                                </div>
                                                <div style={{ fontSize: 11, color: '#888' }}>
                                                    Etudiants
                                                </div>
                                            </Card>
                                        </Col>
                                        <Col span={12}>
                                            <Card
                                                size="small"
                                                style={{ textAlign: 'center', background: '#f6ffed' }}
                                            >
                                                <div style={{
                                                    fontSize: 20,
                                                    fontWeight: 'bold',
                                                    color: '#52c41a'
                                                }}>
                                                    {matieres.length}
                                                </div>
                                                <div style={{ fontSize: 11, color: '#888' }}>
                                                    Matières
                                                </div>
                                            </Card>
                                        </Col>
                                    </Row>

                                    <div style={{
                                        marginTop: 12,
                                        textAlign: 'center',
                                        color: '#1890ff',
                                        fontSize: 13
                                    }}>
                                        Cliquer pour saisir les notes →
                                    </div>
                                </Card>
                            </Col>
                        );
                    })}
                </Row>
            )}
        </div>
    );
}
