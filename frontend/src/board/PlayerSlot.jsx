import { CHARACTER_CLASSES, CHARACTER_NAMES } from '../game/gameConstants';
import PlayerDiceArea from './PlayerDiceArea';

const TOTAL_TURN_DURATION = 60;
const RING_RADIUS = 24.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const LEFT_POSITIONS = ['one', 'six', 'five'];

/** Anillo SVG alrededor del avatar que se va completando con el tiempo del turno. */
function TurnTimerRing({ secondsLeft, isWarning }) {
    const currentSeconds = Math.max(0, Math.min(TOTAL_TURN_DURATION, secondsLeft));
    const ringProgress = (TOTAL_TURN_DURATION - currentSeconds) / TOTAL_TURN_DURATION;
    const ringOffset = RING_CIRCUMFERENCE * (1 - ringProgress);

    return (
        <svg
            className={`player-avatar-ring-svg ${isWarning ? 'is-warning' : ''}`}
            viewBox="0 0 54 54"
            aria-label="Progreso del tiempo de turno"
        >
            <circle
                className="player-avatar-ring-track"
                cx="27"
                cy="27"
                r={RING_RADIUS}
            />
            <circle
                className="player-avatar-ring-progress"
                cx="27"
                cy="27"
                r={RING_RADIUS}
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={ringOffset}
            />
        </svg>
    );
}

/**
 * Tarjeta de un jugador en los márgenes del tablero: avatar con temporizador,
 * nombre, orden de turno, zona de dados/acciones y acceso a la libreta.
 */
export default function PlayerSlot({
    player,
    position,
    currentUsername,
    isInitialRollPhase,
    activeTurn,
    secondsLeft,
    onNotebookOpen,
    ...diceAreaProps
}) {
    if (!player) return null;

    const isMe = Boolean(currentUsername && player.user?.username === currentUsername);
    const hasActiveTurn = Boolean(activeTurn?.player?.id);
    const isActiveTurn = activeTurn?.player?.id === player.id;
    const isDimmed = hasActiveTurn && !isActiveTurn;
    const isTurnWarning = isActiveTurn && secondsLeft !== null && secondsLeft <= 10;
    const isLeftMargin = LEFT_POSITIONS.includes(position);
    const characterKey = String(player.character ?? '').toUpperCase();
    const characterName = CHARACTER_NAMES[characterKey] ?? player.character;

    return (
        <div
            className={`player-slot-wrapper ${isMe ? 'is-user-slot-wrapper' : ''} ${isLeftMargin ? 'is-left-slot' : 'is-right-slot'}`}
        >
            <div
                className={`player-slot-placeholder player-slot-${position} ${isActiveTurn ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''} ${isTurnWarning ? 'is-warning' : ''} ${isMe ? 'is-current-user' : ''}`}
                title={player.user?.username || 'Jugador'}
                data-testid={`player-slot-${position}`}
                data-player-id={player.id}
            >
                <div className="player-slot-content">
                    <div className={`player-avatar-wrapper ${isActiveTurn ? 'has-active-turn' : ''}`}>
                        {isActiveTurn && secondsLeft !== null && (
                            <TurnTimerRing secondsLeft={secondsLeft} isWarning={isTurnWarning} />
                        )}
                        <div
                            className={`player-avatar-circle ${CHARACTER_CLASSES[characterKey] ?? ''}`}
                            title={characterName}
                            aria-label={characterName}
                        />
                    </div>
                    <div className="player-slot-info">
                        <span className="player-slot-name">
                            {player.user?.username || 'Jugador'}
                            {isMe && ' (Tú)'}
                        </span>
                        {player.turnOrder && !isInitialRollPhase && (
                            <span className="player-turn-order">Turno #{player.turnOrder}</span>
                        )}
                    </div>
                </div>

                <PlayerDiceArea
                    {...diceAreaProps}
                    player={player}
                    isMe={isMe}
                    isActiveTurn={isActiveTurn}
                    isInitialRollPhase={isInitialRollPhase}
                    activeTurn={activeTurn}
                    secondsLeft={secondsLeft}
                />
            </div>
            {isMe && onNotebookOpen && (
                <button
                    type="button"
                    className="user-notebook-attached-btn"
                    onClick={onNotebookOpen}
                    title="Abrir libreta de anotaciones"
                    aria-label="Abrir libreta de investigación"
                >
                    <span className="notebook-btn-icon">📖</span>
                    <span className="notebook-btn-label">Libreta</span>
                </button>
            )}
        </div>
    );
}
