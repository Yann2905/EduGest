import { useState, useEffect } from 'react';
import {
    Button, Modal, Form, Input, Select, Space,
    Typography, Card, Tag, message, Popconfirm, Row, Col
} from 'antd';
import {
    PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined
} from '@ant-design/icons';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';

const { Title } = Typography;
const { Option } = Select;

export default function Ecoles() {
    const [ecoles, setEcoles]           = useState([]);
    const [loading, setLoading]         = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [detailVisible, setDetailVisible] = useState(false);
    const [ecoleDetail, setEcoleDetail] = useState(null);
    const [editingEcole, setEditingEcole] = useState(null);
    const [form] = Form.useForm();

    // Charge la liste des écoles au démarrage
    useEffect(() => {
        chargerEcoles();
    }, []);

    const chargerEcoles = async () => {
        setLoading(true);
        try {
            const res = await api.get('/ecoles');
            setEcoles(res.data.ecoles || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement des écoles');
        } finally {
            setLoading(false);
        }
    };

    const ouvrirModalCreation = () => {
        setEditingEcole(null);
        form.resetFields();
        setModalVisible(true);
    };

    const ouvrirModalEdition = (ecole) => {
        setEditingEcole(ecole);
        form.setFieldsValue({
            nom:       ecole.nom,
            code:      ecole.code,
            email:     ecole.email,
            telephone: ecole.telephone,
            adresse:   ecole.adresse,
            systeme:   ecole.systeme,
        });
        setModalVisible(true);
    };

    const voirDetail = async (ecole) => {
        try {
            const res = await api.get(`/ecoles/${ecole.id}`);
            setEcoleDetail(res.data.ecole || res.data);
            setDetailVisible(true);
        } catch (e) {
            message.error('Erreur lors du chargement des détails');
        }
    };

    const soumettre = async (values) => {
        try {
            if (editingEcole) {
                // Modification
                await api.put(`/ecoles/${editingEcole.id}`, values);
                message.success('École modifiée avec succès');
            } else {
                // Création
                await api.post('/ecoles', values);
                message.success('École créée avec succès. Le directeur a reçu ses identifiants par email.');
            }
            setModalVisible(false);
            form.resetFields();
            chargerEcoles();
        } catch (e) {
            const errors = e.response?.data?.errors;
            if (errors) {
                Object.values(errors).forEach(err => message.error(err[0]));
            } else {
                message.error(e.response?.data?.message || 'Une erreur est survenue');
            }
        }
    };

    const supprimerEcole = async (id) => {
        try {
            await api.delete(`/ecoles/${id}`);
            message.success('École supprimée avec succès');
            chargerEcoles();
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
            title: 'Code',
            dataIndex: 'code',
            key: 'code',
            render: (text) => <Tag color="blue">{text?.toUpperCase()}</Tag>
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: 'Système',
            dataIndex: 'systeme',
            key: 'systeme',
            render: (text) => (
                <Tag color={text === 'trimestre' ? 'green' : 'orange'}>
                    {text === 'trimestre' ? 'Trimestre' : 'Semestre'}
                </Tag>
            )
        },
        {
            title: 'Statut',
            dataIndex: 'actif',
            key: 'actif',
            render: (actif) => (
                <Tag color={actif ? 'success' : 'error'}>
                    {actif ? 'Active' : 'Inactive'}
                </Tag>
            )
        },
        {
            title: 'Actions',
            key: 'actions',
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
                        onClick={() => ouvrirModalEdition(record)}
                    />
                    <Popconfirm
                        title="Supprimer cette école ?"
                        description="Cette action est irréversible."
                        onConfirm={() => supprimerEcole(record.id)}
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
                    <Title level={3} style={{ margin: 0 }}>Gestion des Écoles</Title>
                </Col>
                <Col>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={ouvrirModalCreation}
                        size="large"
                    >
                        Nouvelle École
                    </Button>
                </Col>
            </Row>

            <Card>
            <TableResponsive
                columns={colonnes}
                dataSource={ecoles}
                rowKey="id"
                loading={loading}
            />

            </Card>

            {/* Modal Création / Modification */}
            <Modal
                title={editingEcole ? 'Modifier l\'école' : 'Créer une nouvelle école'}
                open={modalVisible}
                onCancel={() => { setModalVisible(false); form.resetFields(); }}
                footer={null}
                width={600}
            >
                <Form form={form} layout="vertical" onFinish={soumettre} style={{ marginTop: 16 }}>
                    <Row gutter={16}>
                        <Col span={16}>
                            <Form.Item name="nom" label="Nom de l'école"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}>
                                <Input placeholder="Ex: Institut Superieur de Daloa" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="code" label="Code unique"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}>
                                <Input placeholder="Ex: isd" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="email" label="Email"
                                rules={[{ required: true, type: 'email', message: 'Email invalide' }]}>
                                <Input placeholder="contact@ecole.ci" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="telephone" label="Téléphone">
                                <Input placeholder="+225 07 00 00 00" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item name="adresse" label="Adresse">
                        <Input placeholder="Ville, Pays" />
                    </Form.Item>

                    <Form.Item name="systeme" label="Système de notation"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}>
                        <Select placeholder="Choisir un système">
                            <Option value="trimestre">Trimestre (3 périodes)</Option>
                            <Option value="semestre">Semestre (2 périodes)</Option>
                        </Select>
                    </Form.Item>

                    {/* Champs directeur uniquement à la création */}
                    {!editingEcole && (
                        <>
                            <Title level={5} style={{ marginBottom: 16, color: '#666' }}>
                                Compte Directeur
                            </Title>
                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item name="directeur_nom" label="Nom du directeur"
                                        rules={[{ required: true, message: 'Champ obligatoire' }]}>
                                        <Input placeholder="Nom" />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item name="directeur_prenom" label="Prénom du directeur"
                                        rules={[{ required: true, message: 'Champ obligatoire' }]}>
                                        <Input placeholder="Prénom" />
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item name="directeur_email" label="Email du directeur"
                                        rules={[{ required: true, type: 'email', message: 'Email invalide' }]}>
                                        <Input placeholder="directeur@ecole.ci" />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item name="directeur_password" label="Mot de passe"
                                        rules={[{ required: true, message: 'Champ obligatoire' }]}>
                                        <Input.Password placeholder="Mot de passe" />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </>
                    )}

                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Space>
                            <Button onClick={() => { setModalVisible(false); form.resetFields(); }}>
                                Annuler
                            </Button>
                            <Button type="primary" htmlType="submit">
                                {editingEcole ? 'Modifier' : 'Créer'}
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Modal Détail école */}
            <Modal
                title="Détails de l'école"
                open={detailVisible}
                onCancel={() => setDetailVisible(false)}
                footer={<Button onClick={() => setDetailVisible(false)}>Fermer</Button>}
                width={500}
            >
                {ecoleDetail && (
                    <div style={{ lineHeight: 2 }}>
                        <p><strong>Nom :</strong> {ecoleDetail.nom}</p>
                        <p><strong>Code :</strong> {ecoleDetail.code}</p>
                        <p><strong>Email :</strong> {ecoleDetail.email}</p>
                        <p><strong>Téléphone :</strong> {ecoleDetail.telephone || 'Non renseigné'}</p>
                        <p><strong>Adresse :</strong> {ecoleDetail.adresse || 'Non renseignée'}</p>
                        <p><strong>Système :</strong> {ecoleDetail.systeme}</p>
                        <p><strong>Statut :</strong>
                            <Tag color={ecoleDetail.actif ? 'success' : 'error'} style={{ marginLeft: 8 }}>
                                {ecoleDetail.actif ? 'Active' : 'Inactive'}
                            </Tag>
                        </p>
                        <p><strong>Filières :</strong> {ecoleDetail.filieres?.length || 0}</p>
                        <p><strong>Classes :</strong> {ecoleDetail.classes?.length || 0}</p>
                    </div>
                )}
            </Modal>
        </div>
    );
}