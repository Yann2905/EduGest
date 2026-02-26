import { useState, useEffect } from 'react';
import {
    Typography, Card, Tag, Row, Col,
    message, Empty, Spin
} from 'antd';
import { TrophyOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';

const { Title, Text } = Typography;

export default function MesResultats() {
    const [resultats, setResultats] = useState([]);
    const [loading, setLoading]     = useState(true);

    useEffect(() => {
        chargerResultats();
    }, []);

    const chargerResultats = async () => {
        setLoading(true);
        try {
            const res = await api.get('/mes-resultats');
            setResultats(res.data.resultats || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement des résultats');
        } finally {
            setLoading(false);
        }
    };

    const colonnes = [
        {
            title: 'Examen',
            key: 'examen',
            render: (_, r) => <strong>{r.examen?.nom}</strong>
        },
        {
            title: 'Numéro Table',
            dataIndex: 'numero_table',
            key: 'numero_table',
            render: (num) => (
                <Tag color="blue" style={{ fontWeight: 'bold' }}>N° {num}</Tag>
            )
        },
        {
            title: 'Année scolaire',
            key: 'annee',
            render: (_, r) => r.examen?.annee_scolaire
        },
        {
            title: 'Moyenne',
            dataIndex: 'moyenne',
            key: 'moyenne',
            render: (moy) => moy ? (
                <Tag
                    color={parseFloat(moy) >= 10 ? 'success' : 'error'}
                    style={{ fontSize: 14, fontWeight: 'bold' }}
                >
                    {parseFloat(moy).toFixed(2)}/20
                </Tag>
            ) : <Text type="secondary">Non disponible</Text>
        },
        {
            title: 'Mention',
            dataIndex: 'mention',
            key: 'mention',
            render: (mention) => mention
                ? <Tag color="geekblue">{mention}</Tag>
                : <Text type="secondary">—</Text>
        },
        {
            title: 'Décision',
            dataIndex: 'decision',
            key: 'decision',
            render: (decision) => {
                if (!decision) return <Tag color="default">Non publiée</Tag>;
                return (
                    <Tag color={decision === 'admis' ? 'success' : 'error'}>
                        {decision === 'admis' ? '✅ Admis(e)' : '❌ Recalé(e)'}
                    </Tag>
                );
            }
        },
    ];

    if (loading) return (
        <div style={{ textAlign: 'center', padding: 80 }}>
            <Spin size="large" />
        </div>
    );

    return (
        <div>
            <Title level={3} style={{ marginBottom: 24 }}>
                <TrophyOutlined style={{ marginRight: 8, color: '#faad14' }} />
                Mes Résultats d'Examens
            </Title>

            {resultats.length === 0 ? (
                <Card>
                    <Empty
                        description="Aucun résultat d'examen disponible pour le moment"
                        style={{ padding: 40 }}
                    />
                </Card>
            ) : (
                <Card>
                    <TableResponsive
                        columns={colonnes}
                        dataSource={resultats}
                        rowKey="id"
                        loading={loading}
                    />
                </Card>
            )}
        </div>
    );
}