import { useNavigate } from 'react-router-dom';
import './Home.css';

function Home() {
    const navigate = useNavigate();

    return (
        <div className="home-container">
            <div className="banner">
                <h1 className="banner-title">
                    Thúy Liễu xin chào <span className="smile">😊</span>
                </h1>
                <p className="banner-subtitle">Chào mừng bạn đến với ứng dụng của chúng tôi</p>
            </div>

            <div className="button-group">
                <button
                    className="btn btn-login"
                    onClick={() => navigate('/login')}
                >
                    Đăng Nhập
                </button>
                <button
                    className="btn btn-signup"
                    onClick={() => navigate('/signup')}
                >
                    Đăng Ký
                </button>
            </div>
        </div>
    );
}

export default Home;
