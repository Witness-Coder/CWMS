
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const useLogin = () => {

    const [showPassword, setShowPassword] = useState(false);

    const [loginData, setLoginData] = useState({
        email: '',
        password: '',
    });

    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (event) => {
        const { name, value } = event.target;

        setLoginData((currentData) => ({
            ...currentData,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');
        setIsLoading(true);

        try {
            const response = await fetch(
                'http://localhost:8080/cwms/auth/login',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(loginData),
                }
            );

            const data = await response.json();

            console.log('Login data:', data);

            if (!response.ok) {
                setError(data.message || 'Wrong email or password.');
                return;
            }

            if (data.token) {

                localStorage.setItem('token', data.token);
                localStorage.setItem('email', data.email);
                localStorage.setItem('role', data.role);

                if (data.role === 'MANAGER') {
                    navigate('/manager/dashboard');

                } else if (data.role === 'RECEPTION') {
                    navigate('/reception/dashboard');

                } else {
                    setError('Unknown user role.');
                }

            } else {
                setError('Login successful but token was not received.');
            }

        } catch (err) {
            console.error('Login request error:', err);
            setError(`Failed to Connect: ${err.message}`);

        } finally {
            setIsLoading(false);
        }
    };

    return {
        showPassword,
        setShowPassword,
        loginData,
        error,
        isLoading,
        handleChange,
        handleSubmit
    };
};
