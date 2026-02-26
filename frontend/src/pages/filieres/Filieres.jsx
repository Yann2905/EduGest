import { useState, useEffect } from 'react';
import {
    Button, Modal, Form, Input, Space, Typography,
    Card, Tag, message, Popconfirm, Row, Col
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';

const { Title, Text } = Typography;

export default function Filieres() {
    const [filieres, setFilieres]           = useState([]);
    const [loading, setLoading]             = useState(false);
    const [modalVisible, setModalVisible]   = useState(false);
    const [detailVisible, setDetailVisible] = useState(false);
    const [filiereDetail, setFiliereDetail] = useState(null);
    const [submitting, setSubmitting]       = useState(false);
    const [editingId, setEditingId]         = useState(null);
    const [form] = Form.useForm();

    useEffect(() => {
        chargerFilieres();
    }, []);

    const chargerFilieres = async () => {
        setLoading(true);
        try {
            const res = await api.get('/filieres');
            setFilieres(res.data.filieres || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement des filières');
        } finally {
            setLoading(false);
        }
    };

    const ouvrirCreation = () => {
        setEditingId(null);
        form.resetFields();
        setModalVisible(true);
    };

    const ouvrirEdition = (filiere) => {
        setEditingId(filiere.id);
        form.setFieldsValue({
            nom:         filiere.nom,
            description: filiere.description,
        });
        setModalVisible(true);
    };

    const voirDetail = async (filiere) => {
        try {
            const res = await api.get(`/filieres/${filiere.id}`);
            setFiliereDetail(res.data.filiere || res.data);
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
                await api.put(`/filieres/${editingId}`, values);
                message.success('Filière modifiée avec succès');
            } else {
                await api.post('/filieres', values);
                message.success('Filière créée avec succès');
            }
            fermerModal();
            chargerFilieres();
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

    const supprimerFiliere = async (id) => {
        try {
            await api.delete(`/filieres/${id}`);
            message.success('Filière supprimée avec succès');
            chargerFilieres();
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
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            render: (text) => text || <Text type="secondary">Non renseignée</Text>
        },
        {
            title: 'Matières',
            key: 'matieres',
            render: (_, record) => (
                <Tag color="blue">
                    {record.matieres?.length || 0} matière(s)
                </Tag>
            )
        },
        {
            title: 'Classes',
            key: 'classes',
            render: (_, record) => (
                <Tag color="green">
                    {record.classes?.length || 0} classe(s)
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
                        title="Supprimer cette filière ?"
                        description="Les classes associées seront aussi affectées."
                        onConfirm={() => supprimerFiliere(record.id)}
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
                    <Title level={3} style={{ margin: 0 }}>Gestion des Filières</Title>
                </Col>
                <Col>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={ouvrirCreation}
                        size="large"
                    >
                        Nouvelle Filière
                    </Button>
                </Col>
            </Row>

            <Card>
                <TableResponsive
                    columns={colonnes}
                    dataSource={filieres}
                    rowKey="id"
                    loading={loading}
                />
            </Card>

            {/* Modal Création / Modification */}
            <Modal
                title={editingId ? 'Modifier la filière' : 'Créer une nouvelle filière'}
                open={modalVisible}
                onCancel={fermerModal}
                footer={null}
                width={500}
                // Responsive sur mobile
                style={{ top: 20 }}
                styles={{ body: { padding: '16px 24px' } }}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={soumettre}
                    style={{ marginTop: 16 }}
                >
                    <Form.Item
                        name="nom"
                        label="Nom de la filière"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Input placeholder="Ex: BTS Informatique" />
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="Description"
                    >
                        <Input.TextArea
                            placeholder="Description de la filière"
                            rows={3}
                            style={{ resize: 'none' }}
                        />
                    </Form.Item>

                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Space>
                            <Button onClick={fermerModal}>
                                Annuler
                            </Button>
                            <Button type="primary" htmlType="submit" loading={submitting}>
                                {editingId ? 'Modifier' : 'Créer'}
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Modal Détail filière */}
            <Modal
                title="Détails de la filière"
                open={detailVisible}
                onCancel={() => setDetailVisible(false)}
                footer={
                    <Button onClick={() => setDetailVisible(false)}>Fermer</Button>
                }
                width={500}
                style={{ top: 20 }}
            >
                {filiereDetail && (
                    <div style={{ lineHeight: 2.5 }}>
                        <Row>
                            <Col span={8}><Text strong>Nom :</Text></Col>
                            <Col span={16}>{filiereDetail.nom}</Col>
                        </Row>
                        <Row>
                            <Col span={8}><Text strong>Description :</Text></Col>
                            <Col span={16}>
                                {filiereDetail.description || (
                                    <Text type="secondary">Non renseignée</Text>
                                )}
                            </Col>
                        </Row>
                        <Row>
                            <Col span={8}><Text strong>Matières :</Text></Col>
                            <Col span={16}>
                                <Space wrap>
                                    {filiereDetail.matieres?.length > 0
                                        ? filiereDetail.matieres.map(m => (
                                            <Tag key={m.id} color="blue">
                                                {m.nom}
                                                {m.pivot?.coefficient && (
                                                    <span style={{ marginLeft: 4, color: '#888' }}>
                                                        (coeff {m.pivot.coefficient})
                                                    </span>
                                                )}
                                            </Tag>
                                        ))
                                        : <Text type="secondary">Aucune matière</Text>
                                    }
                                </Space>
                            </Col>
                        </Row>
                        <Row style={{ marginTop: 8 }}>
                            <Col span={8}><Text strong>Classes :</Text></Col>
                            <Col span={16}>
                                <Space wrap>
                                    {filiereDetail.classes?.length > 0
                                        ? filiereDetail.classes.map(c => (
                                            <Tag key={c.id} color="green">{c.nom}</Tag>
                                        ))
                                        : <Text type="secondary">Aucune classe</Text>
                                    }
                                </Space>
                            </Col>
                        </Row>
                    </div>
                )}
            </Modal>
        </div>
    );
}