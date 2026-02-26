import { useState, useEffect } from 'react';
import {
    Button, Modal, Form, Input, Select, Space,
    Typography, Card, Tag, message, Popconfirm,
    Row, Col, Avatar, Switch, Tooltip
} from 'antd';
import {
    PlusOutlined, EditOutlined, DeleteOutlined,
    UserOutlined, BookOutlined
} from '@ant-design/icons';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';

const { Title, Text } = Typography;
const { Option } = Select;

export default function Personnel() {
    const [personnel, setPersonnel]       = useState([]);
    const [loading, setLoading]           = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [submitting, setSubmitting]     = useState(false);
    const [editingId, setEditingId]       = useState(null);
    const [roleSelectionne, setRoleSelectionne] = useState(null);
    const [form] = Form.useForm();

    useEffect(() => {
        chargerPersonnel();
    }, []);

    const chargerPersonnel = async () => {
        setLoading(true);
        try {
            const res = await api.get('/personnel');
            setPersonnel(res.data.personnel || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement du personnel');
        } finally {
            setLoading(false);
        }
    };

    const ouvrirCreation = () => {
        setEditingId(null);
        setRoleSelectionne(null);
        form.resetFields();
        form.setFieldsValue({ est_professeur: false });
        setModalVisible(true);
    };

    const ouvrirEdition = (membre) => {
        setEditingId(membre.id);
        setRoleSelectionne(membre.role);
        form.setFieldsValue({
            nom:             membre.nom,
            prenom:          membre.prenom,
            email:           membre.email,
            role:            membre.role,
            est_professeur:  membre.est_professeur || false,
        });
        setModalVisible(true);
    };

    const fermerModal = () => {
        setModalVisible(false);
        setEditingId(null);
        setRoleSelectionne(null);
        form.resetFields();
    };

    const soumettre = async (values) => {
        setSubmitting(true);
        try {
            const data = {
                ...values,
                est_professeur: values.est_professeur || false,
            };

            if (editingId) {
                await api.put(`/personnel/${editingId}`, data);
                message.success('Personnel modifié avec succès');
            } else {
                await api.post('/personnel', data);
                message.success(`Compte ${values.role} créé. Email envoyé.`);
            }
            fermerModal();
            chargerPersonnel();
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

    const supprimerMembre = async (id) => {
        try {
            await api.delete(`/personnel/${id}`);
            message.success('Personnel supprimé avec succès');
            chargerPersonnel();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const colonnes = [
        {
            title: 'Membre',
            key: 'nom',
            render: (_, r) => (
                <Space>
                    <Avatar
                        style={{
                            background: r.est_professeur && r.role !== 'professeur'
                                ? 'linear-gradient(135deg, #722ed1, #52c41a)'
                                : '#1890ff'
                        }}
                        icon={<UserOutlined />}
                    />
                    <div>
                        <div><strong>{r.prenom} {r.nom}</strong></div>
                        <div style={{ fontSize: 12, color: '#888' }}>{r.email}</div>
                    </div>
                </Space>
            )
        },
        {
            title: 'Rôle',
            key: 'role',
            render: (_, r) => {
                const couleurs = {
                    directeur:  'purple',
                    educateur:  'blue',
                    secretaire: 'cyan',
                    professeur: 'green',
                };
                return (
                    <Space direction="vertical" size={2}>
                        <Tag color={couleurs[r.role] || 'default'}>
                            {r.role}
                        </Tag>
                        {r.est_professeur && r.role !== 'professeur' && (
                            <Tooltip title="Exerce aussi comme professeur">
                                <Tag color="green" icon={<BookOutlined />}>
                                    + Professeur
                                </Tag>
                            </Tooltip>
                        )}
                    </Space>
                );
            }
        },
        {
            title: 'Statut',
            dataIndex: 'premiere_connexion',
            key: 'premiere_connexion',
            render: (premiere) => (
                <Tag color={premiere ? 'warning' : 'success'}>
                    {premiere ? 'Pas encore connecté' : 'Actif'}
                </Tag>
            )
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
                        title="Supprimer ce membre ?"
                        description="Cette action est irréversible."
                        onConfirm={() => supprimerMembre(record.id)}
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
                    <Title level={3} style={{ margin: 0 }}>Gestion du Personnel</Title>
                </Col>
                <Col>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={ouvrirCreation}
                        size="large"
                    >
                        Nouveau Membre
                    </Button>
                </Col>
            </Row>

            <Card>
                <TableResponsive
                    columns={colonnes}
                    dataSource={personnel}
                    rowKey="id"
                    loading={loading}
                />
            </Card>

            <Modal
                title={editingId ? 'Modifier le membre' : 'Créer un compte personnel'}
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
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="nom"
                                label="Nom"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <Input placeholder="Nom de famille" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="prenom"
                                label="Prénom"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <Input placeholder="Prénom" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        name="email"
                        label="Email"
                        rules={[{ required: true, type: 'email', message: 'Email invalide' }]}
                    >
                        <Input placeholder="email@ecole.ci" />
                    </Form.Item>

                    <Form.Item
                        name="role"
                        label="Rôle principal"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Select
                            placeholder="Choisir un rôle"
                            disabled={!!editingId}
                            onChange={(val) => {
                                setRoleSelectionne(val);
                                if (val === 'professeur') {
                                    form.setFieldsValue({ est_professeur: false });
                                }
                            }}
                        >
                            <Option value="educateur">Educateur</Option>
                            <Option value="secretaire">Secrétaire</Option>
                            <Option value="professeur">Professeur</Option>
                        </Select>
                    </Form.Item>

                    {/* Switch est_professeur visible uniquement si rôle != professeur */}
                    {roleSelectionne && roleSelectionne !== 'professeur' && (
                        <Form.Item
                            name="est_professeur"
                            valuePropName="checked"
                        >
                            <div style={{
                                background: '#f0f5ff',
                                border: '1px solid #adc6ff',
                                borderRadius: 8,
                                padding: '12px 16px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}>
                                <div>
                                    <div style={{ fontWeight: 'bold', color: '#2f54eb' }}>
                                        <BookOutlined style={{ marginRight: 8 }} />
                                        Exerce aussi comme Professeur
                                    </div>
                                    <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>
                                        Accès aux fonctionnalités d'enseignement
                                    </div>
                                </div>
                                <Switch
                                    checked={form.getFieldValue('est_professeur')}
                                    onChange={(val) =>
                                        form.setFieldsValue({ est_professeur: val })
                                    }
                                />
                            </div>
                        </Form.Item>
                    )}

                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Space>
                            <Button onClick={fermerModal}>Annuler</Button>
                            <Button type="primary" htmlType="submit" loading={submitting}>
                                {editingId ? 'Modifier' : 'Créer et envoyer email'}
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}