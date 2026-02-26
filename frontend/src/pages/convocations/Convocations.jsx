import { useState, useEffect } from 'react';
import {
    Button, Select, Typography, Card, Tag,
    message, Row, Col, Space, Empty, Spin, Alert
} from 'antd';
import {
    SendOutlined, HomeOutlined, EyeOutlined
} from '@ant-design/icons';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';

const { Title, Text } = Typography;
const { Option } = Select;

export default function Convocations() {
    const [examens, setExamens]             = useState([]);
    const [salles, setSalles]               = useState([]);
    const [convocations, setConvocations]   = useState([]);
    const [loading, setLoading]             = useState(false);
    const [assigning, setAssigning]         = useState(false);
    const [sending, setSending]             = useState(false);
    const [selectedExamen, setSelectedExamen] = useState(null);

    useEffect(() => {
        chargerDonnees();
    }, []);

    useEffect(() => {
        if (selectedExamen) {
            chargerConvocations();
        }
    }, [selectedExamen]);

    const chargerDonnees = async () => {
        try {
            const [examensRes, sallesRes] = await Promise.all([
                api.get('/examens'),
                api.get('/salles'),
            ]);
            setExamens(examensRes.data.examens || examensRes.data);
            setSalles(sallesRes.data.salles || sallesRes.data);
        } catch (e) {
            message.error('Erreur lors du chargement des données');
        }
    };

    const chargerConvocations = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/convocations`, {
                params: { examen_id: selectedExamen }
            });
            setConvocations(res.data.convocations || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement des convocations');
        } finally {
            setLoading(false);
        }
    };

    const attribuerSalles = async () => {
        setAssigning(true);
        try {
            await api.post(`/examens/${selectedExamen}/attribuer-salles`);
            message.success('Salles attribuées automatiquement avec succès');
            chargerConvocations();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de l\'attribution des salles');
        } finally {
            setAssigning(false);
        }
    };

    const envoyerConvocations = async () => {
        setSending(true);
        try {
            await api.post(`/examens/${selectedExamen}/envoyer-convocations`);
            message.success('Emails de convocation envoyés avec succès');
            chargerConvocations();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de l\'envoi');
        } finally {
            setSending(false);
        }
    };

    const colonnes = [
        {
            title: 'Etudiant',
            key: 'etudiant',
            render: (_, r) => (
                <div>
                    <div><strong>{r.etudiant?.prenom} {r.etudiant?.nom}</strong></div>
                    <div style={{ fontSize: 12, color: '#888' }}>{r.etudiant?.matricule}</div>
                </div>
            )
        },
        {
            title: 'Numéro de Table',
            dataIndex: 'numero_table',
            key: 'numero_table',
            render: (num) => (
                <Tag color="blue" style={{ fontSize: 14, fontWeight: 'bold' }}>
                    N° {num}
                </Tag>
            )
        },
        {
            title: 'Salle',
            key: 'salle',
            render: (_, r) => (
                <Space>
                    <HomeOutlined style={{ color: '#1890ff' }} />
                    <Text>{r.salle?.nom || 'Non attribuée'}</Text>
                </Space>
            )
        },
        {
            title: 'Filière',
            key: 'filiere',
            render: (_, r) => (
                <Tag color="purple">
                    {r.etudiant?.classe?.filiere?.nom || 'Non définie'}
                </Tag>
            )
        },
        {
            title: 'Email envoyé',
            dataIndex: 'email_envoye',
            key: 'email_envoye',
            render: (envoye) => (
                <Tag color={envoye ? 'success' : 'default'}>
                    {envoye ? 'Oui' : 'Non'}
                </Tag>
            )
        },
    ];

    const examenSelectionne = examens.find(e => e.id === selectedExamen);

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
                <Col>
                    <Title level={3} style={{ margin: 0 }}>Convocations aux Examens</Title>
                </Col>
            </Row>

            {/* Sélection examen */}
            <Card style={{ marginBottom: 16 }}>
                <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={12}>
                        <Select
                            placeholder="Choisir un examen"
                            style={{ width: '100%' }}
                            onChange={(val) => {
                                setSelectedExamen(val);
                                setConvocations([]);
                            }}
                            value={selectedExamen}
                        >
                            {examens.map(e => (
                                <Option key={e.id} value={e.id}>
                                    {e.nom} — {e.annee_scolaire}
                                </Option>
                            ))}
                        </Select>
                    </Col>
                    {selectedExamen && (
                        <Col xs={24} sm={12}>
                            <Space wrap>
                                <Button
                                    icon={<HomeOutlined />}
                                    onClick={attribuerSalles}
                                    loading={assigning}
                                    type="default"
                                >
                                    Attribuer Salles
                                </Button>
                                <Button
                                    icon={<SendOutlined />}
                                    onClick={envoyerConvocations}
                                    loading={sending}
                                    type="primary"
                                    disabled={convocations.length === 0}
                                >
                                    Envoyer Convocations
                                </Button>
                            </Space>
                        </Col>
                    )}
                </Row>
            </Card>

            {/* Infos examen sélectionné */}
            {examenSelectionne && (
                <Alert
                    style={{ marginBottom: 16 }}
                    type="info"
                    showIcon
                    message={
                        <Row gutter={32}>
                            <Col>
                                <Text strong>Examen : </Text>
                                <Text>{examenSelectionne.nom}</Text>
                            </Col>
                            <Col>
                                <Text strong>Date : </Text>
                                <Text>{examenSelectionne.date_debut}</Text>
                            </Col>
                            <Col>
                                <Text strong>Salles disponibles : </Text>
                                <Text>{salles.length}</Text>
                            </Col>
                            <Col>
                                <Text strong>Convocations : </Text>
                                <Text>{convocations.length}</Text>
                            </Col>
                        </Row>
                    }
                />
            )}

            {/* Message si examen non sélectionné */}
            {!selectedExamen && (
                <Card>
                    <Empty
                        description="Sélectionnez un examen pour gérer les convocations"
                        style={{ padding: 40 }}
                    />
                </Card>
            )}

            {/* Tableau des convocations */}
            {selectedExamen && (
                <Card>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: 40 }}>
                            <Spin size="large" />
                        </div>
                    ) : convocations.length === 0 ? (
                        <Empty
                            description={
                                <span>
                                    Aucune convocation trouvée. Cliquez sur
                                    <strong> Attribuer Salles </strong>
                                    pour générer les convocations.
                                </span>
                            }
                            style={{ padding: 40 }}
                        />
                    ) : (
                        <>
                            <Row gutter={16} style={{ marginBottom: 16 }}>
                                <Col xs={12} sm={8}>
                                    <Card size="small" style={{ textAlign: 'center', background: '#e6f4ff' }}>
                                        <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
                                            {convocations.length}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#888' }}>Total Candidats</div>
                                    </Card>
                                </Col>
                                <Col xs={12} sm={8}>
                                    <Card size="small" style={{ textAlign: 'center', background: '#f6ffed' }}>
                                        <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                                            {convocations.filter(c => c.email_envoye).length}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#888' }}>Emails Envoyés</div>
                                    </Card>
                                </Col>
                                <Col xs={12} sm={8}>
                                    <Card size="small" style={{ textAlign: 'center', background: '#fff7e6' }}>
                                        <div style={{ fontSize: 24, fontWeight: 'bold', color: '#faad14' }}>
                                            {salles.length}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#888' }}>Salles Utilisées</div>
                                    </Card>
                                </Col>
                            </Row>

                            <TableResponsive
                                columns={colonnes}
                                dataSource={convocations}
                                rowKey="id"
                                loading={loading}
                            />
                        </>
                    )}
                </Card>
            )}
        </div>
    );
}