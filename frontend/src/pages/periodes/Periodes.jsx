import { useState, useEffect } from 'react';
import {
    Button, Modal, Form, Input, Select, Space, Typography,
    Card, Tag, message, Popconfirm, Row, Col, DatePicker
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

export default function Periodes() {
    const [periodes, setPeriodes]         = useState([]);
    const [loading, setLoading]           = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [submitting, setSubmitting]     = useState(false);
    const [editingId, setEditingId]       = useState(null);
    const [form] = Form.useForm();

    useEffect(() => {
        chargerPeriodes();
    }, []);

    const chargerPeriodes = async () => {
        setLoading(true);
        try {
            const res = await api.get('/periodes');
            setPeriodes(res.data.periodes || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement des périodes');
        } finally {
            setLoading(false);
        }
    };

    const ouvrirCreation = () => {
        setEditingId(null);
        form.resetFields();
        setModalVisible(true);
    };

    const ouvrirEdition = (periode) => {
        setEditingId(periode.id);
        form.setFieldsValue({
            nom:            periode.nom,
            numero:         periode.numero,
            type:           periode.type,
            annee_scolaire: periode.annee_scolaire,
            date_debut:     periode.date_debut ? dayjs(periode.date_debut) : null,
            date_fin:       periode.date_fin   ? dayjs(periode.date_fin)   : null,
        });
        setModalVisible(true);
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
                date_debut: values.date_debut ? values.date_debut.format('YYYY-MM-DD') : null,
                date_fin:   values.date_fin   ? values.date_fin.format('YYYY-MM-DD')   : null,
            };

            if (editingId) {
                await api.put(`/periodes/${editingId}`, data);
                message.success('Période modifiée avec succès');
            } else {
                await api.post('/periodes', data);
                message.success('Période créée avec succès');
            }
            fermerModal();
            chargerPeriodes();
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

    const supprimerPeriode = async (id) => {
        try {
            await api.delete(`/periodes/${id}`);
            message.success('Période supprimée avec succès');
            chargerPeriodes();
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
            title: 'Numéro',
            dataIndex: 'numero',
            key: 'numero',
            render: (num) => <Tag color="purple">N° {num}</Tag>
        },
        {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (type) => (
                <Tag color={type === 'trimestre' ? 'blue' : 'orange'}>
                    {type === 'trimestre' ? 'Trimestre' : 'Semestre'}
                </Tag>
            )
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
            title: 'Statut',
            key: 'statut',
            render: (_, record) => {
                const now   = dayjs();
                const debut = record.date_debut ? dayjs(record.date_debut) : null;
                const fin   = record.date_fin   ? dayjs(record.date_fin)   : null;

                if (!debut || !fin)      return <Tag>Non planifiée</Tag>;
                if (now.isBefore(debut)) return <Tag color="default">À venir</Tag>;
                if (now.isAfter(fin))    return <Tag color="error">Terminée</Tag>;
                return <Tag color="success">En cours</Tag>;
            }
        },
        {
            title: 'Actions',
            key: 'actions',
            fixed: 'right',
            width: 100,
            render: (_, record) => (
                <Space>
                    <Button
                        icon={<EditOutlined />}
                        size="small"
                        type="primary"
                        ghost
                        onClick={() => ouvrirEdition(record)}
                    />
                    <Popconfirm
                        title="Supprimer cette période ?"
                        description="Les notes associées seront aussi affectées."
                        onConfirm={() => supprimerPeriode(record.id)}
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
                    <Title level={3} style={{ margin: 0 }}>Gestion des Périodes</Title>
                </Col>
                <Col>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={ouvrirCreation}
                        size="large"
                    >
                        Nouvelle Période
                    </Button>
                </Col>
            </Row>

            <Card>
                <TableResponsive
                    columns={colonnes}
                    dataSource={periodes}
                    rowKey="id"
                    loading={loading}
                />
            </Card>

            {/* Modal Création / Modification */}
            <Modal
                title={editingId ? 'Modifier la période' : 'Créer une nouvelle période'}
                open={modalVisible}
                onCancel={fermerModal}
                footer={null}
                width={500}
                centered
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={soumettre}
                    style={{ marginTop: 16 }}
                >
                    <Form.Item
                        name="nom"
                        label="Nom de la période"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Input placeholder="Ex: 1er Trimestre, 2ème Semestre" />
                    </Form.Item>

                    {/* Année scolaire ajoutée ici */}
                    <Form.Item
                        name="annee_scolaire"
                        label="Année scolaire"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Input placeholder="Ex: 2024-2025" />
                    </Form.Item>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="numero"
                                label="Numéro"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <Select placeholder="Numéro">
                                    <Option value={1}>1</Option>
                                    <Option value={2}>2</Option>
                                    <Option value={3}>3</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="type"
                                label="Type"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <Select placeholder="Type">
                                    <Option value="trimestre">Trimestre</Option>
                                    <Option value="semestre">Semestre</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="date_debut"
                                label="Date début"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <DatePicker
                                    style={{ width: '100%' }}
                                    format="DD/MM/YYYY"
                                    placeholder="Début"
                                />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="date_fin"
                                label="Date fin"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <DatePicker
                                    style={{ width: '100%' }}
                                    format="DD/MM/YYYY"
                                    placeholder="Fin"
                                />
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
        </div>
    );
}
