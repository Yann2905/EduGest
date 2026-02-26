import { useState, useEffect } from 'react';
import {
    Button, Modal, Form, Input, Select, Space, Typography,
    Card, Tag, message, Popconfirm, Row, Col, InputNumber,
    Tabs, Avatar, List, Tooltip
} from 'antd';
import {
    PlusOutlined, EditOutlined, DeleteOutlined,
    LinkOutlined, UserOutlined, BookOutlined
} from '@ant-design/icons';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';

const { Title, Text } = Typography;
const { Option } = Select;

export default function Matieres() {
    const [matieres, setMatieres]               = useState([]);
    const [filieres, setFilieres]               = useState([]);
    const [professeurs, setProfesseurs]         = useState([]);
    const [classes, setClasses]                 = useState([]);
    const [loading, setLoading]                 = useState(false);
    const [modalVisible, setModalVisible]       = useState(false);
    const [assignFiliereVisible, setAssignFiliereVisible] = useState(false);
    const [assignProfVisible, setAssignProfVisible]       = useState(false);
    const [detailProfVisible, setDetailProfVisible]       = useState(false);
    const [submitting, setSubmitting]           = useState(false);
    const [editingId, setEditingId]             = useState(null);
    const [selectedMatiere, setSelectedMatiere] = useState(null);
    const [profMatiere, setProfMatiere]         = useState([]);
    const [form] = Form.useForm();
    const [assignFiliereForm] = Form.useForm();
    const [assignProfForm] = Form.useForm();

    useEffect(() => {
        chargerTout();
    }, []);

    const chargerTout = async () => {
        setLoading(true);
        try {
            // Promise.allSettled continue même si une requête retourne 403
            const [matRes, filRes, perRes, clsRes] = await Promise.allSettled([
                api.get('/matieres'),
                api.get('/filieres'),
                api.get('/personnel'),
                api.get('/classes'),
            ]);
    
            // Matières — priorité absolue, doit toujours s'afficher
            if (matRes.status === 'fulfilled') {
                setMatieres(matRes.value.data.matieres || matRes.value.data);
            } else {
                message.error('Erreur lors du chargement des matières');
            }
    
            // Filières — pour le select assignation filière
            if (filRes.status === 'fulfilled') {
                setFilieres(filRes.value.data.filieres || filRes.value.data);
            }
    
            // Personnel — pour le select assignation professeur
            if (perRes.status === 'fulfilled') {
                const tout = perRes.value.data.personnel || perRes.value.data;
                setProfesseurs(tout.filter(p =>
                    p.role === 'professeur' || p.est_professeur === true
                ));
            }
    
            // Classes — pour le select assignation classe
            if (clsRes.status === 'fulfilled') {
                const data = clsRes.value.data;
                const listeClasses = data.classes || data.data || data;
                setClasses(Array.isArray(listeClasses) ? listeClasses : []);
            } else {
                console.warn('Classes non chargées:', clsRes.reason?.response?.status);
            }
            
    
        } catch (e) {
            message.error('Erreur inattendue lors du chargement');
        } finally {
            setLoading(false);
        }
    };
    

    const chargerMatieres = async () => {
        try {
            const res = await api.get('/matieres');
            setMatieres(res.data.matieres || res.data);
        } catch (e) {}
    };

    // ── Création / Modification ──
    const ouvrirCreation = () => {
        setEditingId(null);
        form.resetFields();
        setModalVisible(true);
    };

    const ouvrirEdition = (matiere) => {
        setEditingId(matiere.id);
        form.setFieldsValue({ nom: matiere.nom });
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
            if (editingId) {
                await api.put(`/matieres/${editingId}`, values);
                message.success('Matière modifiée avec succès');
            } else {
                await api.post('/matieres', values);
                message.success('Matière créée avec succès');
            }
            fermerModal();
            chargerMatieres();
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

    // ── Assignation Filière ──
    const ouvrirAssignFiliere = (matiere) => {
        setSelectedMatiere(matiere);
        assignFiliereForm.resetFields();
        setAssignFiliereVisible(true);
    };

    const soumettreAssignFiliere = async (values) => {
        setSubmitting(true);
        try {
            await api.post(`/filieres/${values.filiere_id}/matieres`, {
                matiere_id:  selectedMatiere.id,
                coefficient: values.coefficient,
            });
            message.success(`Assignée à la filière avec coefficient ${values.coefficient}`);
            setAssignFiliereVisible(false);
            assignFiliereForm.resetFields();
            chargerMatieres();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de l\'assignation');
        } finally {
            setSubmitting(false);
        }
    };

    // ── Assignation Professeur ──
    const ouvrirAssignProf = (matiere) => {
        setSelectedMatiere(matiere);
        assignProfForm.resetFields();
        setAssignProfVisible(true);
    };

    const soumettreAssignProf = async (values) => {
        setSubmitting(true);
        try {
            await api.post(`/matieres/${selectedMatiere.id}/professeurs`, {
                user_id:    values.user_id,
                classe_ids: values.classe_ids,
            });
            message.success('Professeur assigné avec succès');
            setAssignProfVisible(false);
            assignProfForm.resetFields();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de l\'assignation');
        } finally {
            setSubmitting(false);
        }
    };

    // ── Voir professeurs d'une matière ──
    const voirProfsMatiere = async (matiere) => {
        setSelectedMatiere(matiere);
        setProfMatiere([]);
        setDetailProfVisible(true);
        try {
            const res = await api.get(`/matieres/${matiere.id}/professeurs`);
            setProfMatiere(res.data.professeurs || []);
        } catch (e) {
            message.error('Erreur lors du chargement des professeurs');
        }
    };

    const retirerProf = async (assignationId) => {
        try {
            await api.delete(`/matieres/${selectedMatiere.id}/professeurs/${assignationId}`);
            message.success('Assignation supprimée');
            voirProfsMatiere(selectedMatiere);
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur');
        }
    };

    // ── Suppression ──
    const supprimerMatiere = async (id) => {
        try {
            await api.delete(`/matieres/${id}`);
            message.success('Matière supprimée avec succès');
            chargerMatieres();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const colonnes = [
        {
            title: 'Nom',
            dataIndex: 'nom',
            key: 'nom',
            render: (text) => (
                <Space>
                    <BookOutlined style={{ color: '#1890ff' }} />
                    <strong>{text}</strong>
                </Space>
            )
        },
        {
            title: 'Filières associées',
            key: 'filieres',
            render: (_, record) => (
                <Space wrap>
                    {record.filieres?.length > 0
                        ? record.filieres.map(f => (
                            <Tag key={f.id} color="blue">
                                {f.nom}
                                {f.pivot?.coefficient && (
                                    <span style={{ marginLeft: 4, color: '#888', fontSize: 11 }}>
                                        (coeff {f.pivot.coefficient})
                                    </span>
                                )}
                            </Tag>
                        ))
                        : <Text type="secondary">Non assignée</Text>
                    }
                </Space>
            )
        },
        {
            title: 'Actions',
            key: 'actions',
            fixed: 'right',
            width: 180,
            render: (_, record) => (
                <Space>
                    {/* Assigner à filière */}
                    <Tooltip title="Assigner à une filière">
                        <Button
                            icon={<LinkOutlined />}
                            size="small"
                            onClick={() => ouvrirAssignFiliere(record)}
                        />
                    </Tooltip>

                    {/* Assigner un professeur */}
                    <Tooltip title="Assigner un professeur">
                        <Button
                            icon={<UserOutlined />}
                            size="small"
                            type="primary"
                            ghost
                            onClick={() => ouvrirAssignProf(record)}
                        />
                    </Tooltip>

                    {/* Voir professeurs */}
                    <Tooltip title="Voir les professeurs assignés">
                        <Button
                            icon={<BookOutlined />}
                            size="small"
                            style={{ color: '#722ed1', borderColor: '#722ed1' }}
                            onClick={() => voirProfsMatiere(record)}
                        />
                    </Tooltip>

                    {/* Modifier */}
                    <Button
                        icon={<EditOutlined />}
                        size="small"
                        type="primary"
                        ghost
                        onClick={() => ouvrirEdition(record)}
                    />

                    {/* Supprimer */}
                    <Popconfirm
                        title="Supprimer cette matière ?"
                        description="Elle sera retirée de toutes les filières."
                        onConfirm={() => supprimerMatiere(record.id)}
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
                    <Title level={3} style={{ margin: 0 }}>Gestion des Matières</Title>
                </Col>
                <Col>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={ouvrirCreation}
                        size="large"
                    >
                        Nouvelle Matière
                    </Button>
                </Col>
            </Row>

            <Card>
                <TableResponsive
                    columns={colonnes}
                    dataSource={matieres}
                    rowKey="id"
                    loading={loading}
                />
            </Card>

            {/* ── Modal Création / Modification ── */}
            <Modal
                title={editingId ? 'Modifier la matière' : 'Créer une nouvelle matière'}
                open={modalVisible}
                onCancel={fermerModal}
                footer={null}
                width={400}
                centered
            >
                <Form form={form} layout="vertical" onFinish={soumettre} style={{ marginTop: 16 }}>
                    <Form.Item
                        name="nom"
                        label="Nom de la matière"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Input placeholder="Ex: Mathématiques, Français, Anglais" />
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

            {/* ── Modal Assignation Filière ── */}
            <Modal
                title={`Assigner "${selectedMatiere?.nom}" à une filière`}
                open={assignFiliereVisible}
                onCancel={() => { setAssignFiliereVisible(false); assignFiliereForm.resetFields(); }}
                footer={null}
                width={400}
                centered
            >
                <Form
                    form={assignFiliereForm}
                    layout="vertical"
                    onFinish={soumettreAssignFiliere}
                    style={{ marginTop: 16 }}
                >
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
                    <Form.Item
                        name="coefficient"
                        label="Coefficient"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <InputNumber min={1} max={10} style={{ width: '100%' }} placeholder="Ex: 2, 3, 4" />
                    </Form.Item>
                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Space>
                            <Button onClick={() => { setAssignFiliereVisible(false); assignFiliereForm.resetFields(); }}>
                                Annuler
                            </Button>
                            <Button type="primary" htmlType="submit" loading={submitting}>
                                Assigner
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

            {/* ── Modal Assignation Professeur ── */}
            <Modal
                title={
                    <Space>
                        <UserOutlined />
                        <span>Assigner un professeur à <Tag color="blue">{selectedMatiere?.nom}</Tag></span>
                    </Space>
                }
                open={assignProfVisible}
                onCancel={() => { setAssignProfVisible(false); assignProfForm.resetFields(); }}
                footer={null}
                width={500}
                centered
            >
                <Form
                    form={assignProfForm}
                    layout="vertical"
                    onFinish={soumettreAssignProf}
                    style={{ marginTop: 16 }}
                >
                    <Form.Item
                        name="user_id"
                        label="Professeur"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Select
                            placeholder="Choisir un professeur"
                            showSearch
                            optionFilterProp="children"
                        >
                            {professeurs.map(p => (
                                <Option key={p.id} value={p.id}>
                                    <Space>
                                        <Avatar size="small" icon={<UserOutlined />} />
                                        {p.prenom} {p.nom}
                                        {p.est_professeur && p.role !== 'professeur' && (
                                            <Tag color="purple" style={{ fontSize: 10 }}>
                                                {p.role}
                                            </Tag>
                                        )}
                                    </Space>
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="classe_ids"
                        label="Classes concernées"
                        rules={[{ required: true, message: 'Sélectionnez au moins une classe' }]}
                        extra="Un professeur peut enseigner cette matière dans plusieurs classes"
                    >
                        <Select
                            mode="multiple"
                            placeholder="Choisir une ou plusieurs classes"
                            optionFilterProp="children"
                        >
                            {classes.map(c => (
                                <Option key={c.id} value={c.id}>
                                    {c.nom} — {c.filiere?.nom}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Space>
                            <Button onClick={() => { setAssignProfVisible(false); assignProfForm.resetFields(); }}>
                                Annuler
                            </Button>
                            <Button type="primary" htmlType="submit" loading={submitting}>
                                Assigner
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

            {/* ── Modal Voir Professeurs d'une matière ── */}
            <Modal
                title={
                    <Space>
                        <BookOutlined style={{ color: '#722ed1' }} />
                        <span>Professeurs — <Tag color="blue">{selectedMatiere?.nom}</Tag></span>
                    </Space>
                }
                open={detailProfVisible}
                onCancel={() => setDetailProfVisible(false)}
                footer={<Button onClick={() => setDetailProfVisible(false)}>Fermer</Button>}
                width={560}
                centered
            >
                {profMatiere.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 32, color: '#888' }}>
                        Aucun professeur assigné à cette matière
                    </div>
                ) : (
                    <List
                        dataSource={profMatiere}
                        renderItem={(item) => (
                            <List.Item>
                                <List.Item.Meta
                                    avatar={
                                        <Avatar
                                            style={{ background: '#1890ff' }}
                                            icon={<UserOutlined />}
                                        />
                                    }
                                    title={
                                        <Space>
                                            <strong>
                                                {item.professeur?.prenom} {item.professeur?.nom}
                                            </strong>
                                            {item.professeur?.est_professeur &&
                                             item.professeur?.role !== 'professeur' && (
                                                <Tag color="purple" style={{ fontSize: 10 }}>
                                                    {item.professeur?.role}
                                                </Tag>
                                            )}
                                        </Space>
                                    }
                                    description={
                                        <Space wrap>
                                            {item.classes?.map((c, i) => (
                                                <Space key={i}>
                                                    <Tag color="green">{c?.nom}</Tag>
                                                    <Popconfirm
                                                        title="Retirer cette assignation ?"
                                                        onConfirm={() => retirerProf(item.ids?.[i])}
                                                        okText="Oui"
                                                        cancelText="Non"
                                                        okButtonProps={{ danger: true }}
                                                    >
                                                        <Button
                                                            size="small"
                                                            danger
                                                            icon={<DeleteOutlined />}
                                                            style={{ fontSize: 11 }}
                                                        />
                                                    </Popconfirm>
                                                </Space>
                                            ))}
                                        </Space>
                                    }
                                />
                            </List.Item>
                        )}
                    />
                )}
            </Modal>
        </div>
    );
}
