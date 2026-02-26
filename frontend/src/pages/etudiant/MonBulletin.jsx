import { useState, useEffect } from 'react';
import {
    Select, Typography, Card, Tag, Row, Col,
    message, Empty, Spin, Divider, Table
} from 'antd';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const { Title, Text } = Typography;
const { Option } = Select;

export default function MonBulletin() {
    const { user } = useAuth();
    const [bulletin, setBulletin]           = useState(null);
    const [periodes, setPeriodes]           = useState([]);
    const [loading, setLoading]             = useState(false);
    const [selectedPeriode, setSelectedPeriode] = useState(null);

    useEffect(() => {
        chargerPeriodes();
    }, []);

    useEffect(() => {
        if (selectedPeriode) chargerBulletin();
    }, [selectedPeriode]);

    const chargerPeriodes = async () => {
        try {
            const res = await api.get('/periodes');
            setPeriodes(res.data.periodes || res.data);
        } catch (e) {}
    };

    const chargerBulletin = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/mon-bulletin/${selectedPeriode}`);
            setBulletin(res.data.bulletin || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement du bulletin');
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

    const colonnesMatieres = [
        {
            title: 'Matière',
            dataIndex: 'matiere',
            key: 'matiere',
            render: (m) => <strong>{m}</strong>
        },
        {
            title: 'Coefficient',
            dataIndex: 'coefficient',
            key: 'coefficient',
            render: (c) => <Tag color="blue">×{c}</Tag>
        },
        {
            title: 'Moyenne',
            dataIndex: 'moyenne',
            key: 'moyenne',
            render: (moy) => (
                <Tag
                    color={parseFloat(moy) >= 10 ? 'success' : 'error'}
                    style={{ fontWeight: 'bold' }}
                >
                    {parseFloat(moy).toFixed(2)}/20
                </Tag>
            )
        },
        {
            title: 'Points',
            dataIndex: 'points',
            key: 'points',
            render: (pts) => parseFloat(pts).toFixed(2)
        },
    ];

    return (
        <div>
            <Title level={3} style={{ marginBottom: 24 }}>Mon Bulletin</Title>

            <Card style={{ marginBottom: 16 }}>
                <Select
                    placeholder="Choisir une période"
                    style={{ width: '100%', maxWidth: 400 }}
                    onChange={(val) => { setSelectedPeriode(val); setBulletin(null); }}
                    value={selectedPeriode}
                >
                    {periodes.map(p => (
                        <Option key={p.id} value={p.id}>{p.nom}</Option>
                    ))}
                </Select>
            </Card>

            {!selectedPeriode && (
                <Card>
                    <Empty
                        description="Sélectionnez une période pour voir votre bulletin"
                        style={{ padding: 40 }}
                    />
                </Card>
            )}

            {selectedPeriode && loading && (
                <Card>
                    <div style={{ textAlign: 'center', padding: 40 }}>
                        <Spin size="large" />
                    </div>
                </Card>
            )}

            {bulletin && !loading && (
                <>
                    {/* Infos étudiant */}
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
                                <Text strong>Période : </Text>
                                <Tag color="geekblue">{bulletin.periode}</Tag>
                            </Col>
                        </Row>
                    </Card>

                    {/* Résumé bulletin */}
                    <Row gutter={16} style={{ marginBottom: 16 }}>
                        <Col xs={12} sm={6}>
                            <Card size="small" style={{ textAlign: 'center', background: '#e6f4ff' }}>
                                <div style={{ fontSize: 28, fontWeight: 'bold', color: '#1890ff' }}>
                                    {parseFloat(bulletin.moyenne_generale).toFixed(2)}
                                </div>
                                <div style={{ fontSize: 12, color: '#888' }}>Moyenne Générale</div>
                            </Card>
                        </Col>
                        <Col xs={12} sm={6}>
                            <Card size="small" style={{ textAlign: 'center', background: '#f6ffed' }}>
                                <div style={{ fontSize: 28, fontWeight: 'bold', color: '#52c41a' }}>
                                    {bulletin.rang}
                                </div>
                                <div style={{ fontSize: 12, color: '#888' }}>Rang</div>
                            </Card>
                        </Col>
                        <Col xs={12} sm={6}>
                            <Card size="small" style={{ textAlign: 'center', background: '#fff7e6' }}>
                                <div style={{ fontSize: 28, fontWeight: 'bold', color: '#faad14' }}>
                                    {bulletin.conduite || '—'}
                                </div>
                                <div style={{ fontSize: 12, color: '#888' }}>Conduite</div>
                            </Card>
                        </Col>
                        <Col xs={12} sm={6}>
                            <Card size="small" style={{ textAlign: 'center' }}>
                                {(() => {
                                    const mention = getMention(bulletin.moyenne_generale);
                                    return (
                                        <>
                                            <div style={{ fontSize: 16, fontWeight: 'bold' }}>
                                                <Tag color={mention.color} style={{ fontSize: 13 }}>
                                                    {mention.text}
                                                </Tag>
                                            </div>
                                            <div style={{ fontSize: 12, color: '#888' }}>Mention</div>
                                        </>
                                    );
                                })()}
                            </Card>
                        </Col>
                    </Row>

                    {/* Tableau des matières */}
                    <Card title="Détail par matière">
                        <Table
                            columns={colonnesMatieres}
                            dataSource={bulletin.matieres}
                            rowKey="matiere"
                            pagination={false}
                            scroll={{ x: 'max-content' }}
                            summary={() => (
                                <Table.Summary>
                                    <Table.Summary.Row>
                                        <Table.Summary.Cell colSpan={2}>
                                            <strong>Total</strong>
                                        </Table.Summary.Cell>
                                        <Table.Summary.Cell>
                                            <Tag
                                                color={parseFloat(bulletin.moyenne_generale) >= 10 ? 'success' : 'error'}
                                                style={{ fontWeight: 'bold', fontSize: 14 }}
                                            >
                                                {parseFloat(bulletin.moyenne_generale).toFixed(2)}/20
                                            </Tag>
                                        </Table.Summary.Cell>
                                        <Table.Summary.Cell>
                                            <strong>
                                                {bulletin.matieres?.reduce((sum, m) =>
                                                    sum + parseFloat(m.points), 0
                                                ).toFixed(2)}
                                            </strong>
                                        </Table.Summary.Cell>
                                    </Table.Summary.Row>
                                </Table.Summary>
                            )}
                        />
                    </Card>

                    {/* Décision */}
                    <Card style={{ marginTop: 16, textAlign: 'center' }}>
                        <Tag
                            color={parseFloat(bulletin.moyenne_generale) >= 10 ? 'success' : 'error'}
                            style={{ fontSize: 18, padding: '8px 24px' }}
                        >
                            {parseFloat(bulletin.moyenne_generale) >= 10
                                ? '✅ Admis(e) à la période suivante'
                                : '❌ Non Admis(e)'
                            }
                        </Tag>
                    </Card>
                </>
            )}
        </div>
    );
}