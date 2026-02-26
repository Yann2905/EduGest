import { useState } from 'react';
import {
    Button, Input, Typography, Card, Tag,
    message, Row, Col, Result, Spin
} from 'antd';
import { SearchOutlined, TrophyOutlined } from '@ant-design/icons';
import api from '../../api/axios';

const { Title, Text } = Typography;

export default function RechercheResultat() {
    const [numeroTable, setNumeroTable] = useState('');
    const [resultat, setResultat]       = useState(null);
    const [loading, setLoading]         = useState(false);
    const [recherche, setRecherche]     = useState(false);

    const rechercherResultat = async () => {
        if (!numeroTable.trim()) {
            message.warning('Entrez un numéro de table');
            return;
        }
        setLoading(true);
        setRecherche(true);
        setResultat(null);
        try {
            const res = await api.get(`/resultats/recherche`, {
                params: { numero_table: numeroTable }
            });
            setResultat(res.data.resultat || res.data);
        } catch (e) {
            if (e.response?.status === 404) {
                setResultat(null);
            } else {
                message.error('Erreur lors de la recherche');
            }
        } finally {
            setLoading(false);
        }
    };

    const getMention = (moyenne) => {
        const m = parseFloat(moyenne);
        if (m >= 18) return { text: 'Excellent',  color: 'green' };
        if (m >= 16) return { text: 'Très Bien',  color: 'blue' };
        if (m >= 14) return { text: 'Bien',        color: 'cyan' };
        if (m >= 12) return { text: 'Assez Bien', color: 'geekblue' };
        if (m >= 10) return { text: 'Passable',   color: 'orange' };
        return             { text: 'Insuffisant', color: 'red' };
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
        }}>
            <div style={{ width: '100%', maxWidth: 560 }}>

                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <TrophyOutlined style={{ fontSize: 48, color: '#fff' }} />
                    <Title level={2} style={{ color: '#fff', marginTop: 16 }}>
                        Résultats d'Examens
                    </Title>
                    <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 16 }}>
                        Entrez votre numéro de table pour consulter votre résultat
                    </Text>
                </div>

                {/* Formulaire de recherche */}
                <Card style={{ borderRadius: 12 }}>
                    <Row gutter={8}>
                        <Col flex="auto">
                            <Input
                                size="large"
                                placeholder="Numéro de table (Ex: 1, 25, 100)"
                                value={numeroTable}
                                onChange={(e) => setNumeroTable(e.target.value)}
                                onPressEnter={rechercherResultat}
                                prefix={<SearchOutlined style={{ color: '#bbb' }} />}
                            />
                        </Col>
                        <Col>
                            <Button
                                size="large"
                                type="primary"
                                onClick={rechercherResultat}
                                loading={loading}
                                icon={<SearchOutlined />}
                            >
                                Rechercher
                            </Button>
                        </Col>
                    </Row>

                    {/* Loading */}
                    {loading && (
                        <div style={{ textAlign: 'center', padding: 40 }}>
                            <Spin size="large" />
                        </div>
                    )}

                    {/* Résultat trouvé */}
                    {!loading && resultat && (
                        <div style={{ marginTop: 24 }}>
                            <Card
                                style={{
                                    background: resultat.decision === 'admis'
                                        ? '#f6ffed'
                                        : '#fff2f0',
                                    border: `2px solid ${resultat.decision === 'admis' ? '#52c41a' : '#ff4d4f'}`,
                                    borderRadius: 8,
                                }}
                            >
                                {/* Décision principale */}
                                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                                    <div style={{ fontSize: 48 }}>
                                        {resultat.decision === 'admis' ? '✅' : '❌'}
                                    </div>
                                    <Tag
                                        color={resultat.decision === 'admis' ? 'success' : 'error'}
                                        style={{ fontSize: 20, padding: '6px 24px', marginTop: 8 }}
                                    >
                                        {resultat.decision === 'admis' ? 'ADMIS(E)' : 'NON ADMIS(E)'}
                                    </Tag>
                                </div>

                                {/* Infos candidat */}
                                <Row gutter={[16, 12]}>
                                    <Col xs={24} sm={12}>
                                        <Text strong>Candidat : </Text>
                                        <Text>
                                            {resultat.etudiant?.prenom} {resultat.etudiant?.nom}
                                        </Text>
                                    </Col>
                                    <Col xs={24} sm={12}>
                                        <Text strong>Numéro de table : </Text>
                                        <Tag color="blue" style={{ fontWeight: 'bold' }}>
                                            N° {resultat.numero_table}
                                        </Tag>
                                    </Col>
                                    <Col xs={24} sm={12}>
                                        <Text strong>Examen : </Text>
                                        <Text>{resultat.examen?.nom}</Text>
                                    </Col>
                                    <Col xs={24} sm={12}>
                                        <Text strong>Année : </Text>
                                        <Text>{resultat.examen?.annee_scolaire}</Text>
                                    </Col>
                                    <Col xs={24} sm={12}>
                                        <Text strong>Moyenne : </Text>
                                        <Tag
                                            color={parseFloat(resultat.moyenne) >= 10 ? 'success' : 'error'}
                                            style={{ fontSize: 16, fontWeight: 'bold' }}
                                        >
                                            {parseFloat(resultat.moyenne).toFixed(2)}/20
                                        </Tag>
                                    </Col>
                                    <Col xs={24} sm={12}>
                                        <Text strong>Mention : </Text>
                                        {resultat.mention && (
                                            <Tag color={getMention(resultat.moyenne).color}>
                                                {resultat.mention}
                                            </Tag>
                                        )}
                                    </Col>
                                </Row>
                            </Card>
                        </div>
                    )}

                    {/* Résultat non trouvé */}
                    {!loading && recherche && !resultat && (
                        <Result
                            status="404"
                            title="Résultat non trouvé"
                            subTitle={`Aucun résultat trouvé pour le numéro de table ${numeroTable}. Vérifiez votre numéro ou contactez l'administration.`}
                            style={{ padding: '24px 0' }}
                        />
                    )}
                </Card>

                {/* Lien retour login */}
                <div style={{ textAlign: 'center', marginTop: 16 }}>
                    <Button
                        type="link"
                        style={{ color: 'rgba(255,255,255,0.8)' }}
                        onClick={() => window.location.href = '/login'}
                    >
                        Se connecter à la plateforme
                    </Button>
                </div>
            </div>
        </div>
    );
}