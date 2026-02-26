import { useState, useEffect, useRef } from 'react';
import {
    Button, Modal, Form, Select, Space, Typography,
    Card, Tag, message, Popconfirm, Row, Col,
    DatePicker, Input, Spin, Empty, Tooltip
} from 'antd';
import {
    PlusOutlined, DeleteOutlined, SaveOutlined,
    CalculatorOutlined, BookOutlined
} from '@ant-design/icons';
import api from '../../api/axios';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

export default function Notes() {
    const [etudiants, setEtudiants]           = useState([]);
    const [sessions, setSessions]             = useState([]);
    const [classes, setClasses]               = useState([]);
    const [matieres, setMatieres]             = useState([]);
    const [periodes, setPeriodes]             = useState([]);
    const [loading, setLoading]               = useState(false);
    const [saving, setSaving]                 = useState(false);
    const [calculating, setCalculating]       = useState(false);
    const [modalVisible, setModalVisible]     = useState(false);
    const [sessionEnCours, setSessionEnCours] = useState(null);

    // Valeurs des notes en cours de saisie
    // Structure : { user_id: note }
    const [valeursNotes, setValeursNotes]     = useState({});

    const [selectedClasse, setSelectedClasse]   = useState(null);
    const [selectedMatiere, setSelectedMatiere] = useState(null);
    const [selectedPeriode, setSelectedPeriode] = useState(null);

    const [form] = Form.useForm();

    useEffect(() => {
        chargerDonnees();
    }, []);

    useEffect(() => {
        if (selectedClasse && selectedMatiere && selectedPeriode) {
            chargerTableau();
        } else {
            setEtudiants([]);
            setSessions([]);
        }
    }, [selectedClasse, selectedMatiere, selectedPeriode]);

    const chargerDonnees = async () => {
        try {
            const [classesRes, matieresRes, periodesRes] = await Promise.all([
                api.get('/mes-classes'),
                api.get('/matieres'),
                api.get('/periodes'),
            ]);
            // Extrait les classes depuis mes-classes
            const mesClasses = (classesRes.data.classes || []).map(
                item => item.classe || item
            ).filter(Boolean);

            setClasses(mesClasses);
            setMatieres(matieresRes.data.matieres || matieresRes.data);
            setPeriodes(periodesRes.data.periodes || periodesRes.data);
        } catch (e) {
            message.error('Erreur lors du chargement des données');
        }
    };

    const chargerTableau = async () => {
        setLoading(true);
        try {
            const res = await api.get('/notes/tableau', {
                params: {
                    classe_id:  selectedClasse,
                    matiere_id: selectedMatiere,
                    periode_id: selectedPeriode,
                }
            });
            setEtudiants(res.data.etudiants || []);
            setSessions(res.data.sessions || []);
            setSessionEnCours(null);
            setValeursNotes({});
        } catch (e) {
            message.error('Erreur lors du chargement du tableau');
        } finally {
            setLoading(false);
        }
    };

    const ouvrirModalNote = () => {
        form.resetFields();
        setModalVisible(true);
    };

    const creerSession = (values) => {
        const key = values.type + '|' + values.date_note.format('YYYY-MM-DD');

        // Vérifie si la session existe déjà
        const existe = sessions.find(s => s.key === key);
        if (existe) {
            message.warning('Cette session existe déjà');
            setModalVisible(false);
            setSessionEnCours(existe.key);
            // Charge les valeurs existantes
            const vals = {};
            etudiants.forEach(e => {
                vals[e.id] = existe.notes[e.id] ?? '';
            });
            setValeursNotes(vals);
            return;
        }

        // Crée une nouvelle session vide
        const nouvelleSession = {
            key:   key,
            type:  values.type,
            date:  values.date_note.format('YYYY-MM-DD'),
            notes: {},
        };

        setSessions(prev => [...prev, nouvelleSession]);
        setSessionEnCours(key);

        // Initialise les valeurs vides pour tous les étudiants
        const vals = {};
        etudiants.forEach(e => { vals[e.id] = ''; });
        setValeursNotes(vals);
        setModalVisible(false);
    };

    const activerSession = (session) => {
        setSessionEnCours(session.key);
        const vals = {};
        etudiants.forEach(e => {
            vals[e.id] = session.notes[e.id] !== undefined
                ? String(session.notes[e.id])
                : '';
        });
        setValeursNotes(vals);
    };

    const changerNote = (userId, valeur) => {
        // Accepte uniquement les nombres entre 0 et 20 ou vide
        if (valeur !== '' && (isNaN(valeur) || parseFloat(valeur) < 0 || parseFloat(valeur) > 20)) {
            return;
        }
        setValeursNotes(prev => ({ ...prev, [userId]: valeur }));
    };

    const enregistrerNotes = async () => {
        if (!sessionEnCours) {
            message.warning('Sélectionnez une session pour saisir les notes');
            return;
        }

        const session = sessions.find(s => s.key === sessionEnCours);
        if (!session) return;

        setSaving(true);
        try {
            const notesPayload = etudiants.map(e => ({
                user_id: e.id,
                note:    valeursNotes[e.id] !== '' ? parseFloat(valeursNotes[e.id]) : null,
            }));

            await api.post('/notes/enregistrer', {
                classe_id:  selectedClasse,
                matiere_id: selectedMatiere,
                periode_id: selectedPeriode,
                type:       session.type,
                date_note:  session.date,
                notes:      notesPayload,
            });

            message.success('Notes enregistrées avec succès');
            chargerTableau();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de l\'enregistrement');
        } finally {
            setSaving(false);
        }
    };

    const supprimerSession = async (session) => {
        try {
            await api.delete('/notes/session', {
                data: {
                    classe_id:  selectedClasse,
                    matiere_id: selectedMatiere,
                    periode_id: selectedPeriode,
                    type:       session.type,
                    date_note:  session.date,
                }
            });
            message.success('Session supprimée avec succès');
            if (sessionEnCours === session.key) {
                setSessionEnCours(null);
                setValeursNotes({});
            }
            chargerTableau();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const calculerMoyennes = async () => {
        setCalculating(true);
        try {
            const res = await api.post('/notes/calculer-moyenne', {
                classe_id:  selectedClasse,
                matiere_id: selectedMatiere,
                periode_id: selectedPeriode,
            });
            message.success(res.data.message);
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors du calcul');
        } finally {
            setCalculating(false);
        }
    };

    const getTypeColor = (type) => {
        const colors = {
            'interrogation': 'blue',
            'devoir':        'orange',
            'examen blanc':  'red',
            'compo':         'purple',
        };
        return colors[type] || 'default';
    };

    const getNoteColor = (note) => {
        if (note === '' || note === null || note === undefined) return '#f5f5f5';
        const n = parseFloat(note);
        if (n >= 14) return '#f6ffed';
        if (n >= 10) return '#e6f4ff';
        if (n >= 8)  return '#fff7e6';
        return '#fff2f0';
    };

    const peutSaisir = selectedClasse && selectedMatiere && selectedPeriode;

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
                <Col>
                    <Title level={3} style={{ margin: 0 }}>
                        <BookOutlined style={{ marginRight: 8 }} />
                        Saisie des Notes
                    </Title>
                </Col>
                <Col>
                    <Space>
                        {sessionEnCours && (
                            <Button
                                icon={<SaveOutlined />}
                                type="primary"
                                onClick={enregistrerNotes}
                                loading={saving}
                            >
                                Enregistrer
                            </Button>
                        )}
                        <Button
                            icon={<PlusOutlined />}
                            type="default"
                            onClick={ouvrirModalNote}
                            disabled={!peutSaisir}
                        >
                            Ajouter une note
                        </Button>
                        <Button
                            icon={<CalculatorOutlined />}
                            onClick={calculerMoyennes}
                            loading={calculating}
                            disabled={!peutSaisir || sessions.length === 0}
                        >
                            Calculer Moyennes
                        </Button>
                    </Space>
                </Col>
            </Row>

            {/* Filtres */}
            <Card style={{ marginBottom: 16 }}>
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={8}>
                        <Select
                            placeholder="Choisir une classe"
                            style={{ width: '100%' }}
                            onChange={(v) => { setSelectedClasse(v); setSessionEnCours(null); }}
                            value={selectedClasse}
                        >
                            {classes.map(c => (
                                <Option key={c.id} value={c.id}>{c.nom}</Option>
                            ))}
                        </Select>
                    </Col>
                    <Col xs={24} sm={8}>
                        <Select
                            placeholder="Choisir une matière"
                            style={{ width: '100%' }}
                            onChange={(v) => { setSelectedMatiere(v); setSessionEnCours(null); }}
                            value={selectedMatiere}
                        >
                            {matieres.map(m => (
                                <Option key={m.id} value={m.id}>{m.nom}</Option>
                            ))}
                        </Select>
                    </Col>
                    <Col xs={24} sm={8}>
                        <Select
                            placeholder="Choisir une période"
                            style={{ width: '100%' }}
                            onChange={(v) => { setSelectedPeriode(v); setSessionEnCours(null); }}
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
            {!peutSaisir && (
                <Card>
                    <Empty
                        description="Sélectionnez une classe, une matière et une période"
                        style={{ padding: 40 }}
                    />
                </Card>
            )}

            {/* Tableau des notes */}
            {peutSaisir && (
                <Card>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: 40 }}>
                            <Spin size="large" />
                        </div>
                    ) : etudiants.length === 0 ? (
                        <Empty
                            description="Aucun étudiant dans cette classe"
                            style={{ padding: 40 }}
                        />
                    ) : (
                        <>
                            {/* Info session en cours */}
                            {sessionEnCours && (
                                <div style={{
                                    background: '#e6f4ff',
                                    border: '1px solid #91caff',
                                    borderRadius: 8,
                                    padding: '8px 16px',
                                    marginBottom: 12,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                }}>
                                    <SaveOutlined style={{ color: '#1890ff' }} />
                                    <Text style={{ color: '#1890ff' }}>
                                        Mode saisie actif — cliquez sur les cases pour entrer les notes.
                                        Laissez vide si l'étudiant est absent.
                                    </Text>
                                </div>
                            )}

                            {/* Tableau scrollable */}
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{
                                    width: '100%',
                                    borderCollapse: 'collapse',
                                    fontSize: 14,
                                }}>
                                    <thead>
                                        <tr style={{ background: '#fafafa' }}>
                                            {/* Colonnes fixes */}
                                            <th style={thStyle}>Matricule</th>
                                            <th style={thStyle}>Nom & Prénom</th>

                                            {/* Colonnes dynamiques (sessions) */}
                                            {sessions.map(session => (
                                                <th
                                                    key={session.key}
                                                    style={{
                                                        ...thStyle,
                                                        background: sessionEnCours === session.key
                                                            ? '#e6f4ff'
                                                            : '#fafafa',
                                                        cursor: 'pointer',
                                                        minWidth: 100,
                                                    }}
                                                    onClick={() => activerSession(session)}
                                                >
                                                    <div>
                                                        <Tag color={getTypeColor(session.type)}
                                                             style={{ margin: 0 }}>
                                                            {session.type}
                                                        </Tag>
                                                        <div style={{
                                                            fontSize: 11,
                                                            color: '#888',
                                                            marginTop: 2
                                                        }}>
                                                            {dayjs(session.date).format('DD/MM/YYYY')}
                                                        </div>
                                                        <Popconfirm
                                                            title="Supprimer cette session ?"
                                                            description="Toutes les notes seront supprimées."
                                                            onConfirm={(e) => {
                                                                e.stopPropagation();
                                                                supprimerSession(session);
                                                            }}
                                                            okText="Oui"
                                                            cancelText="Non"
                                                            okButtonProps={{ danger: true }}
                                                        >
                                                            <DeleteOutlined
                                                                style={{
                                                                    color: '#ff4d4f',
                                                                    fontSize: 11,
                                                                    marginTop: 4,
                                                                }}
                                                                onClick={e => e.stopPropagation()}
                                                            />
                                                        </Popconfirm>
                                                    </div>
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {etudiants.map((etudiant, index) => (
                                            <tr
                                                key={etudiant.id}
                                                style={{
                                                    background: index % 2 === 0 ? '#fff' : '#fafafa'
                                                }}
                                            >
                                                {/* Matricule */}
                                                <td style={tdStyle}>
                                                    <Tag color="blue" style={{ fontSize: 11 }}>
                                                        {etudiant.matricule}
                                                    </Tag>
                                                </td>

                                                {/* Nom Prénom */}
                                                <td style={{ ...tdStyle, fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                                                    {etudiant.prenom} {etudiant.nom}
                                                </td>

                                                {/* Cellules de notes */}
                                                {sessions.map(session => {
                                                    const estActive = sessionEnCours === session.key;
                                                    const valeur = estActive
                                                        ? (valeursNotes[etudiant.id] ?? '')
                                                        : (session.notes[etudiant.id] ?? '');

                                                    return (
                                                        <td
                                                            key={session.key}
                                                            style={{
                                                                ...tdStyle,
                                                                background: getNoteColor(valeur),
                                                                textAlign: 'center',
                                                                padding: estActive ? 4 : 8,
                                                            }}
                                                        >
                                                            {estActive ? (
                                                                <Input
                                                                    value={valeursNotes[etudiant.id] ?? ''}
                                                                    onChange={(e) =>
                                                                        changerNote(etudiant.id, e.target.value)
                                                                    }
                                                                    placeholder="—"
                                                                    style={{
                                                                        width: 70,
                                                                        textAlign: 'center',
                                                                        border: '1px solid #1890ff',
                                                                        borderRadius: 4,
                                                                    }}
                                                                    size="small"
                                                                />
                                                            ) : (
                                                                <span style={{
                                                                    fontWeight: valeur !== '' ? 'bold' : 'normal',
                                                                    color: valeur === '' ? '#ccc' : '#000',
                                                                }}>
                                                                    {valeur !== '' ? `${valeur}/20` : '—'}
                                                                </span>
                                                            )}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Légende */}
                            <div style={{
                                marginTop: 12,
                                display: 'flex',
                                gap: 16,
                                flexWrap: 'wrap',
                                fontSize: 12,
                                color: '#888'
                            }}>
                                <span>
                                    <span style={{
                                        display: 'inline-block',
                                        width: 12, height: 12,
                                        background: '#f6ffed',
                                        marginRight: 4, border: '1px solid #d9d9d9'
                                    }}/>
                                    ≥ 14
                                </span>
                                <span>
                                    <span style={{
                                        display: 'inline-block',
                                        width: 12, height: 12,
                                        background: '#e6f4ff',
                                        marginRight: 4, border: '1px solid #d9d9d9'
                                    }}/>
                                    ≥ 10
                                </span>
                                <span>
                                    <span style={{
                                        display: 'inline-block',
                                        width: 12, height: 12,
                                        background: '#fff7e6',
                                        marginRight: 4, border: '1px solid #d9d9d9'
                                    }}/>
                                    ≥ 8
                                </span>
                                <span>
                                    <span style={{
                                        display: 'inline-block',
                                        width: 12, height: 12,
                                        background: '#fff2f0',
                                        marginRight: 4, border: '1px solid #d9d9d9'
                                    }}/>
                                    {'< 8'}
                                </span>
                                <span style={{ color: '#ccc' }}>— = Absent</span>
                            </div>
                        </>
                    )}
                </Card>
            )}

            {/* Modal Ajouter une note */}
            <Modal
                title="Ajouter une session de notes"
                open={modalVisible}
                onCancel={() => setModalVisible(false)}
                footer={null}
                width={400}
                centered
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={creerSession}
                    style={{ marginTop: 16 }}
                >
                    <Form.Item
                        name="type"
                        label="Type de note"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Select placeholder="Choisir le type">
                            <Option value="interrogation">Interrogation</Option>
                            <Option value="devoir">Devoir</Option>
                            <Option value="examen blanc">Examen Blanc</Option>
                            <Option value="compo">Composition</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="date_note"
                        label="Date de la note"
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <DatePicker
                            style={{ width: '100%' }}
                            format="DD/MM/YYYY"
                            placeholder="Date"
                        />
                    </Form.Item>

                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Space>
                            <Button onClick={() => setModalVisible(false)}>Annuler</Button>
                            <Button type="primary" htmlType="submit">
                                Créer la colonne
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}

// Styles réutilisables pour le tableau
const thStyle = {
    padding: '10px 12px',
    textAlign: 'left',
    borderBottom: '2px solid #f0f0f0',
    borderRight: '1px solid #f0f0f0',
    fontWeight: 'bold',
    whiteSpace: 'nowrap',
};

const tdStyle = {
    padding: '8px 12px',
    borderBottom: '1px solid #f0f0f0',
    borderRight: '1px solid #f0f0f0',
};