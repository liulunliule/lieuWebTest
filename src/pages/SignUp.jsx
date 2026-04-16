import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiEye, FiEyeOff, FiArrowLeft } from 'react-icons/fi';
import { fetchSkills, fetchUsers, createUser } from '../services/api';
import './SignUp.css';

function SignUp() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        gender: null,
        skills: []
    });
    const [error, setError] = useState('');
    const [skillsOptions, setSkillsOptions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        const loadSkills = async () => {
            try {
                const skills = await fetchSkills();
                setSkillsOptions(skills);
            } catch (err) {
                console.error('Lỗi khi tải danh sách kỹ năng:', err);
            } finally {
                setIsLoading(false);
            }
        };
        loadSkills();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSkillChange = (skillId) => {
        setFormData(prev => {
            const newSkills = prev.skills.includes(skillId)
                ? prev.skills.filter(s => s !== skillId)
                : [...prev.skills, skillId];
            return { ...prev, skills: newSkills };
        });
    };

    const handleSignUp = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        const { name, email, password, confirmPassword, gender, skills } = formData;

        if (!name || !email || !password || !confirmPassword || gender === null) {
            setError('Vui lòng điền đầy đủ thông tin');
            toast.error('Vui lòng điền đầy đủ thông tin');
            setIsSubmitting(false);
            return;
        }

        if (!email.includes('@')) {
            setError('Email không hợp lệ');
            toast.error('Email không hợp lệ');
            setIsSubmitting(false);
            return;
        }

        if (password.length < 6) {
            setError('Mật khẩu phải có ít nhất 6 ký tự');
            toast.error('Mật khẩu phải có ít nhất 6 ký tự');
            setIsSubmitting(false);
            return;
        }

        if (password !== confirmPassword) {
            setError('Mật khẩu và xác nhận mật khẩu không khớp');
            toast.error('Mật khẩu và xác nhận mật khẩu không khớp');
            setIsSubmitting(false);
            return;
        }

        try {
            // Kiểm tra email đã tồn tại từ API
            const users = await fetchUsers();
            if (users.find(u => u.email === email)) {
                const errorMsg = 'Email này đã được đăng ký';
                setError(errorMsg);
                toast.error(errorMsg);
                setIsSubmitting(false);
                return;
            }

            // Tạo tài khoản mới
            const newUser = {
                name,
                email,
                password,
                gender,
                skills: skills.length === 0 ? ['chưa thêm kỹ năng'] : skills,
                createdAt: new Date().toLocaleDateString('vi-VN')
            };

            const createdUser = await createUser(newUser);

            // Lưu thông tin người dùng hiện tại vào localStorage
            localStorage.setItem('currentUser', JSON.stringify(createdUser));

            // Hiển thị toast thành công
            toast.success('Đăng ký thành công! Chuyển về trang chủ...');

            // Redirect về home sau 2 giây
            setTimeout(() => {
                navigate('/');
            }, 2000);
        } catch (err) {
            const errorMessage = 'Lỗi khi đăng ký: ' + (err.message || 'Vui lòng thử lại');
            setError(errorMessage);
            toast.error(errorMessage);
            console.error('SignUp error:', err);
            setIsSubmitting(false);
        }
    };

    return (
        <div className="signup-container">
            <button className="btn-back-home" onClick={() => navigate('/')} title="Về trang chủ">
                <FiArrowLeft size={24} />
            </button>
            <div className="signup-card">
                <h2>Đăng Ký Tài Khoản</h2>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSignUp}>
                    <div className="form-group">
                        <label htmlFor="name">Tên Đầy Đủ:</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="Nhập tên của bạn"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email:</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="Nhập email của bạn"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Mật Khẩu:</label>
                        <div className="password-input-wrapper">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleInputChange}
                                placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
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

                    <div className="form-group">
                        <label htmlFor="confirmPassword">Xác Nhận Mật Khẩu:</label>
                        <div className="password-input-wrapper">
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                id="confirmPassword"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleInputChange}
                                placeholder="Nhập lại mật khẩu"
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                {showConfirmPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Giới Tính:</label>
                        <div className="radio-group">
                            <div className="radio-item">
                                <input
                                    type="radio"
                                    id="gender-male"
                                    name="gender"
                                    checked={formData.gender === true}
                                    onChange={() => setFormData(prev => ({ ...prev, gender: true }))}
                                />
                                <label htmlFor="gender-male">Nam</label>
                            </div>
                            <div className="radio-item">
                                <input
                                    type="radio"
                                    id="gender-female"
                                    name="gender"
                                    checked={formData.gender === false}
                                    onChange={() => setFormData(prev => ({ ...prev, gender: false }))}
                                />
                                <label htmlFor="gender-female">Nữ</label>
                            </div>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Kỹ Năng:</label>
                        {isLoading ? (
                            <p style={{ textAlign: 'center', color: '#999' }}>Đang tải danh sách kỹ năng...</p>
                        ) : (
                            <div className="checkbox-group">
                                {skillsOptions.map(option => (
                                    <div key={option.id} className="checkbox-item">
                                        <input
                                            type="checkbox"
                                            id={option.id}
                                            checked={formData.skills.includes(option.id)}
                                            onChange={() => handleSkillChange(option.id)}
                                        />
                                        <label htmlFor={option.id}>{option.name || option.label}</label>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="btn-submit"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Đang xử lý...' : 'Đăng Ký'}
                    </button>
                </form>

                <p className="login-link">
                    Đã có tài khoản? <span onClick={() => navigate('/login')}>Đăng nhập ngay</span>
                </p>
            </div>
        </div>
    );
}

export default SignUp;
