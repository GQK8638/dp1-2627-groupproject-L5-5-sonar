import '../App.css';
import '../static/css/home/home.css';
import logoCluedo from '../static/images/Cluedo_logo.png';

import { Link } from 'react-router-dom';
import { FaSignInAlt, FaUser, FaUsers } from 'react-icons/fa';
import useAuth from '../hooks/useAuth';

export default function Home() {
    const { jwt } = useAuth();
    const isAuthenticated = Boolean(jwt);

    return (
        <div className="home-page-container">
            <div className="home-menu">
                <img className="home-logo" src={logoCluedo} alt="Cluedo" />

                            {isAuthenticated ? (
                    <div className="home-actions-wrapper">
                        <Link
                            to="/user-hub"
                            className="home-side-btn home-side-left"
                            aria-label="Perfil e historial de partidas"
                            title="Perfil e historial de partidas"
                        >
                            <div className="home-side-icon-box">
                                <FaUser className="home-side-icon" aria-hidden="true" />
                            </div>
                            <span className="home-side-text">Perfil</span>
                        </Link>

                        <div className="hero-div">
                            <Link to="/create-game">
                                <button className="create-game-btn">
                                    Crear una partida
                                </button>
                            </Link>
                            <Link to="/join-game">
                                <button className="create-game-btn join-game-btn">
                                    Unirse a una partida
                                </button>
                            </Link>
                        </div>

                        <Link
                            to="/social-hub"
                            className="home-side-btn home-side-right"
                            aria-label="Usuarios y lista de partidas"
                            title="Usuarios y lista de partidas"
                        >
                            <div className="home-side-icon-box">
                                <FaUsers className="home-side-icon" aria-hidden="true" />
                            </div>
                            <span className="home-side-text">Social</span>
                        </Link>
                    </div>
                ) : (
                    <div className="hero-div home-login-only-hero">
                        <Link to="/login" style={{ textDecoration: 'none', width: 'min(100%, 440px)' }}>
                            <button className="create-game-btn home-login-main-btn" aria-label="Iniciar sesión">
                                <FaSignInAlt aria-hidden="true" style={{ marginRight: '0.6rem' }} /> Iniciar sesión
                            </button>
                        </Link>
                        <p className="home-register-hint">
                            ¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link>
                        </p>
                    </div>
                )}
            </div>
        </div>
                        );
}
