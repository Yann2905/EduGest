import { useState, useEffect } from 'react';
import {
    Button, Select, Typography, Card, Tag,
    message, Row, Col, Space, Empty, Spin,
    InputNumber, Form, Modal
} from 'antd';
import { TrophyOutlined, CheckCircleOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';

const { Title, Text } = Typography;
const { Option } = Select;

export default function Resultats() {
    const [examens, setExamens]               = useState([]);
    const [resultats, setResultats]           = useState([]);
    const [loading, setLoading]               = useState(false);
    const [publishing, setPublishing]         = useState(false);
    const [modalSeuilVisible, setModalSeuilVisible] = useState(false);
    const [selectedExamen, setSelectedExamen] = useState(null);
    const [submitting, setSubmitting]         = useState(false);
    const [form] = Form.useForm();

    useEffect(() => {
        chargerExamens();
    }, []);

    useEffect(() => {
        if (selectedExamen) {
            chargerResultats();
        }
    }, [selectedExamen]);

    const chargerExamens = async () => {
        try {
            const res = await api.get('/examens');
            setExamens(res.data.examens || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement des examens');
        }
    };

    const chargerResultats = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/resultats-examens`, {
                params: { examen_id: selectedExamen }
            });
            setResultats(res.data.resultats || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement des résultats');
        } finally {
            setLoading(false);
        }
    };

    const ouvrirModalSeuil = () => {
        form.resetFields();
        setModalSeuilVisible(true);
    };

    const publierResultats = async (values) => {
        setSubmitting(true);
        try {
            await api.post(`/examens/${selectedExamen}/publier-resultats`, {
                seuil_admission: values.seuil_admission,
            });
            message.success('Résultats publiés avec succès. Les étudiants ont été notifiés.');
            setModalSeuilVisible(false);
            chargerResultats();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de la publication');
        } finally {
            setSubmitting(false);
        }
    };

    const colonnes = [
        {
            title: 'Numéro Table',
            dataIndex: 'numero_table',
            key: 'numero_table',
            width: 120,
            render: (num) => (
                <Tag color="blue" style={{ fontWeight: 'bold' }}>
                    N° {num}
                </Tag>
            )
        },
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
            title: 'Filière',
            key: 'filiere',
            render: (_, r) => (
                <Tag color="purple">
                    {r.etudiant?.classe?.filiere?.nom || 'Non définie'}
                </Tag>
            )
        },
        {
            title: 'Moyenne',
            dataIndex: 'moyenne',
            key: 'moyenne',
            render: (moy) => moy ? (
                <Tag
                    color={parseFloat(moy) >= 10 ? 'success' : 'error'}
                    style={{ fontSize: 14, fontWeight: 'bold' }}
                >
                    {parseFloat(moy).toFixed(2)}/20
                </Tag>
            ) : <Text type="secondary">Non calculée</Text>
        },
        {
            title: 'Mention',
            dataIndex: 'mention',
            key: 'mention',
            render: (mention) => mention
                ? <Tag color="geekblue">{mention}</Tag>
                : <Text type="secondary">—</Text>
        },
        {
            title: 'Décision',
            dataIndex: 'decision',
            key: 'decision',
            render: (decision) => {
                if (!decision) return <Text type="secondary">Non publiée</Text>;
                return (
                    <Tag color={decision === 'admis' ? 'success' : 'error'}>
                        {decision === 'admis' ? 'Admis(e)' : 'Recalé(e)'}
                    </Tag>
                );
            }
        },
        {
            title: 'Statut',
            dataIndex: 'publie',
            key: 'publie',
            render: (publie) => (
                <Tag color={publie ? 'success' : 'default'}>
                    {publie ? 'Publié' : 'Non publié'}
                </Tag>
            )
        },
    ];

    const examenSelectionne = examens.find(e => e.id === selectedExamen);
    const totalAdmis = resultats.filter(r => r.decision === 'admis').length;
    const totalRecales = resultats.filter(r => r.decision === 'recale').length;
    const tauxReussite = resultats.length > 0
        ? ((totalAdmis / resultats.length) * 100).toFixed(1)
        : 0;

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
                <Col>
                    <Title level={3} style={{ margin: 0 }}>Résultats des Examens</Title>
                </Col>
                <Col>
                    <Button
                        type="primary"
                        icon={<CheckCircleOutlined />}
                        onClick={ouvrirModalSeuil}
                        disabled={!selectedExamen}
                        size="large"
                    >
                        Publier les Résultats
                    </Button>
                </Col>
            </Row>

            {/* Sélection examen */}
            <Card style={{ marginBottom: 16 }}>
                <Select
                    placeholder="Choisir un examen"
                    style={{ width: '100%', maxWidth: 400 }}
                    onChange={(val) => {
                        setSelectedExamen(val);
                        setResultats([]);
                    }}
                    value={selectedExamen}
                >
                    {examens.map(e => (
                        <Option key={e.id} value={e.id}>
                            {e.nom} — {e.annee_scolaire}
                        </Option>
                    ))}
                </Select>
            </Card>

            {/* Message si examen non sélectionné */}
            {!selectedExamen && (
                <Card>
                    <Empty
                        description="Sélectionnez un examen pour voir les résultats"
                        style={{ padding: 40 }}
                    />
                </Card>
            )}

            {/* Résultats */}
            {selectedExamen && (
                <Card>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: 40 }}>
                            <Spin size="large" />
                        </div>
                    ) : resultats.length === 0 ? (
                        <Empty
                            description={
                                <span>
                                    Aucun résultat trouvé. Publiez les résultats
                                    en cliquant sur <strong>Publier les Résultats</strong>.
                                </span>
                            }
                            style={{ padding: 40 }}
                        />
                    ) : (
                        <>
                            {/* Statistiques */}
                            <Row gutter={16} style={{ marginBottom: 16 }}>
                                <Col xs={12} sm={6}>
                                    <Card size="small" style={{ textAlign: 'center', background: '#f6ffed' }}>
                                        <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                                            {totalAdmis}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#888' }}>Admis</div>
                                    </Card>
                                </Col>
                                <Col xs={12} sm={6}>
                                    <Card size="small" style={{ textAlign: 'center', background: '#fff2f0' }}>
                                        <div style={{ fontSize: 24, fontWeight: 'bold', color: '#ff4d4f' }}>
                                            {totalRecales}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#888' }}>Recalés</div>
                                    </Card>
                                </Col>
                                <Col xs={12} sm={6}>
                                    <Card size="small" style={{ textAlign: 'center', background: '#e6f4ff' }}>
                                        <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
                                            {resultats.length}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#888' }}>Total</div>
                                    </Card>
                                </Col>
                                <Col xs={12} sm={6}>
                                    <Card size="small" style={{ textAlign: 'center', background: '#fff7e6' }}>
                                        <div style={{ fontSize: 24, fontWeight: 'bold', color: '#faad14' }}>
                                            {tauxReussite}%
                                        </div>
                                        <div style={{ fontSize: 12, color: '#888' }}>Taux Réussite</div>
                                    </Card>
                                </Col>
                            </Row>

                            <TableResponsive
                                columns={colonnes}
                                dataSource={resultats}
                                rowKey="id"
                                loading={loading}
                            />
                        </>
                    )}
                </Card>
            )}

            {/* Modal seuil d'admission */}
            <Modal
                title="Publier les résultats"
                open={modalSeuilVisible}
                onCancel={() => setModalSeuilVisible(false)}
                footer={null}
                width={400}
                style={{ top: 20 }}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={publierResultats}
                    style={{ marginTop: 16 }}
                    initialValues={{ seuil_admission: 10 }}
                >
                    <Form.Item
                        name="seuil_admission"
                        label="Seuil d'admission /20"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                        extra="Les étudiants ayant une moyenne supérieure ou égale à ce seuil seront admis."
                    >
                        <InputNumber
                            min={0}
                            max={20}
                            step={0.5}
                            style={{ width: '100%' }}
                        />
                    </Form.Item>

                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Space>
                            <Button onClick={() => setModalSeuilVisible(false)}>
                                Annuler
                            </Button>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={submitting}
                                icon={<CheckCircleOutlined />}
                            >
                                Publier
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}