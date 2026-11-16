import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaArrowLeft, FaListAlt, FaUsers } from "react-icons/fa";
import PlayerDirectory from "../community/PlayerDirectory";
import ActiveGamesAdmin from "../admin/games/ActiveGamesAdmin";
import "./hub.css";

export default function SocialHub() {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialTab = searchParams.get("tab") === "games" ? "games" : "users";
    const [activeTab, setActiveTab] = useState(initialTab);

    function handleTabChange(tab) {
        setActiveTab(tab);
        setSearchParams({ tab });
    }

    return (
        <main className="hub-page">
            <header className="hub-nav-header">
                <Link to="/" className="hub-back-btn" aria-label="Volver al menú principal">
                    <FaArrowLeft aria-hidden="true" /> Menú principal
                </Link>

                <nav className="hub-tabs-container" aria-label="Secciones de comunidad" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        id="tab-users"
                        aria-controls="panel-users"
                        aria-selected={activeTab === "users"}
                        className={`hub-tab-btn ${activeTab === "users" ? "active" : ""}`}
                        onClick={() => handleTabChange("users")}
                    >
                        <FaUsers aria-hidden="true" /> Usuarios
                    </button>
                    <button
                        type="button"
                        role="tab"
                        id="tab-games"
                        aria-controls="panel-games"
                        aria-selected={activeTab === "games"}
                        className={`hub-tab-btn ${activeTab === "games" ? "active" : ""}`}
                        onClick={() => handleTabChange("games")}
                    >
                        <FaListAlt aria-hidden="true" /> Lista de partidas
                    </button>
                </nav>
            </header>

            <div className="hub-content">
                {activeTab === "users" ? (
                    <div id="panel-users" role="tabpanel" aria-labelledby="tab-users">
                        <PlayerDirectory />
                    </div>
                ) : (
                    <div id="panel-games" role="tabpanel" aria-labelledby="tab-games">
                        <ActiveGamesAdmin />
                    </div>
                )}
            </div>
        </main>
    );
}
