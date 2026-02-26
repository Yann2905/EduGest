import { useState, useEffect } from 'react';
import {
    Button, Modal, Form, Select, Space, Typography,
    Card, Tag, message, Popconfirm, Row, Col, InputNumber
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';

const { Title, Text } = Typography;
const { Option } = Select;

export default function Conduites() {
    const [conduites, setConduites]         = useState([]);
    const [classes, setClasses]             = useState([]);
    const [periodes, setPeriodes]           = useState([]);
    const [etudiants, setEtudiants]         = useState([]);
    const [loading, setLoading]             = useState(false);
    const [modalVisible, setModalVisible]   = useState(false);
    const [submitting, setSubmitting]       = useState(false);
    const [editingId, setEditingId]         = useState(null);
    const [selectedClasse, setSelectedClasse] = useState(null);
    const [selectedPeriode, setSelectedPeriode] = useState(null);
    const [form] = Form.useForm();

    useEffect(() => {
        chargerDonnees();
    }, []);

    useEffect(() => {
        if (selectedClasse && selectedPeriode) {
            chargerConduites();
            chargerEtudiants();
        }
    }, [selectedClasse, selectedPeriode]);

    const chargerDonnees = async () => {
        try {
            const [classesRes, periodesRes] = await Promise.all([
                api.get('/classes'),
                api.get('/periodes'),
            ]);
            setClasses(classesRes.data.classes || classesRes.data);
            setPeriodes(periodesRes.data.periodes || periodesRes.data);
        } catch (e) {
            message.error('Erreur lors du chargement des données');
        }
    };

    const chargerConduites = async () => {
        setLoading(true);
        try {
            const res = await api.get('/conduites', {
                params: {
                    classe_id:  selectedClasse,
                    periode_id: selectedPeriode,
                }
            });
            setConduites(res.data.conduites || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement des conduites');
        } finally {
            setLoading(false);
        }
    };

    const chargerEtudiants = async () => {
        try {
            const res = await api.get('/etudiants', {
                params: { classe_id: selectedClasse }
            });
            setEtudiants(res.data.etudiants || res.data);
        } catch (e) {}
    };

    const ouvrirCreation = () => {
        setEditingId(null);
        form.resetFields();
        form.setFieldsValue({
            classe_id:  selectedClasse,
            periode_id: selectedPeriode,
        });
        setModalVisible(true);
    };

    const ouvrirEdition = (conduite) => {
        setEditingId(conduite.id);
        form.setFieldsValue({
            user_id:    conduite.user_id,
            periode_id: conduite.periode_id,
            note:       conduite.note,
            appreciation: conduite.appreciation,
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
            if (editingId) {
                await api.put(`/conduites/${editingId}`, values);
                message.success('Conduite modifiée avec succès');
            } else {
                await api.post('/conduites', values);
                message.success('Conduite ajoutée avec succès');
            }
            fermerModal();
            chargerConduites();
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

    const supprimerConduite = async (id) => {
        try {
            await api.delete(`/conduites/${id}`);
            message.success('Conduite supprimée avec succès');
            chargerConduites();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const getNoteColor = (note) => {
        if (note >= 16) return 'success';
        if (note >= 12) return 'processing';
        if (note >= 10) return 'warning';
        return 'error';
    };

    const getMention = (note) => {
        if (note >= 18) return 'Excellent';
        if (note >= 16) return 'Très Bien';
        if (note >= 14) return 'Bien';
        if (note >= 12) return 'Assez Bien';
        if (note >= 10) return 'Passable';
        return 'Insuffisant';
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
            title: 'Période',
            key: 'periode',
            render: (_, r) => (
                <Tag color="purple">{r.periode?.nom}</Tag>
            )
        },
        {
            title: 'Note conduite',
            dataIndex: 'note',
            key: 'note',
            render: (note) => (
                <Tag color={getNoteColor(note)} style={{ fontSize: 14, fontWeight: 'bold' }}>
                    {note}/20
                </Tag>
            )
        },
        {
            title: 'Mention',
            dataIndex: 'note',
            key: 'mention',
            render: (note) => (
                <Text type="secondary">{getMention(note)}</Text>
            )
        },
        {
            title: 'Appréciation',
            dataIndex: 'appreciation',
            key: 'appreciation',
            render: (text) => text || <Text type="secondary">Aucune</Text>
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
                        title="Supprimer cette conduite ?"
                        description="Cette action est irréversible."
                        onConfirm={() => supprimerConduite(record.id)}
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
                    <Title level={3} style={{ margin: 0 }}>Gestion des Conduites</Title>
                </Col>
                <Col>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={ouvrirCreation}
                        disabled={!selectedClasse || !selectedPeriode}
                        size="large"
                    >
                        Ajouter Conduite
                    </Button>
                </Col>
            </Row>

            {/* Filtres */}
            <Card style={{ marginBottom: 16 }}>
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                        <Select
                            placeholder="Choisir une classe"
                            style={{ width: '100%' }}
                            onChange={setSelectedClasse}
                            value={selectedClasse}
                        >
                            {classes.map(c => (
                                <Option key={c.id} value={c.id}>{c.nom}</Option>
                            ))}
                        </Select>
                    </Col>
                    <Col xs={24} sm={12}>
                        <Select
                            placeholder="Choisir une période"
                            style={{ width: '100%' }}
                            onChange={setSelectedPeriode}
                            value={selectedPeriode}
                        >
                            {periodes.map(p => (
                                <Option key={p.id} value={p.id}>{p.nom}</Option>
                            ))}
                        </Select>
                    </Col>
                </Row>
            </Card>

            {/* Message si filtres non sélectionnés */}
            {(!selectedClasse || !selectedPeriode) && (
                <Card>
                    <div style={{ textAlign: 'center', padding: 40, color: '#888' }}>
                        Sélectionnez une classe et une période pour afficher les conduites.
                    </div>
                </Card>
            )}

            {/* Tableau des conduites */}
            {selectedClasse && selectedPeriode && (
                <Card>
                    <TableResponsive
                        columns={colonnes}
                        dataSource={conduites}
                        rowKey="id"
                        loading={loading}
                    />
                </Card>
            )}

            {/* Modal Création / Modification */}
            <Modal
                title={editingId ? 'Modifier la conduite' : 'Ajouter une conduite'}
                open={modalVisible}
                onCancel={fermerModal}
                footer={null}
                width={460}
                style={{ top: 20 }}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={soumettre}
                    style={{ marginTop: 16 }}
                >
                    <Form.Item
                        name="user_id"
                        label="Etudiant"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Select placeholder="Choisir un étudiant">
                            {etudiants.map(e => (
                                <Option key={e.id} value={e.id}>
                                    {e.prenom} {e.nom} — {e.matricule}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="note"
                        label="Note de conduite /20"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <InputNumber
                            min={0}
                            max={20}
                            step={0.5}
                            style={{ width: '100%' }}
                            placeholder="Ex: 16"
                        />
                    </Form.Item>

                    <Form.Item
                        name="appreciation"
                        label="Appréciation"
                    >
                        <Select placeholder="Choisir une appréciation" allowClear>
                            <Option value="Excellent comportement">Excellent comportement</Option>
                            <Option value="Bon comportement">Bon comportement</Option>
                            <Option value="Comportement satisfaisant">Comportement satisfaisant</Option>
                            <Option value="Comportement à améliorer">Comportement à améliorer</Option>
                            <Option value="Comportement insuffisant">Comportement insuffisant</Option>
                        </Select>
                    </Form.Item>

                    {/* Champs cachés */}
                    <Form.Item name="periode_id" hidden><Select /></Form.Item>

                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Space>
                            <Button onClick={fermerModal}>Annuler</Button>
                            <Button type="primary" htmlType="submit" loading={submitting}>
                                {editingId ? 'Modifier' : 'Ajouter'}
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}