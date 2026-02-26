import { useState, useEffect } from 'react';
import {
    Button, Modal, Form, Input, Select, Space, Typography,
    Card, Tag, message, Popconfirm, Row, Col
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';

const { Title, Text } = Typography;
const { Option } = Select;

export default function Classes() {
    const [classes, setClasses]             = useState([]);
    const [filieres, setFilieres]           = useState([]);
    const [loading, setLoading]             = useState(false);
    const [modalVisible, setModalVisible]   = useState(false);
    const [detailVisible, setDetailVisible] = useState(false);
    const [classeDetail, setClasseDetail]   = useState(null);
    const [submitting, setSubmitting]       = useState(false);
    const [editingId, setEditingId]         = useState(null);
    const [form] = Form.useForm();

    useEffect(() => {
        chargerClasses();
        chargerFilieres();
    }, []);

    const chargerClasses = async () => {
        setLoading(true);
        try {
            const res = await api.get('/classes');
            setClasses(res.data.classes || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement des classes');
        } finally {
            setLoading(false);
        }
    };

    const chargerFilieres = async () => {
        try {
            const res = await api.get('/filieres');
            setFilieres(res.data.filieres || res.data);
        } catch (e) {}
    };

    const ouvrirCreation = () => {
        setEditingId(null);
        form.resetFields();
        setModalVisible(true);
    };

    const ouvrirEdition = (classe) => {
        setEditingId(classe.id);
        form.setFieldsValue({
            nom:            classe.nom,
            filiere_id:     classe.filiere_id,
            niveau:         classe.niveau,
            annee_scolaire: classe.annee_scolaire,
        });
        setModalVisible(true);
    };

    const voirDetail = async (classe) => {
        try {
            const res = await api.get(`/classes/${classe.id}`);
            setClasseDetail(res.data.classe || res.data);
            setDetailVisible(true);
        } catch (e) {
            message.error('Erreur lors du chargement des détails');
        }
    };

    const fermerModal = () => {
        setModalVisible(false);
        setEditingId(null);
        form.resetFields();
    };

    const soumettre = async (values) => {
        setSubmitting(true);
        try {
            if (editingId) {
                await api.put(`/classes/${editingId}`, values);
                message.success('Classe modifiée avec succès');
            } else {
                await api.post('/classes', values);
                message.success('Classe créée avec succès');
            }
            fermerModal();
            chargerClasses();
        } catch (e) {
            const errors = e.response?.data?.errors;
            if (errors) {
                Object.values(errors).forEach(err => message.error(err[0]));
            } else {
                message.error(e.response?.data?.message || 'Une erreur est survenue');
            }
        } finally {
            setSubmitting(false);
        }
    };

    const supprimerClasse = async (id) => {
        try {
            await api.delete(`/classes/${id}`);
            message.success('Classe supprimée avec succès');
            chargerClasses();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const colonnes = [
        {
            title: 'Nom',
            dataIndex: 'nom',
            key: 'nom',
            render: (text) => <strong>{text}</strong>
        },
        {
            title: 'Filière',
            key: 'filiere',
            render: (_, record) => (
                <Tag color="blue">{record.filiere?.nom || 'Non définie'}</Tag>
            )
        },
        {
            title: 'Niveau',
            dataIndex: 'niveau',
            key: 'niveau',
            render: (niveau) => (
                <Tag color="purple">Niveau {niveau}</Tag>
            )
        },
        {
            title: 'Année scolaire',
            dataIndex: 'annee_scolaire',
            key: 'annee_scolaire',
        },
        {
            title: 'Etudiants',
            key: 'etudiants',
            render: (_, record) => (
                <Tag color="green">
                    {record.etudiants_count || record.etudiants?.length || 0} étudiant(s)
                </Tag>
            )
        },
        {
            title: 'Actions',
            key: 'actions',
            fixed: 'right',
            width: 120,
            render: (_, record) => (
                <Space>
                    <Button
                        icon={<EyeOutlined />}
                        size="small"
                        onClick={() => voirDetail(record)}
                    />
                    <Button
                        icon={<EditOutlined />}
                        size="small"
                        type="primary"
                        ghost
                        onClick={() => ouvrirEdition(record)}
                    />
                    <Popconfirm
                        title="Supprimer cette classe ?"
                        description="Action irréversible si aucun étudiant n'est inscrit."
                        onConfirm={() => supprimerClasse(record.id)}
                        okText="Oui"
                        cancelText="Non"
                        okButtonProps={{ danger: true }}
                    >
                        <Button icon={<DeleteOutlined />} size="small" danger />
                    </Popconfirm>
                </Space>
            )
        }
    ];

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
                <Col>
                    <Title level={3} style={{ margin: 0 }}>Gestion des Classes</Title>
                </Col>
                <Col>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={ouvrirCreation}
                        size="large"
                    >
                        Nouvelle Classe
                    </Button>
                </Col>
            </Row>

            <Card>
                <TableResponsive
                    columns={colonnes}
                    dataSource={classes}
                    rowKey="id"
                    loading={loading}
                />
            </Card>

            {/* Modal Création / Modification */}
            <Modal
                title={editingId ? 'Modifier la classe' : 'Créer une nouvelle classe'}
                open={modalVisible}
                onCancel={fermerModal}
                footer={null}
                width={500}
                style={{ top: 20 }}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={soumettre}
                    style={{ marginTop: 16 }}
                >
                    <Form.Item
                        name="nom"
                        label="Nom de la classe"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Input placeholder="Ex: INFO 1, BTS2 COMPTA" />
                    </Form.Item>

                    <Form.Item
                        name="filiere_id"
                        label="Filière"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Select placeholder="Choisir une filière">
                            {filieres.map(f => (
                                <Option key={f.id} value={f.id}>{f.nom}</Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="niveau"
                                label="Niveau"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <Select placeholder="Niveau">
                                    <Option value={1}>Niveau 1</Option>
                                    <Option value={2}>Niveau 2</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="annee_scolaire"
                                label="Année scolaire"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <Input placeholder="Ex: 2024-2025" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Space>
                            <Button onClick={fermerModal}>Annuler</Button>
                            <Button type="primary" htmlType="submit" loading={submitting}>
                                {editingId ? 'Modifier' : 'Créer'}
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Modal Détail classe */}
            <Modal
                title="Détails de la classe"
                open={detailVisible}
                onCancel={() => setDetailVisible(false)}
                footer={<Button onClick={() => setDetailVisible(false)}>Fermer</Button>}
                width={500}
                style={{ top: 20 }}
            >
                {classeDetail && (
                    <div style={{ lineHeight: 2.5 }}>
                        <Row>
                            <Col span={10}><Text strong>Nom :</Text></Col>
                            <Col span={14}>{classeDetail.nom}</Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Filière :</Text></Col>
                            <Col span={14}>
                                <Tag color="blue">{classeDetail.filiere?.nom}</Tag>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Niveau :</Text></Col>
                            <Col span={14}>Niveau {classeDetail.niveau}</Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Année scolaire :</Text></Col>
                            <Col span={14}>{classeDetail.annee_scolaire}</Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Etudiants :</Text></Col>
                            <Col span={14}>
                                {classeDetail.etudiants?.length > 0 ? (
                                    <Space direction="vertical" size={2} style={{ width: '100%' }}>
                                        {classeDetail.etudiants.map(e => (
                                            <Tag key={e.id} color="green">
                                                {e.prenom} {e.nom}
                                            </Tag>
                                        ))}
                                    </Space>
                                ) : (
                                    <Text type="secondary">Aucun étudiant</Text>
                                )}
                            </Col>
                        </Row>
                        <Row style={{ marginTop: 8 }}>
                            <Col span={10}><Text strong>Matières :</Text></Col>
                            <Col span={14}>
                                {classeDetail.filiere?.matieres?.length > 0 ? (
                                    <Space wrap>
                                        {classeDetail.filiere.matieres.map(m => (
                                            <Tag key={m.id} color="orange">{m.nom}</Tag>
                                        ))}
                                    </Space>
                                ) : (
                                    <Text type="secondary">Aucune matière</Text>
                                )}
                            </Col>
                        </Row>
                    </div>
                )}
            </Modal>
        </div>
    );
}