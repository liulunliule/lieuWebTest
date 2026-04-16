import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiLogOut, FiEye, FiEyeOff } from 'react-icons/fi';
import { fetchSkills, updateUser } from '../services/api';
import './Profile.css';

function Profile() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [formData, setFormData] = useState({});
    const [passwordData, setPasswordData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [skillsOptions, setSkillsOptions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isChangingEmail, setIsChangingEmail] = useState(false);
    const [emailPassword, setEmailPassword] = useState('');
    const [showEmailPassword, setShowEmailPassword] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            try {
                const currentUser = JSON.parse(localStorage.getItem('currentUser'));
                if (!currentUser) {
                    navigate('/login');
                    return;
                }
                setUser(currentUser);
                setFormData(currentUser);

                // Fetch skills từ API
                const skills = await fetchSkills();
                setSkillsOptions(skills);
            } catch (err) {
                console.error('Lỗi khi tải dữ liệu:', err);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [navigate]);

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

    const handleNameBlur = () => {
        if (!formData.name || formData.name.trim() === '') {
            setError('Tên không được để trống');
        } else {
            setError('');
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        if (!formData.name || formData.gender === null) {
            const msg = 'Vui lòng điền đầy đủ thông tin';
            setError(msg);
            toast.error(msg);
            setIsSubmitting(false);
            return;
        }

        // Kiểm tra nếu email thay đổi thì phải xác nhận bằng mật khẩu
        if (formData.email !== user.email) {
            if (!emailPassword) {
                const msg = 'Vui lòng nhập mật khẩu để xác nhận đổi email';
                setError(msg);
                toast.error(msg);
                setIsSubmitting(false);
                return;
            }
            if (emailPassword !== user.password) {
                const msg = 'Mật khẩu không chính xác';
                setError(msg);
                toast.error(msg);
                setIsSubmitting(false);
                return;
            }
        }

        try {
            // Cập nhật API
            const updatedUser = await updateUser(user.id, formData);

            // Cập nhật localStorage
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            setUser(updatedUser);
            setIsEditing(false);
            setEmailPassword('');
            setShowEmailPassword(false);
            toast.success('Cập nhật thông tin thành công!');
        } catch (err) {
            const msg = 'Lỗi khi cập nhật: ' + (err.message || 'Vui lòng thử lại');
            setError(msg);
            toast.error(msg);
            console.error('Update error:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('currentUser');
        toast.info('Đã đăng xuất');
        navigate('/');
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        const { oldPassword, newPassword, confirmPassword } = passwordData;

        if (!oldPassword || !newPassword || !confirmPassword) {
            const msg = 'Vui lòng điền đầy đủ thông tin';
            setError(msg);
            toast.error(msg);
            setIsSubmitting(false);
            return;
        }

        if (oldPassword !== user.password) {
            const msg = 'Mật khẩu cũ không chính xác';
            setError(msg);
            toast.error(msg);
            setIsSubmitting(false);
            return;
        }

        if (newPassword.length < 6) {
            const msg = 'Mật khẩu mới phải có ít nhất 6 ký tự';
            setError(msg);
            toast.error(msg);
            setIsSubmitting(false);
            return;
        }

        if (newPassword !== confirmPassword) {
            const msg = 'Mật khẩu mới và xác nhận mật khẩu không khớp';
            setError(msg);
            toast.error(msg);
            setIsSubmitting(false);
            return;
        }

        try {
            // Cập nhật mật khẩu
            const updatedUser = await updateUser(user.id, { ...user, password: newPassword });

            // Cập nhật localStorage
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            setUser(updatedUser);
            setIsChangingPassword(false);
            setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
            toast.success('Thay đổi mật khẩu thành công!');
        } catch (err) {
            const msg = 'Lỗi khi thay đổi mật khẩu: ' + (err.message || 'Vui lòng thử lại');
            setError(msg);
            toast.error(msg);
            console.error('Change password error:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!user) {
        return <div className="loading">Đang tải...</div>;
    }

    const getSkillsLabel = (skillsArray) => {
        if (!skillsArray || skillsArray.length === 0) return '-';
        return skillsArray.map(skill => {
            const option = skillsOptions.find(o => o.id === skill);
            return option?.name || option?.label || skill;
        }).join(', ');
    };

    const getGenderLabel = (gender) => {
        if (gender === true) return 'Nam';
        if (gender === false) return 'Nữ';
        return '-';
    };

    return (
        <div className="profile-container">
            <button className="btn-back-home" onClick={() => navigate('/')} title="Về trang chủ">
                <FiArrowLeft size={24} />
            </button>
            <button className="btn-logout-top" onClick={handleLogout} title="Đăng xuất">
                <FiLogOut size={24} />
            </button>
            <div className="profile-card">
                <div className="profile-header">
                    <h2>Thông Tin Cá Nhân</h2>
                    {!isEditing && !isChangingPassword && (
                        <button className="btn-edit" onClick={() => setIsEditing(true)}>
                            ✏️ Chỉnh Sửa
                        </button>
                    )}
                </div>

                {error && <div className="error-message">{error}</div>}

                {!isEditing && !isChangingPassword ? (
                    <div className="profile-view">
                        <div className="profile-item">
                            <label>Tên Đầy Đủ:</label>
                            <p>{user.name}</p>
                        </div>

                        <div className="profile-item">
                            <label>Email:</label>
                            <p>{user.email}</p>
                        </div>

                        <div className="profile-item">
                            <label>Giới Tính:</label>
                            <p>{getGenderLabel(user.gender)}</p>
                        </div>

                        <div className="profile-item">
                            <label>Kỹ Năng:</label>
                            <p>{getSkillsLabel(user.skills)}</p>
                        </div>

                        <button className="btn-change-password" onClick={() => setIsChangingPassword(true)}>
                            🔐 Thay Đổi Mật Khẩu
                        </button>
                    </div>
                ) : isChangingPassword ? (
                    <form onSubmit={handleChangePassword} className="password-form">
                        <h3>Thay Đổi Mật Khẩu</h3>

                        <div className="form-group">
                            <label htmlFor="oldPassword">Mật Khẩu Cũ:</label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showOldPassword ? 'text' : 'password'}
                                    id="oldPassword"
                                    value={passwordData.oldPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                                    placeholder="Nhập mật khẩu cũ"
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowOldPassword(!showOldPassword)}
                                >
                                    {showOldPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                                </button>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="newPassword">Mật Khẩu Mới:</label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showNewPassword ? 'text' : 'password'}
                                    id="newPassword"
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                >
                                    {showNewPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                                </button>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword">Xác Nhận Mật Khẩu Mới:</label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    id="confirmPassword"
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                    placeholder="Nhập lại mật khẩu mới"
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

                        <div className="button-group">
                            <button
                                type="submit"
                                className="btn-submit"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Đang xử lý...' : 'Cập Nhật Mật Khẩu'}
                            </button>
                            <button
                                type="button"
                                className="btn-cancel"
                                onClick={() => {
                                    setIsChangingPassword(false);
                                    setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
                                    setError('');
                                }}
                            >
                                Hủy
                            </button>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleUpdate} className="profile-edit">
                        <div className="form-group">
                            <label htmlFor="name">Tên Đầy Đủ:</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                onBlur={handleNameBlur}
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
                                placeholder="Nhập email"
                            />
                            {formData.email !== user.email && (
                                <div style={{ marginTop: '8px', padding: '10px', backgroundColor: '#fff3cd', borderRadius: '4px', fontSize: '13px', color: '#856404' }}>
                                    ⚠️ Để đổi email, bạn phải nhập mật khẩu hiện tại để xác nhận
                                </div>
                            )}
                        </div>

                        {formData.email !== user.email && (
                            <div className="form-group">
                                <label htmlFor="emailPassword">Mật Khẩu Xác Nhận:</label>
                                <div className="password-input-wrapper">
                                    <input
                                        type={showEmailPassword ? 'text' : 'password'}
                                        id="emailPassword"
                                        value={emailPassword}
                                        onChange={(e) => setEmailPassword(e.target.value)}
                                        placeholder="Nhập mật khẩu để xác nhận"
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowEmailPassword(!showEmailPassword)}
                                    >
                                        {showEmailPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="gender">Giới Tính:</label>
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

                        <div className="button-group">
                            <button
                                type="submit"
                                className="btn-submit"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Đang xử lý...' : 'Lưu Thay Đổi'}
                            </button>
                            <button
                                type="button"
                                className="btn-cancel"
                                onClick={() => {
                                    setIsEditing(false);
                                    setFormData(user);
                                    setEmailPassword('');
                                    setShowEmailPassword(false);
                                    setError('');
                                }}
                            >
                                Hủy
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

export default Profile;
