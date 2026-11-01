import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import api from '../services/api';
import Board from '../board/Board';
import InvestigationNotebook from './InvestigationNotebook';
import './gameplay.css';
import './estilos.css';

import {
    CHARACTER_NAMES,
    CHARACTER_CLASSES,
    getCardImage,
    getCardDisplayName,
    getCardTypeName,
    getCardClass,
} from './gameConstants';

const getErrorMessage = (error, fallback) =>
    typeof error.response?.data?.message === 'string'
        ? error.response.data.message
        : typeof error.response?.data === 'string' ? error.response.data : fallback;

const REFRESH_INTERVAL = 2000;

export default function GamePlay() {
    const { gameCode } = useParams();
    const navigate = useNavigate();
    const { username } = useAuth();
    const [gameState, setGameState] = useState(null);
    const [error, setError] = useState('');
    const [rolling, setRolling] = useState(false);
    const [finishingTurn, setFinishingTurn] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(null);
    const [notebookOpen, setNotebookOpen] = useState(false);
    const [solutionNoticeOpen, setSolutionNoticeOpen] = useState(false);
    const hasShownSolutionNotice = useRef(false);

    const fetchGameState = useCallback(async () => {
        try {
            const response = await api.get(`/games/${encodeURIComponent(gameCode)}`);
            setGameState(response.data);
            if (response.data.solutionSaved && !hasShownSolutionNotice.current) {
                hasShownSolutionNotice.current = true;
                setSolutionNoticeOpen(true);
            }
            setError('');
        } catch (fetchError) {
            setError(getErrorMessage(fetchError, 'No se ha podido cargar el estado de la partida.'));
        }
    }, [gameCode]);

    const rollInitialDice = async () => {
        try {
            setRolling(true);
            setError('');
            await api.post(`/games/${encodeURIComponent(gameCode)}/turns/initial-roll`);
            await fetchGameState();
        } catch (rollError) {
            setError(getErrorMessage(rollError, 'No se ha podido realizar la tirada inicial.'));
        } finally {
            setRolling(false);
        }
    };

    const rollTurnDice = async () => {
        if (!gameState?.activeTurn?.id) return;
        try {
            setRolling(true);
            setError('');
            await api.post(`/turns/${gameState.activeTurn.id}/roll`);
            await fetchGameState();
        } catch (rollError) {
            setError(getErrorMessage(rollError, 'No se ha podido lanzar los dados.'));
        } finally {
            setRolling(false);
        }
    };

    const finishCurrentTurn = async () => {
        if (!gameState?.activeTurn?.id) return;
        try {
            setFinishingTurn(true);
            setError('');
            await api.post(`/turns/${gameState.activeTurn.id}/finish`);
            await fetchGameState();
        } catch (finishError) {
            setError(getErrorMessage(finishError, 'No se ha podido finalizar el turno.'));
        } finally {
            setFinishingTurn(false);
        }
    };

    useEffect(() => {
        const expiresAt = gameState?.activeTurn?.expiresAt;
        if (!expiresAt || gameState?.activeTurn?.status !== 'ACTIVE') {
            setSecondsLeft(null);
            return;
        }

        const calculateRemaining = () => {
            const expiryMs = new Date(expiresAt).getTime();
            const diff = Math.max(0, Math.ceil((expiryMs - Date.now()) / 1000));
            return diff;
        };

        setSecondsLeft(calculateRemaining());

        const timerId = window.setInterval(() => {
            const remaining = calculateRemaining();
            setSecondsLeft(remaining);
            if (remaining === 0) {
                fetchGameState();
            }
        }, 1000);

        return () => {
            window.clearInterval(timerId);
        };
    }, [gameState?.activeTurn?.id, gameState?.activeTurn?.expiresAt, gameState?.activeTurn?.status, fetchGameState]);

    useEffect(() => {
        fetchGameState();

        const intervalId = window.setInterval(fetchGameState, REFRESH_INTERVAL);
        return () => {
            window.clearInterval(intervalId);
        };
    }, [fetchGameState]);

    if (error && !gameState) {
        return (
            <main className="gameplay-page gameplay-error-container">
                <div className="gameplay-error-card" role="alert">
                    <h1>Error de conexión</h1>
                    <p>{error}</p>
                    <button className="btn-cancel" onClick={() => navigate('/')}>
                        Volver al inicio
                    </button>
                </div>
            </main>
        );
    }

    if (!gameState) {
        return (
            <main className="gameplay-page gameplay-loading-container">
                <div className="gameplay-loading-spinner" aria-hidden="true" />
                <p>Cargando partida...</p>
            </main>
        );
    }

    const players = gameState.players || [];
    const activePlayer = gameState.activeTurn?.player;
    const playersWaitingForInitialRoll = players.filter((player) => player.initialDiceResult == null);
    const isInitialRoll = playersWaitingForInitialRoll.length > 0;
    const myPlayer = players.find((p) => p.user?.username === username);
    const canRollInitial = isInitialRoll && myPlayer && myPlayer.initialDiceResult == null;
    const isMyTurn = activePlayer?.user?.username === username;
    const myHand = gameState.myHand || [];
    const faceUpCards = gameState.faceUpCards || [];

    return (
        <div className="gameplay-page">
            {solutionNoticeOpen && gameState.solutionSaved && (
                <div className="solution-notice-backdrop" role="presentation">
                    <section className="solution-notice" role="dialog" aria-modal="true" aria-labelledby="solution-notice-title">
                        <div className="solution-envelope" aria-hidden="true">
                            <div className="solution-envelope-flap" />
                            <span className="solution-envelope-seal">◆</span>
                            <span className="solution-envelope-stamp">CONFIDENCIAL</span>
                        </div>
                        <p className="solution-notice-eyebrow">SOBRE CONFIDENCIAL</p>
                        <h2 id="solution-notice-title">La solución ya está guardada</h2>
                        <p>Se ha elegido una carta de sospechoso, una de arma y una de habitación. El sobre permanecerá cerrado hasta la acusación.</p>
                        <p className="solution-notice-deal">El resto de cartas ya se ha repartido entre los jugadores.</p>
                        <button className="gameplay-roll-button" onClick={() => setSolutionNoticeOpen(false)}>
                            Ver tablero
                        </button>
                    </section>
                </div>
            )}
            <header className="gameplay-topbar">
                <div className="gameplay-topbar-info">
                    <h1>{gameState.name}</h1>
                    <span className="gameplay-code-badge">
                        Código: <strong>{gameCode}</strong>
                    </span>
                </div>

                <div className={`gameplay-turn-badge ${isMyTurn ? 'gameplay-turn-active' : ''}`}>
                    {activePlayer ? (
                        <>
                            <span>
                                Turno #{gameState.activeTurn?.turnNumber}: <strong>{activePlayer.user?.username}</strong> ({CHARACTER_NAMES[activePlayer.character] || activePlayer.character}){isMyTurn ? ' (Tú)' : ''}
                            </span>
                            {secondsLeft !== null && (
                                <span className={`gameplay-timer-badge ${secondsLeft <= 10 ? 'is-warning' : ''}`} title="Tiempo restante del turno">
                                    <strong>{secondsLeft}s</strong>
                                </span>
                            )}
                        </>
                    ) : (
                        <span>Ronda inicial: tirada de dados</span>
                    )}
                </div>

                <button className="btn-cancel" onClick={() => navigate('/')}>
                    Salir al menú
                </button>
            </header>

            <main className="gameplay-main">
                <section className="gameplay-board-section" aria-label="Tablero de juego">
                    <Board
                        boxes={gameState.board?.boxes || []}
                        players={gameState.players || []}
                        weapons={gameState.weaponTokens || []}
                        activeTurn={gameState.activeTurn}
                        cols={gameState.board?.width || 21}
                        rows={gameState.board?.height || 19}
                        currentUsername={username}
                        onNotebookOpen={() => setNotebookOpen(true)}
                        onInitialRoll={rollInitialDice}
                        isRollingInitial={rolling}
                        secondsLeft={secondsLeft}
                    />
                </section>

                <InvestigationNotebook
                    gameCode={gameCode}
                    username={username}
                    myHand={myHand}
                    isOpen={notebookOpen}
                    onClose={() => setNotebookOpen(false)}
                />

                <section className="gameplay-roll-panel" aria-live="polite">
                    {isInitialRoll ? (
                        <>
                            <strong>Ronda inicial · Determinando primer turno</strong>
                            {canRollInitial ? (
                                <>
                                    <span>Lanza los dados para competir por el primer turno:</span>
                                    <button className="gameplay-roll-button" onClick={rollInitialDice} disabled={rolling}>
                                        {rolling ? 'Lanzando...' : '🎲 Pulse para tirar los dados'}
                                    </button>
                                </>
                            ) : myPlayer?.initialDiceResult != null ? (
                                <span>Tu resultado: <b>{myPlayer.initialDiceResult}</b>. Esperando al resto de jugadores...</span>
                            ) : (
                                <span>Esperando tiradas de los jugadores...</span>
                            )}
                        </>
                    ) : (
                        <>
                            <div className="gameplay-turn-header">
                                <strong>{isMyTurn ? '¡Es tu turno!' : `Turno de ${activePlayer?.user?.username || '...'}`}</strong>
                                {secondsLeft !== null && (
                                    <div className={`gameplay-countdown-display ${secondsLeft <= 10 ? 'is-warning' : ''}`} role="timer" aria-live="polite">
                                        <span className="gameplay-countdown-icon">⏱️</span>
                                        <span className="gameplay-countdown-text">
                                            Tiempo restante: <strong>{secondsLeft}s</strong>
                                        </span>
                                    </div>
                                )}
                            </div>
                            <button className="gameplay-roll-button" onClick={rollTurnDice} disabled={!isMyTurn || rolling || gameState.activeTurn?.diceResult != null}>
                                {rolling ? 'Lanzando...' : gameState.activeTurn?.diceResult != null ? `Resultado: ${gameState.activeTurn.diceResult}` : '🎲 Lanzar dados'}
                            </button>
                            {isMyTurn && gameState.activeTurn?.diceResult != null && (
                                <button className="gameplay-finish-turn-button" onClick={finishCurrentTurn} disabled={finishingTurn}>
                                    {finishingTurn ? 'Finalizando...' : 'Finalizar turno'}
                                </button>
                            )}
                            {isMyTurn && !rolling && gameState.activeTurn?.diceResult == null && (
                                <span className="gameplay-roll-hint">Pulsa para tirar los dados antes de que se agote el tiempo.</span>
                            )}
                        </>
                    )}
                    {error && <span className="gameplay-inline-error" role="alert">{error}</span>}
                </section>

                <section className="gameplay-bottom-panel">
                    <article className="gameplay-panel-card">
                        <h2>
                            <span>Jugadores</span>
                            <span className="gameplay-panel-badge">{players.length}/{gameState.maxPlayers}</span>
                        </h2>
                        <div className="gameplay-players-list">
                            {players.map((player) => {
                                const character = String(player.character ?? '').toUpperCase();
                                const isCurrentTurn = activePlayer?.id === player.id;
                                const isInactiveTurn = Boolean(activePlayer?.id) && !isCurrentTurn;
                                const isMe = player.user?.username === username;

                                return (
                                    <div
                                        key={player.id}
                                        className={`gameplay-player-item ${isCurrentTurn ? 'is-current-turn' : ''} ${isInactiveTurn ? 'is-inactive-turn' : ''} ${isMe ? 'is-me' : ''}`}
                                    >
                                        <div
                                            className={`gameplay-player-token ${CHARACTER_CLASSES[character] ?? ''}`}
                                            title={CHARACTER_NAMES[character] ?? character}
                                            aria-label={CHARACTER_NAMES[character] ?? character}
                                        />
                                        <div className="gameplay-player-details">
                                            <span className="gameplay-player-username">
                                                {player.user?.username} {isMe && '(Tú)'}
                                            </span>
                                            <span className="gameplay-player-character">
                                                {CHARACTER_NAMES[character] ?? character}
                                            </span>
                                        </div>
                                        {isCurrentTurn && <span className="gameplay-panel-badge">Turno</span>}
                                    </div>
                                );
                            })}
                        </div>
                    </article>

                    <article className="gameplay-panel-card">
                        <h2>
                            <span>Mi Mano</span>
                            <span className="gameplay-panel-badge">{myHand.length} cartas</span>
                        </h2>
                        <div className="gameplay-cards-container">
                            {myHand.length === 0 ? (
                                <p className="gameplay-empty-cards">No tienes cartas asignadas.</p>
                            ) : (
                                <div className="gameplay-cards-grid">
                                    {myHand.map((card) => (
                                        <div
                                            key={`hand-${card.id}`}
                                            className={`gameplay-card-item ${getCardClass(card)}`}
                                        >
                                            <span className="gameplay-card-type-tag">{getCardTypeName(card)}</span>
                                            {getCardImage(card) && (
                                                <img
                                                    className="gameplay-card-image"
                                                    src={getCardImage(card)}
                                                    alt={getCardDisplayName(card)}
                                                />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {faceUpCards.length > 0 && (
                                <div className="gameplay-face-up-section">
                                    <h2>
                                        <span>Cartas Boca Arriba (Mesa)</span>
                                        <span className="gameplay-panel-badge">{faceUpCards.length}</span>
                                    </h2>
                                    <div className="gameplay-cards-grid">
                                        {faceUpCards.map((card) => (
                                            <div
                                                key={`faceup-${card.id}`}
                                                className={`gameplay-card-item ${getCardClass(card)}`}
                                            >
                                                <span className="gameplay-card-type-tag">{getCardTypeName(card)}</span>
                                                {getCardImage(card) && (
                                                    <img
                                                        className="gameplay-card-image"
                                                        src={getCardImage(card)}
                                                        alt={getCardDisplayName(card)}
                                                    />
                                                )}
                                                <strong className="gameplay-card-name">{getCardDisplayName(card)}</strong>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </article>
                </section>
            </main>
        </div>
    );
}
