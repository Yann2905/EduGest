import { useState, useEffect } from 'react';
import {
    Button, Modal, Form, Input, Select, Space, Typography,
    Card, Tag, message, Popconfirm, Row, Col, DatePicker,
    Avatar, Radio
} from 'antd';
import {
    PlusOutlined, EditOutlined, DeleteOutlined,
    EyeOutlined, UserOutlined, FilterOutlined
} from '@ant-design/icons';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

export default function Etudiants() {
    const [etudiants, setEtudiants]           = useState([]);
    const [classes, setClasses]               = useState([]);
    const [loading, setLoading]               = useState(false);
    const [modalVisible, setModalVisible]     = useState(false);
    const [detailVisible, setDetailVisible]   = useState(false);
    const [etudiantDetail, setEtudiantDetail] = useState(null);
    const [submitting, setSubmitting]         = useState(false);
    const [editingId, setEditingId]           = useState(null);
    const [filtreType, setFiltreType]         = useState('tous');
    const [filtreClasse, setFiltreClasse]     = useState(null);
    const [form] = Form.useForm();

    useEffect(() => {
        chargerEtudiants();
        chargerClasses();
    }, []);

    const chargerEtudiants = async () => {
        setLoading(true);
        try {
            const res = await api.get('/etudiants');
            setEtudiants(res.data.etudiants || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement des étudiants');
        } finally {
            setLoading(false);
        }
    };

    const chargerClasses = async () => {
        try {
            const res = await api.get('/classes');
            setClasses(res.data.classes || res.data);
        } catch (e) {}
    };

    // Filtre local des étudiants
    const etudiantsFiltres = etudiants.filter(e => {
        const okType   = filtreType === 'tous' || e.type_etudiant === filtreType;
        const okClasse = !filtreClasse || e.classe_id === filtreClasse;
        return okType && okClasse;
    });

    const ouvrirCreation = () => {
        setEditingId(null);
        form.resetFields();
        setModalVisible(true);
    };

    const ouvrirEdition = (etudiant) => {
        setEditingId(etudiant.id);
        form.setFieldsValue({
            nom:            etudiant.nom,
            prenom:         etudiant.prenom,
            email:          etudiant.email,
            matricule:      etudiant.matricule,
            classe_id:      etudiant.classe_id,
            type_etudiant:  etudiant.type_etudiant,
            date_naissance: etudiant.date_naissance
                ? dayjs(etudiant.date_naissance)
                : null,
        });
        setModalVisible(true);
    };

    const voirDetail = async (etudiant) => {
        try {
            const res = await api.get(`/etudiants/${etudiant.id}`);
            setEtudiantDetail(res.data.etudiant || res.data);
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
                date_naissance: values.date_naissance
                    ? values.date_naissance.format('YYYY-MM-DD')
                    : null,
            };

            if (editingId) {
                await api.put(`/etudiants/${editingId}`, data);
                message.success('Etudiant modifié avec succès');
            } else {
                await api.post('/etudiants', data);
                message.success('Compte étudiant créé. Email envoyé avec les identifiants.');
            }
            fermerModal();
            chargerEtudiants();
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

    const supprimerEtudiant = async (id) => {
        try {
            await api.delete(`/etudiants/${id}`);
            message.success('Etudiant supprimé avec succès');
            chargerEtudiants();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const colonnes = [
        {
            title: 'Etudiant',
            key: 'etudiant',
            render: (_, r) => (
                <Space>
                    <Avatar
                        style={{
                            background: r.type_etudiant === 'affecte' ? '#1890ff' : '#52c41a'
                        }}
                        icon={<UserOutlined />}
                    />
                    <div>
                        <div><strong>{r.prenom} {r.nom}</strong></div>
                        <div style={{ fontSize: 12, color: '#888' }}>{r.matricule}</div>
                    </div>
                </Space>
            )
        },
        {
            title: 'Type',
            dataIndex: 'type_etudiant',
            key: 'type_etudiant',
            render: (type) => (
                <Tag color={type === 'affecte' ? 'blue' : 'green'}>
                    {type === 'affecte' ? 'Affecté' : 'Non affecté'}
                </Tag>
            )
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: 'Classe',
            key: 'classe',
            render: (_, r) => (
                <Tag color="blue">{r.classe?.nom || 'Non assignée'}</Tag>
            )
        },
        {
            title: 'Filière',
            key: 'filiere',
            render: (_, r) => (
                <Tag color="purple">
                    {r.classe?.filiere?.nom || 'Non définie'}
                </Tag>
            )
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
                        title="Supprimer cet étudiant ?"
                        description="Ses notes et bulletins resteront dans le système."
                        onConfirm={() => supprimerEtudiant(record.id)}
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
                    <Title level={3} style={{ margin: 0 }}>Gestion des Etudiants</Title>
                </Col>
                <Col>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={ouvrirCreation}
                        size="large"
                    >
                        Nouvel Etudiant
                    </Button>
                </Col>
            </Row>

            {/* Filtres */}
            <Card style={{ marginBottom: 16 }}>
                <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={12}>
                        <Text strong style={{ marginRight: 12 }}>
                            <FilterOutlined /> Type :
                        </Text>
                        <Radio.Group
                            value={filtreType}
                            onChange={(e) => setFiltreType(e.target.value)}
                        >
                            <Radio.Button value="tous">
                                Tous ({etudiants.length})
                            </Radio.Button>
                            <Radio.Button value="affecte">
                                Affectés ({etudiants.filter(e => e.type_etudiant === 'affecte').length})
                            </Radio.Button>
                            <Radio.Button value="non_affecte">
                                Non affectés ({etudiants.filter(e => e.type_etudiant === 'non_affecte').length})
                            </Radio.Button>
                        </Radio.Group>
                    </Col>
                    <Col xs={24} sm={12}>
                        <Select
                            placeholder="Filtrer par classe"
                            style={{ width: '100%' }}
                            allowClear
                            onChange={setFiltreClasse}
                            value={filtreClasse}
                        >
                            {classes.map(c => (
                                <Option key={c.id} value={c.id}>
                                    {c.nom} — {c.filiere?.nom}
                                </Option>
                            ))}
                        </Select>
                    </Col>
                </Row>
            </Card>

            <Card>
                <TableResponsive
                    columns={colonnes}
                    dataSource={etudiantsFiltres}
                    rowKey="id"
                    loading={loading}
                />
            </Card>

            {/* Modal Création / Modification */}
            <Modal
                title={editingId ? "Modifier l'étudiant" : 'Créer un compte étudiant'}
                open={modalVisible}
                onCancel={fermerModal}
                footer={null}
                width={580}
                centered
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={soumettre}
                    style={{ marginTop: 16 }}
                >
                    {/* Type étudiant */}
                    <Form.Item
                        name="type_etudiant"
                        label="Type d'étudiant"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Radio.Group>
                            <Radio.Button value="affecte">
                                🏛️ Affecté (État)
                            </Radio.Button>
                            <Radio.Button value="non_affecte">
                                🎓 Non affecté (Privé)
                            </Radio.Button>
                        </Radio.Group>
                    </Form.Item>

                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="nom"
                                label="Nom"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <Input placeholder="Nom de famille" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="prenom"
                                label="Prénom"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <Input placeholder="Prénom" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="email"
                                label="Email"
                                rules={[
                                    { required: true, message: 'Champ obligatoire' },
                                    { type: 'email', message: 'Email invalide' }
                                ]}
                            >
                                <Input placeholder="email@exemple.com" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="matricule"
                                label="Matricule"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                                extra="Saisir le matricule officiel de l'étudiant"
                            >
                                <Input placeholder="Ex: TELY2905010001 ou 11148048H" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="date_naissance"
                                label="Date de naissance"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <DatePicker
                                    style={{ width: '100%' }}
                                    format="DD/MM/YYYY"
                                    placeholder="Date de naissance"
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                name="classe_id"
                                label="Classe"
                                rules={[{ required: true, message: 'Champ obligatoire' }]}
                            >
                                <Select placeholder="Choisir une classe">
                                    {classes.map(c => (
                                        <Option key={c.id} value={c.id}>
                                            {c.nom} — {c.filiere?.nom}
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    {!editingId && (
                        <div style={{
                            background: '#f6ffed',
                            border: '1px solid #b7eb8f',
                            borderRadius: 8,
                            padding: '10px 16px',
                            marginBottom: 16,
                            fontSize: 13,
                            color: '#52c41a'
                        }}>
                            Le mot de passe par défaut sera la date de naissance au format JJMMAAAA.
                            Un email sera envoyé à l'étudiant avec ses identifiants.
                        </div>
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

            {/* Modal Détail étudiant */}
            <Modal
                title="Détails de l'étudiant"
                open={detailVisible}
                onCancel={() => setDetailVisible(false)}
                footer={<Button onClick={() => setDetailVisible(false)}>Fermer</Button>}
                width={500}
                centered
            >
                {etudiantDetail && (
                    <div style={{ lineHeight: 2.5 }}>
                        <Row>
                            <Col span={10}><Text strong>Nom complet :</Text></Col>
                            <Col span={14}>{etudiantDetail.prenom} {etudiantDetail.nom}</Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Type :</Text></Col>
                            <Col span={14}>
                                <Tag color={etudiantDetail.type_etudiant === 'affecte' ? 'blue' : 'green'}>
                                    {etudiantDetail.type_etudiant === 'affecte'
                                        ? '🏛️ Affecté (État)'
                                        : '🎓 Non affecté (Privé)'
                                    }
                                </Tag>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Matricule :</Text></Col>
                            <Col span={14}>
                                <Tag color="blue">{etudiantDetail.matricule}</Tag>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Email :</Text></Col>
                            <Col span={14}>{etudiantDetail.email}</Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Date naissance :</Text></Col>
                            <Col span={14}>
                                {etudiantDetail.date_naissance
                                    ? dayjs(etudiantDetail.date_naissance).format('DD/MM/YYYY')
                                    : <Text type="secondary">Non renseignée</Text>
                                }
                            </Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Classe :</Text></Col>
                            <Col span={14}>
                                <Tag color="green">
                                    {etudiantDetail.classe?.nom || 'Non assignée'}
                                </Tag>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Filière :</Text></Col>
                            <Col span={14}>
                                <Tag color="purple">
                                    {etudiantDetail.classe?.filiere?.nom || 'Non définie'}
                                </Tag>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={10}><Text strong>Statut :</Text></Col>
                            <Col span={14}>
                                <Tag color={etudiantDetail.premiere_connexion ? 'warning' : 'success'}>
                                    {etudiantDetail.premiere_connexion ? 'Pas encore connecté' : 'Actif'}
                                </Tag>
                            </Col>
                        </Row>
                    </div>
                )}
            </Modal>
        </div>
    );
}
