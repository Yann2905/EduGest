import { useState, useEffect } from 'react';
import {
    Select, Typography, Card, Tag,
    message, Row, Col, Empty, Spin
} from 'antd';
import api from '../../api/axios';
import TableResponsive from '../../components/TableResponsive';

const { Title, Text } = Typography;
const { Option } = Select;

export default function MesNotes() {
    const [notes, setNotes]               = useState([]);
    const [periodes, setPeriodes]         = useState([]);
    const [loading, setLoading]           = useState(false);
    const [selectedPeriode, setSelectedPeriode] = useState(null);

    useEffect(() => {
        chargerPeriodes();
    }, []);

    useEffect(() => {
        if (selectedPeriode) chargerNotes();
    }, [selectedPeriode]);

    const chargerPeriodes = async () => {
        try {
            const res = await api.get('/periodes');
            setPeriodes(res.data.periodes || res.data);
        } catch (e) {}
    };

    const chargerNotes = async () => {
        setLoading(true);
        try {
            const res = await api.get('/mes-notes', {
                params: { periode_id: selectedPeriode }
            });
            setNotes(res.data.notes || res.data);
        } catch (e) {
            message.error('Erreur lors du chargement des notes');
        } finally {
            setLoading(false);
        }
    };

    const getNoteColor = (note) => {
        if (note >= 14) return 'success';
        if (note >= 10) return 'processing';
        if (note >= 8)  return 'warning';
        return 'error';
    };

    const colonnes = [
        {
            title: 'Matière',
            key: 'matiere',
            render: (_, r) => <strong>{r.matiere?.nom}</strong>
        },
        {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (type) => (
                <Tag color={type === 'devoir' ? 'orange' : 'cyan'}>
                    {type === 'devoir' ? 'Devoir' : 'Examen'}
                </Tag>
            )
        },
        {
            title: 'Note',
            dataIndex: 'note',
            key: 'note',
            render: (note) => (
                <Tag
                    color={getNoteColor(note)}
                    style={{ fontSize: 14, fontWeight: 'bold' }}
                >
                    {note}/20
                </Tag>
            )
        },
        {
            title: 'Période',
            key: 'periode',
            render: (_, r) => (
                <Tag color="purple">{r.periode?.nom}</Tag>
            )
        },
    ];

    return (
        <div>
            <Title level={3} style={{ marginBottom: 24 }}>Mes Notes</Title>

            <Card style={{ marginBottom: 16 }}>
                <Select
                    placeholder="Choisir une période"
                    style={{ width: '100%', maxWidth: 400 }}
                    onChange={setSelectedPeriode}
                    value={selectedPeriode}
                >
                    {periodes.map(p => (
                        <Option key={p.id} value={p.id}>{p.nom}</Option>
                    ))}
                </Select>
            </Card>

            {!selectedPeriode ? (
                <Card>
                    <Empty
                        description="Sélectionnez une période pour voir vos notes"
                        style={{ padding: 40 }}
                    />
                </Card>
            ) : loading ? (
                <Card>
                    <div style={{ textAlign: 'center', padding: 40 }}>
                        <Spin size="large" />
                    </div>
                </Card>
            ) : (
                <Card>
                    <TableResponsive
                        columns={colonnes}
                        dataSource={notes}
                        rowKey="id"
                        loading={loading}
                    />
                </Card>
            )}
        </div>
    );
}