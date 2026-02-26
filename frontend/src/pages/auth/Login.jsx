import { useState } from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const { Title } = Typography;

function redirectParRole(role, navigate) {
    const routes = {
        super_admin: '/ecoles',
        directeur:   '/dashboard',
        educateur:   '/dashboard',
        secretaire:  '/dashboard',
        professeur:  '/mes-classes',
        etudiant:    '/mon-bulletin',
    };
    navigate(routes[role] || '/dashboard');
}

export default function Login() {
    const [loading, setLoading] = useState(false);
    const { login }  = useAuth();
    const navigate   = useNavigate();

    const onFinish = async (values) => {
        setLoading(true);
        try {
            const response = await api.post('/login', {
                identifiant: values.identifiant,
                password:    values.password,
            });

            const { token, user, role, premiere_connexion } = response.data;

            login(token, { ...user, role });

            message.success('Connexion réussie !');

            if (premiere_connexion) {
                navigate('/changer-mot-de-passe');
            } else {
                redirectParRole(role, navigate);
            }

        } catch (error) {
            message.error(error.response?.data?.message || 'Erreur de connexion');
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
            background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)'
        }}>
            <Card style={{ width: 400, borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <Title level={2} style={{ color: '#1890ff', marginBottom: 4 }}>
                        EduGest
                    </Title>
                    <p style={{ color: '#666' }}>Plateforme de gestion scolaire</p>
                </div>

                <Form onFinish={onFinish} layout="vertical" size="large">
                    <Form.Item
                        name="identifiant"
                        rules={[{ required: true, message: 'Entrez votre email ou matricule' }]}
                    >
                        <Input
                            prefix={<UserOutlined />}
                            placeholder="Email ou Matricule"
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[{ required: true, message: 'Entrez votre mot de passe' }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Mot de passe"
                        />
                    </Form.Item>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={loading}
                            block
                            style={{ height: 48, borderRadius: 8 }}
                        >
                            Se connecter
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
}