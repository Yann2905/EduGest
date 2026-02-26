import { useState } from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const { Title, Text } = Typography;

export default function ChangerMotDePasse() {
    const [loading, setLoading] = useState(false);
    const { user, login, token } = useAuth();
    const navigate = useNavigate();

    const onFinish = async (values) => {
        setLoading(true);
        try {
            await api.post('/changer-mot-de-passe', {
                ancien_password:               values.ancien_password,
                nouveau_password:              values.nouveau_password,
                nouveau_password_confirmation: values.nouveau_password_confirmation,
            });

            message.success('Mot de passe changé avec succès !');

            const userMisAJour = { ...user, premiere_connexion: false };
            login(token, userMisAJour);

            const routes = {
                directeur:  '/dashboard',
                educateur:  '/dashboard',
                secretaire: '/dashboard',
                professeur: '/dashboard',
                etudiant:   '/dashboard',
            };
            navigate(routes[user?.role] || '/dashboard');

        } catch (e) {
            const errors = e.response?.data?.errors;
            if (errors) {
                Object.values(errors).forEach(err => message.error(err[0]));
            } else {
                message.error(e.response?.data?.message || 'Erreur lors du changement');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
            padding: '16px',       // padding sur mobile
        }}>
            <Card
                style={{
                    width: '100%',
                    maxWidth: 420,   // jamais plus large que 420px
                    borderRadius: 12,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                }}
                bodyStyle={{ padding: '24px' }}  // padding interne réduit
            >
                {/* En-tête compact */}
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                    <div style={{
                        width: 56,
                        height: 56,
                        borderRadius: '50%',
                        background: '#e6f4ff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 12px',
                    }}>
                        <LockOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                    </div>
                    <Title level={4} style={{ margin: 0 }}>
                        Changement de mot de passe
                    </Title>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                        Bonjour {user?.prenom}, changez votre mot de passe pour continuer.
                    </Text>
                </div>

                {/* Formulaire compact */}
                <Form onFinish={onFinish} layout="vertical" size="middle">
                    <Form.Item
                        name="ancien_password"
                        label="Mot de passe actuel"
                        style={{ marginBottom: 12 }}
                        rules={[{ required: true, message: 'Champ obligatoire' }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined style={{ color: '#bbb' }} />}
                            placeholder="Mot de passe actuel"
                        />
                    </Form.Item>

                    <Form.Item
                        name="nouveau_password"
                        label="Nouveau mot de passe"
                        style={{ marginBottom: 12 }}
                        rules={[
                            { required: true, message: 'Champ obligatoire' },
                            { min: 8, message: 'Minimum 8 caractères' }
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined style={{ color: '#bbb' }} />}
                            placeholder="Nouveau mot de passe"
                        />
                    </Form.Item>

                    <Form.Item
                        name="nouveau_password_confirmation"
                        label="Confirmer le mot de passe"
                        style={{ marginBottom: 20 }}
                        dependencies={['nouveau_password']}
                        rules={[
                            { required: true, message: 'Champ obligatoire' },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue('nouveau_password') === value) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject('Les mots de passe ne correspondent pas');
                                },
                            }),
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined style={{ color: '#bbb' }} />}
                            placeholder="Confirmer le mot de passe"
                        />
                    </Form.Item>

                    <Form.Item style={{ marginBottom: 0 }}>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={loading}
                            block
                            style={{ height: 44, borderRadius: 8 }}
                        >
                            Changer le mot de passe
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
}