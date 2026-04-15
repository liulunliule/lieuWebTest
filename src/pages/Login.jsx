import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiEye, FiEyeOff, FiArrowLeft } from 'react-icons/fi';
import { fetchUsers } from '../services/api';
import './Login.css';

function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        if (!email || !password) {
            const msg = 'Vui lòng điền đầy đủ thông tin';
            setError(msg);
            toast.error(msg);
            setIsLoading(false);
            return;
        }

        if (!email.includes('@')) {
            const msg = 'Email không hợp lệ';
            setError(msg);
            toast.error(msg);
            setIsLoading(false);
            return;
        }

        try {
            // Lấy dữ liệu người dùng từ API
            const users = await fetchUsers();
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                // Lưu thông tin người dùng hiện tại
                localStorage.setItem('currentUser', JSON.stringify(user));
                toast.success('Đăng nhập thành công!');
                navigate('/profile');
            } else {
                const msg = 'Email hoặc mật khẩu không chính xác';
                setError(msg);
                toast.error(msg);
            }
        } catch (err) {
            const msg = 'Lỗi khi đăng nhập: ' + (err.message || 'Vui lòng thử lại');
            setError(msg);
            toast.error(msg);
            console.error('Login error:', err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            <button className="btn-back-home" onClick={() => navigate('/')} title="Về trang chủ">
                <FiArrowLeft size={24} />
            </button>
            <div className="login-card">
                <h2>Đăng Nhập</h2>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label htmlFor="email">Email:</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Nhập email của bạn"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Mật Khẩu:</label>
                        <div className="password-input-wrapper">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Nhập mật khẩu của bạn"
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn-submit"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Đang xử lý...' : 'Đăng Nhập'}
                    </button>
                </form>

                <p className="signup-link">
                    Chưa có tài khoản? <span onClick={() => navigate('/signup')}>Đăng ký ngay</span>
                </p>
            </div>
        </div>
    );
}

export default Login;
