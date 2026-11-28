import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaEdit } from 'react-icons/fa';
import logoCluedo from '../static/images/Cluedo_logo.png';
import './estilos.css';
import LobbyInvitations from './LobbyInvitations';
import useAuth from '../hooks/useAuth';
import api from '../services/api';
import { CHARACTER_NAMES, CHARACTER_CLASSES } from './gameConstants';

const getErrorMessage = (error, fallback) =>
    typeof error.response?.data?.message === 'string'
        ? error.response.data.message
        : typeof error.response?.data === 'string' ? error.response.data : fallback;

const toLobbyView = (game) => ({
    ...game,
    players: (game.players ?? []).map((player) => {
        const character = String(player.character ?? '').toUpperCase();
        return {
            ...player,
            name: player.user?.username ?? 'Jugador',
            character: CHARACTER_NAMES[character] ?? character,
            colorClass: CHARACTER_CLASSES[character] ?? '',
            isHost: player.user?.id === game.host?.id,
        };
    }),
});

const REFRESH_INTERVAL = 2000;
const isGameStarted = (status) => String(status ?? '').toUpperCase() === 'STARTED';

export default function Lobby() {
    const { gameCode } = useParams();
    const navigate = useNavigate();
    const { username } = useAuth();
    const [lobby, setLobby] = useState(null);
    const [error, setError] = useState('');
    const [starting, setStarting] = useState(false);
    const [isEditingName, setIsEditingName] = useState(false);
    const [editedName, setEditedName] = useState('');
    const [renaming, setRenaming] = useState(false);
    const [renameError, setRenameError] = useState('');

    const refreshLobby = useCallback(async () => {
        try {
            const response = await api.get(`/games/${encodeURIComponent(gameCode)}`);
            const game = response.data;
            if (isGameStarted(game.status)) {
                navigate(`/game/play/${encodeURIComponent(gameCode)}`);
                return;
            }
            setLobby(toLobbyView(game));
            setError('');
        } catch (loadError) {
            setError(getErrorMessage(loadError, 'No se ha podido cargar la sala de espera.'));
        }
    }, [gameCode, navigate]);

    useEffect(() => {
        refreshLobby();

        const intervalId = window.setInterval(refreshLobby, REFRESH_INTERVAL);
        return () => {
            window.clearInterval(intervalId);
        };
    }, [refreshLobby]);

    const handleStartGame = async () => {
        try {
            setStarting(true);
            setError('');
            await api.post(`/games/${encodeURIComponent(gameCode)}/start`);
            navigate(`/game/play/${encodeURIComponent(gameCode)}`);
        } catch (startError) {
            setError(getErrorMessage(startError, 'No se ha podido iniciar la partida.'));
            setStarting(false);
        }
    };

    const kickPlayer = async (player) => {
        const confirmed = window.confirm(`¿Expulsar a ${player.name} de la sala?`);
        if (!confirmed) return;

        try {
            const response = await api.delete(`/games/${encodeURIComponent(gameCode)}/players/${player.id}`);
            setLobby(toLobbyView(response.data));
            setError('');
        } catch (kickError) {
            setError(getErrorMessage(kickError, 'No se ha podido expulsar al jugador.'));
        }
    };

    if (error && !lobby) {
        return (
            <main className="create-game-page lobby-page">
                <div className="create-game-card lobby-card lobby-error" role="alert">
                    <h1>No se ha podido cargar la sala</h1>
                    <p>{error}</p>
                    <button className="btn-cancel" onClick={() => navigate('/join-game')}>
                        Volver
                    </button>
                </div>
            </main>
        );
    }

    if (!lobby) {
        return <main className="create-game-page lobby-page"><p className="lobby-loading">Cargando sala de espera...</p></main>;
    }

    const isHost = Boolean(username) && (lobby.host?.username === username
        || lobby.players.some((player) => player.isHost && player.name === username));
    return (
        <main className="create-game-page lobby-page">
            <div className="lobby-brand">
                <img src={logoCluedo} alt="Cluedo" />
            </div>

            <section className="create-game-card lobby-card" aria-labelledby="lobby-title">
                <header className="lobby-header">
                    <div>
                        <p className="lobby-eyebrow">SALA DE ESPERA</p>
                        {isEditingName ? (
                            <form
                                className="lobby-edit-name-form"
                                onSubmit={async (e) => {
                                    e.preventDefault();
                                    const trimmed = editedName.trim();
                                    if (trimmed.length < 3 || trimmed.length > 40) {
                                        setRenameError('El nombre debe tener entre 3 y 40 caracteres.');
                                        return;
                                    }
                                    try {
                                        setRenaming(true);
                                        setRenameError('');
                                        const res = await api.put(`/games/${encodeURIComponent(gameCode)}/name`, {
                                            name: trimmed,
                                            version: lobby.version,
                                        });
                                        setLobby((prev) => ({
                                            ...prev,
                                            name: res.data.name,
                                            version: res.data.version,
                                        }));
                                        setIsEditingName(false);
                                    } catch (err) {
                                        const status = err.response?.status;
                                        if (status === 409) {
                                            setRenameError('¡Conflicto concurrente! Otro jugador ha modificado el nombre a la vez. Actualizando...');
                                            await refreshLobby();
                                            setTimeout(() => setIsEditingName(false), 2000);
                                        } else {
                                            setRenameError(getErrorMessage(err, 'No se ha podido cambiar el nombre de la sala.'));
                                        }
                                    } finally {
                                        setRenaming(false);
                                    }
                                }}
                            >
                                <input
                                    type="text"
                                    className="lobby-edit-name-input"
                                    value={editedName}
                                    onChange={(e) => setEditedName(e.target.value)}
                                    minLength={3}
                                    maxLength={40}
                                    required
                                    autoFocus
                                    disabled={renaming}
                                    aria-label="Nuevo nombre de la sala"
                                />
                                <div className="lobby-edit-name-actions">
                                    <button type="submit" className="lobby-edit-name-save" disabled={renaming}>
                                        {renaming ? 'Guardando...' : 'Guardar'}
                                    </button>
                                    <button
                                        type="button"
                                        className="lobby-edit-name-cancel"
                                        onClick={() => {
                                            setIsEditingName(false);
                                            setRenameError('');
                                        }}
                                        disabled={renaming}
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="lobby-title-wrap">
                                <h1 id="lobby-title">{lobby.name}</h1>
                                <button
                                    type="button"
                                    className="lobby-edit-name-btn"
                                    onClick={() => {
                                        setEditedName(lobby.name);
                                        setIsEditingName(true);
                                        setRenameError('');
                                    }}
                                    title="Cambiar nombre de la sala"
                                    aria-label="Cambiar nombre de la sala"
                                >
                                    <FaEdit aria-hidden="true" />
                                    <span>Editar</span>
                                </button>
                            </div>
                        )}
                        {renameError && <p className="lobby-rename-error" role="alert">{renameError}</p>}
                        <p className="lobby-code">Código de partida: <strong>{gameCode}</strong></p>
                    </div>
                    <div className="lobby-capacity" aria-label={`${lobby.players.length} de ${lobby.maxPlayers} jugadores`}>
                        <strong>{lobby.players.length}/{lobby.maxPlayers}</strong>
                        <span>jugadores</span>
                        {isHost && lobby.status === 'WAITING' && (
                            <LobbyInvitations key={gameCode} gameCode={gameCode} players={lobby.players}
                                full={lobby.players.length >= lobby.maxPlayers} />
                        )}
                    </div>
                </header>

                <div className="lobby-divider" />

                <div className="lobby-content">
                    <div className="lobby-section-heading">
                        <h2>Jugadores conectados</h2>
                        <span>Actualización automática</span>
                    </div>
                    <div className="lobby-players">
                        {lobby.players.map((player) => (
                            <article className="lobby-player-card" key={player.id}>
                                <div className={`lobby-player-avatar ${player.colorClass}`} aria-hidden="true">
                                    {player.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="lobby-player-info">
                                    <h3>{player.name}</h3>
                                    <p>{player.character}</p>
                                </div>
                                {player.isHost && <span className="lobby-host-badge">Anfitrión</span>}
                                {isHost && !player.isHost && (
                                    <button
                                        type="button"
                                        className="lobby-host-badge lobby-kick-button"
                                        onClick={() => kickPlayer(player)}
                                    >
                                        Expulsar
                                    </button>
                                )}
                            </article>
                        ))}
                    </div>
                </div>

                <footer className="lobby-actions">
                    {isHost ? (
                        <>
                            {lobby.players.length < 2 && (
                                <p className="lobby-status">
                                    Se necesitan al menos 2 jugadores para poder iniciar la partida.
                                </p>
                            )}
                            <button
                                className="btn-create lobby-start-button"
                                onClick={handleStartGame}
                                disabled={lobby.players.length < 2 || starting}
                            >
                                {starting ? 'Iniciando partida...' : 'Iniciar partida'}
                            </button>
                        </>
                    ) : (
                        <p className="lobby-waiting-message">Esperando al anfitrión...</p>
                    )}
                    {error && <p className="lobby-inline-error" role="alert">{error}</p>}
                </footer>
            </section>
        </main>
    );
}
