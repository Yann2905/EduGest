import { useState, useEffect } from 'react';
import {
    Button, Modal, Form, Input, Select, Space, Typography,
    Card, Tag, message, Popconfirm, Row, Col, DatePicker,
    InputNumber, Empty
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

export default function Examens() {
    const [examens, setExamens]             = useState([]);
    const [filieres, setFilieres]           = useState([]);
    const [salles, setSalles]               = useState([]);
    const [loading, setLoading]             = useState(false);
    const [modalVisible, setModalVisible]   = useState(false);
    const [detailVisible, setDetailVisible] = useState(false);
    const [examenDetail, setExamenDetail]   = useState(null);
    const [submitting, setSubmitting]       = useState(false);
    const [editingId, setEditingId]         = useState(null);
    const [form] = Form.useForm();

    useEffect(() => {
        chargerDonnees();
    }, []);

    const chargerDonnees = async () => {
        setLoading(true);
        try {
            const [examensRes, filieresRes, sallesRes] = await Promise.all([
                api.get('/examens'),
                api.get('/filieres'),
                api.get('/salles'),
            ]);
            setExamens(examensRes.data.examens || examensRes.data);
            setFilieres(filieresRes.data.filieres || filieresRes.data);
            setSalles(sallesRes.data.salles || sallesRes.data);
        } catch (e) {
            message.error('Erreur lors du chargement des données');
        } finally {
            setLoading(false);
        }
    };

    const ouvrirCreation = () => {
        setEditingId(null);
        form.resetFields();
        setModalVisible(true);
    };

    const ouvrirEdition = (examen) => {
        setEditingId(examen.id);
        form.setFieldsValue({
            nom:            examen.nom,
            annee_scolaire: examen.annee_scolaire,
            date_debut:     examen.date_debut ? dayjs(examen.date_debut) : null,
            date_fin:       examen.date_fin   ? dayjs(examen.date_fin)   : null,
            filieres:       examen.filieres?.map(f => f.id) || [],
        });
        setModalVisible(true);
    };

    const voirDetail = async (examen) => {
        try {
            const res = await api.get(`/examens/${examen.id}`);
            setExamenDetail(res.data.examen || res.data);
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
            const data = {
                ...values,
                date_debut: values.date_debut
                    ? values.date_debut.format('YYYY-MM-DD')
                    : null,
                date_fin: values.date_fin
                    ? values.date_fin.format('YYYY-MM-DD')
                    : null,
            };

            if (editingId) {
                await api.put(`/examens/${editingId}`, data);
                message.success('Examen modifié avec succès');
            } else {
                await api.post('/examens', data);
                message.success('Examen créé avec succès');
            }
            fermerModal();
            chargerDonnees();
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

    const supprimerExamen = async (id) => {
        try {
            await api.delete(`/examens/${id}`);
            message.success('Examen supprimé avec succès');
            chargerDonnees();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const getStatutExamen = (examen) => {
        const now = dayjs();
        const debut = examen.date_debut ? dayjs(examen.date_debut) : null;
        const fin   = examen.date_fin   ? dayjs(examen.date_fin)   : null;

        if (!debut || !fin) return { text: 'Non planifié', color: 'default' };
        if (now.isBefore(debut)) return { text: 'À venir',    color: 'blue' };
        if (now.isAfter(fin))    return { text: 'Terminé',    color: 'red' };
        return                          { text: 'En cours',   color: 'green' };
    };

    const colonnes = [
        {
            title: 'Nom',
            dataIndex: 'nom',
            key: 'nom',
            render: (text) => <strong>{text}</strong>
        },
        {
            title: 'Année scolaire',
            dataIndex: 'annee_scolaire',
            key: 'annee_scolaire',
        },
        {
            title: 'Date début',
            dataIndex: 'date_debut',
            key: 'date_debut',
            render: (date) => date
                ? dayjs(date).format('DD/MM/YYYY')
                : <Text type="secondary">Non définie</Text>
        },
        {
            title: 'Date fin',
            dataIndex: 'date_fin',
            key: 'date_fin',
            render: (date) => date
                ? dayjs(date).format('DD/MM/YYYY')
                : <Text type="secondary">Non définie</Text>
        },
        {
            title: 'Filières',
            key: 'filieres',
            render: (_, record) => (
                <Space wrap>
                    {record.filieres?.length > 0
                        ? record.filieres.map(f => (
                            <Tag key={f.id} color="purple">{f.nom}</Tag>
                        ))
                        : <Text type="secondary">Aucune</Text>
                    }
                </Space>
            )
        },
        {
            title: 'Statut',
            key: 'statut',
            render: (_, record) => {
                const statut = getStatutExamen(record);
                return <Tag color={statut.color}>{statut.text}</Tag>;
            }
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
                        title="Supprimer cet examen ?"
                        description="Toutes les convocations associées seront supprimées."
                        onConfirm={() => supprimerExamen(record.id)}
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
                    <Title level={3} style={{ margin: 0 }}>Gestion des Examens</Title>
                </Col>
                <Col>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={ouvrirCreation}
                        size="large"
                    >
                        Nouvel Examen
                    </Button>
                </Col>
            </Row>

            <Card>
                <TableResponsive
                    columns={colonnes}
                    dataSource={examens}
                    rowKey="id"
                    loading={loading}
                />
            </Card>

            {/* Modal Création / Modification */}
            <Modal
                title={editingId ? 'Modifier l\'examen' : 'Créer un nouvel examen'}
                open={modalVisible}
                onCancel={fermerModal}
                footer={null}
                width={560}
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
                        label="Nom de l'examen"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Input placeholder="Ex: BTS Session 2025, BAC Pro 2025" />
                    </Form.Item>

                    <Form.Item
                        name="annee_scolaire"
                        label="Année scolaire"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Input placeholder="Ex: 2024-2025" />
                    </Form.Item>

                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="date_debut"
                                label="Date début"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <DatePicker
                                    style={{ width: '100%' }}
                                    format="DD/MM/YYYY"
                                    placeholder="Date de début"
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="date_fin"
                                label="Date fin"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <DatePicker
                                    style={{ width: '100%' }}
                                    format="DD/MM/YYYY"
                                    placeholder="Date de fin"
                                />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        name="filieres"
                        label="Filières concernées"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Select
                            mode="multiple"
                            placeholder="Choisir les filières"
                            style={{ width: '100%' }}
                        >
                            {filieres.map(f => (
                                <Option key={f.id} value={f.id}>{f.nom}</Option>
                            ))}
                        </Select>
                    </Form.Item>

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

            {/* Modal Détail examen */}
            <Modal
                title="Détails de l'examen"
                open={detailVisible}
                onCancel={() => setDetailVisible(false)}
                footer={<Button onClick={() => setDetailVisible(false)}>Fermer</Button>}
                width={500}
                style={{ top: 20 }}
            >
                {examenDetail && (
                    <div style={{ lineHeight: 2.5 }}>
                        <Row>
                            <Col span={10}><Text strong>Nom :</Text></Col>
                            <Col span={14}>{examenDetail.nom}</Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Année scolaire :</Text></Col>
                            <Col span={14}>{examenDetail.annee_scolaire}</Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Date début :</Text></Col>
                            <Col span={14}>
                                {examenDetail.date_debut
                                    ? dayjs(examenDetail.date_debut).format('DD/MM/YYYY')
                                    : <Text type="secondary">Non définie</Text>
                                }
                            </Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Date fin :</Text></Col>
                            <Col span={14}>
                                {examenDetail.date_fin
                                    ? dayjs(examenDetail.date_fin).format('DD/MM/YYYY')
                                    : <Text type="secondary">Non définie</Text>
                                }
                            </Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Statut :</Text></Col>
                            <Col span={14}>
                                {(() => {
                                    const statut = getStatutExamen(examenDetail);
                                    return <Tag color={statut.color}>{statut.text}</Tag>;
                                })()}
                            </Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Filières :</Text></Col>
                            <Col span={14}>
                                <Space wrap>
                                    {examenDetail.filieres?.length > 0
                                        ? examenDetail.filieres.map(f => (
                                            <Tag key={f.id} color="purple">{f.nom}</Tag>
                                        ))
                                        : <Text type="secondary">Aucune</Text>
                                    }
                                </Space>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Candidats :</Text></Col>
                            <Col span={14}>
                                <Tag color="blue">
                                    {examenDetail.convocations?.length || 0} candidat(s)
                                </Tag>
                            </Col>
                        </Row>
                    </div>
                )}
            </Modal>
        </div>
    );
}