import { Link, useSearchParams } from "react-router-dom";
import { FaArrowLeft, FaHistory, FaTrophy, FaUser } from "react-icons/fa";
import Profile from "../profile/Profile";
import GameHistory from "../game/GameHistory";
import AchievementCatalog from "../achievement/AchievementCatalog";
import useAuth from "../hooks/useAuth";
import { PLAYER } from "../constants/authorityConstants";
import "./hub.css";

export default function UserHub() {
    const [searchParams, setSearchParams] = useSearchParams();
    const { roles } = useAuth();
    const isPlayer = roles.includes(PLAYER);
    const tab = searchParams.get("tab");
    const activeTab = tab === "history" || (tab === "achievements" && isPlayer) ? tab : "profile";

    return (
        <main className="hub-page">
            <header className="hub-nav-header">
                <Link to="/" className="hub-back-btn" aria-label="Volver al menú principal">
                    <FaArrowLeft aria-hidden="true" /> Menú principal
                </Link>

                <nav className="hub-tabs-container" aria-label="Secciones de usuario" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        id="tab-profile"
                        aria-controls="panel-profile"
                        aria-selected={activeTab === "profile"}
                        className={`hub-tab-btn ${activeTab === "profile" ? "active" : ""}`}
                        onClick={() => setSearchParams({ tab: "profile" })}
                    >
                        <FaUser aria-hidden="true" /> Perfil
                    </button>
                    <button
                        type="button"
                        role="tab"
                        id="tab-history"
                        aria-controls="panel-history"
                        aria-selected={activeTab === "history"}
                        className={`hub-tab-btn ${activeTab === "history" ? "active" : ""}`}
                        onClick={() => setSearchParams({ tab: "history" })}
                    >
                        <FaHistory aria-hidden="true" /> Historial de partidas
                    </button>
                    {isPlayer && (
                        <button
                            type="button"
                            role="tab"
                            id="tab-achievements"
                            aria-controls="panel-achievements"
                            aria-selected={activeTab === "achievements"}
                            className={`hub-tab-btn ${activeTab === "achievements" ? "active" : ""}`}
                            onClick={() => setSearchParams({ tab: "achievements" })}
                        >
                            <FaTrophy aria-hidden="true" /> Logros
                        </button>
                    )}
                </nav>
            </header>

            <div className="hub-content">
                {activeTab === "profile" && (
                    <div id="panel-profile" role="tabpanel" aria-labelledby="tab-profile">
                        <Profile />
                    </div>
                )}
                {activeTab === "history" && (
                    <div id="panel-history" role="tabpanel" aria-labelledby="tab-history">
                        <GameHistory />
                    </div>
                )}
                {activeTab === "achievements" && (
                    <div id="panel-achievements" role="tabpanel" aria-labelledby="tab-achievements">
                        <AchievementCatalog />
                    </div>
                )}
            </div>
        </main>
    );
}
