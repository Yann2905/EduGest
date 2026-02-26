import { useState, useEffect } from 'react';
import {
    Button, Select, Space, Typography, Card, Tag,
    message, Row, Col, Table, Divider, Spin, Empty
} from 'antd';
import { FilePdfOutlined, CalculatorOutlined } from '@ant-design/icons';
import api from '../../api/axios';

const { Title, Text } = Typography;
const { Option } = Select;

export default function Bulletins() {
    const [classes, setClasses]             = useState([]);
    const [periodes, setPeriodes]           = useState([]);
    const [bulletins, setBulletins]         = useState([]);
    const [loading, setLoading]             = useState(false);
    const [calculating, setCalculating]     = useState(false);
    const [selectedClasse, setSelectedClasse]   = useState(null);
    const [selectedPeriode, setSelectedPeriode] = useState(null);

    useEffect(() => {
        chargerDonnees();
    }, []);

    useEffect(() => {
        if (selectedClasse && selectedPeriode) {
            chargerBulletins();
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

    const chargerBulletins = async () => {
        setLoading(true);
        try {
            const res = await api.get('/bulletins', {
                params: {
                    classe_id:  selectedClasse,
                    periode_id: selectedPeriode,
                }
            });
            setBulletins(res.data.bulletins || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement des bulletins');
        } finally {
            setLoading(false);
        }
    };

    const calculerMoyennes = async () => {
        setCalculating(true);
        try {
            await api.post(`/bulletins/calculer/${selectedClasse}/${selectedPeriode}`);
            message.success('Moyennes calculées avec succès');
            chargerBulletins();
        } catch (e) {
            message.error(e.response?.data?.message || 'Erreur lors du calcul');
        } finally {
            setCalculating(false);
        }
    };

    const getMention = (moyenne) => {
        const m = parseFloat(moyenne);
        if (m >= 18) return { text: 'Excellent',    color: 'green' };
        if (m >= 16) return { text: 'Très Bien',    color: 'blue' };
        if (m >= 14) return { text: 'Bien',         color: 'cyan' };
        if (m >= 12) return { text: 'Assez Bien',   color: 'geekblue' };
        if (m >= 10) return { text: 'Passable',     color: 'orange' };
        return             { text: 'Insuffisant',   color: 'red' };
    };

    const colonnes = [
        {
            title: 'Rang',
            dataIndex: 'rang',
            key: 'rang',
            width: 70,
            render: (rang) => (
                <Tag color={rang === 1 ? 'gold' : rang === 2 ? 'silver' : rang === 3 ? 'orange' : 'default'}>
                    {rang}
                </Tag>
            )
        },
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
            title: 'Moyenne Générale',
            dataIndex: 'moyenne_generale',
            key: 'moyenne_generale',
            render: (moy) => {
                const m = parseFloat(moy);
                return (
                    <Tag
                        color={m >= 10 ? 'success' : 'error'}
                        style={{ fontSize: 15, fontWeight: 'bold', padding: '4px 12px' }}
                    >
                        {parseFloat(moy).toFixed(2)}/20
                    </Tag>
                );
            }
        },
        {
            title: 'Mention',
            dataIndex: 'moyenne_generale',
            key: 'mention',
            render: (moy) => {
                const mention = getMention(moy);
                return <Tag color={mention.color}>{mention.text}</Tag>;
            }
        },
        {
            title: 'Conduite',
            dataIndex: 'note_conduite',
            key: 'conduite',
            render: (note) => note
                ? <Tag color="purple">{note}/20</Tag>
                : <Text type="secondary">Non saisie</Text>
        },
        {
            title: 'Décision',
            dataIndex: 'moyenne_generale',
            key: 'decision',
            render: (moy) => (
                <Tag color={parseFloat(moy) >= 10 ? 'success' : 'error'}>
                    {parseFloat(moy) >= 10 ? 'Admis(e)' : 'Non Admis(e)'}
                </Tag>
            )
        },
    ];

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
                <Col>
                    <Title level={3} style={{ margin: 0 }}>Bulletins de Notes</Title>
                </Col>
                <Col>
                    <Button
                        type="primary"
                        icon={<CalculatorOutlined />}
                        onClick={calculerMoyennes}
                        loading={calculating}
                        disabled={!selectedClasse || !selectedPeriode}
                        size="large"
                    >
                        Calculer les Moyennes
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
                            onChange={(val) => { setSelectedClasse(val); setBulletins([]); }}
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
                            onChange={(val) => { setSelectedPeriode(val); setBulletins([]); }}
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
                    <Empty
                        description="Sélectionnez une classe et une période pour afficher les bulletins"
                        style={{ padding: 40 }}
                    />
                </Card>
            )}

            {/* Tableau des bulletins */}
            {selectedClasse && selectedPeriode && (
                <Card>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: 40 }}>
                            <Spin size="large" />
                        </div>
                    ) : bulletins.length === 0 ? (
                        <Empty
                            description={
                                <span>
                                    Aucun bulletin trouvé. Cliquez sur
                                    <strong> Calculer les Moyennes </strong>
                                    pour générer les bulletins.
                                </span>
                            }
                            style={{ padding: 40 }}
                        />
                    ) : (
                        <>
                            {/* Résumé de la classe */}
                            <Row gutter={16} style={{ marginBottom: 16 }}>
                                <Col xs={12} sm={6}>
                                    <Card size="small" style={{ textAlign: 'center', background: '#f6ffed' }}>
                                        <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                                            {bulletins.filter(b => parseFloat(b.moyenne_generale) >= 10).length}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#888' }}>Admis</div>
                                    </Card>
                                </Col>
                                <Col xs={12} sm={6}>
                                    <Card size="small" style={{ textAlign: 'center', background: '#fff2f0' }}>
                                        <div style={{ fontSize: 24, fontWeight: 'bold', color: '#ff4d4f' }}>
                                            {bulletins.filter(b => parseFloat(b.moyenne_generale) < 10).length}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#888' }}>Non Admis</div>
                                    </Card>
                                </Col>
                                <Col xs={12} sm={6}>
                                    <Card size="small" style={{ textAlign: 'center', background: '#e6f4ff' }}>
                                        <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
                                            {bulletins.length}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#888' }}>Total</div>
                                    </Card>
                                </Col>
                                <Col xs={12} sm={6}>
                                    <Card size="small" style={{ textAlign: 'center', background: '#fff7e6' }}>
                                        <div style={{ fontSize: 24, fontWeight: 'bold', color: '#faad14' }}>
                                            {bulletins.length > 0
                                                ? (bulletins.reduce((sum, b) =>
                                                    sum + parseFloat(b.moyenne_generale), 0
                                                  ) / bulletins.length).toFixed(2)
                                                : '0.00'
                                            }
                                        </div>
                                        <div style={{ fontSize: 12, color: '#888' }}>Moy. Classe</div>
                                    </Card>
                                </Col>
                            </Row>

                            <Divider />

                            <Table
                                columns={colonnes}
                                dataSource={bulletins}
                                rowKey="id"
                                scroll={{ x: 'max-content' }}
                                pagination={{ pageSize: 20 }}
                                rowClassName={(record) =>
                                    parseFloat(record.moyenne_generale) >= 10
                                        ? ''
                                        : 'ant-table-row-danger'
                                }
                            />
                        </>
                    )}
                </Card>
            )}
        </div>
    );
}