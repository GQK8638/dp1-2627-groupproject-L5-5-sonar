import React from 'react';
import { CHARACTER_NAMES } from './gameConstants';

export default function GamePlayTopBar({
    gameName,
    gameCode,
    activePlayer,
    activeTurn,
    isMyTurn,
    secondsLeft,
    onExit,
}) {
    return (
        <header className="gameplay-topbar">
            <div className="gameplay-topbar-info">
                <h1>{gameName}</h1>
                <span className="gameplay-code-badge">
                    Código: <strong>{gameCode}</strong>
                </span>
            </div>

            <div className={`gameplay-turn-badge ${isMyTurn ? 'gameplay-turn-active' : ''}`}>
                {activePlayer ? (
                    <>
                        <span>
                            Turno #{activeTurn?.turnNumber}: <strong>{activePlayer.user?.username}</strong> ({CHARACTER_NAMES[activePlayer.character] || activePlayer.character}){isMyTurn ? ' (Tú)' : ''}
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

            <button className="btn-cancel" onClick={onExit}>
                Salir al menú
            </button>
        </header>
    );
}
