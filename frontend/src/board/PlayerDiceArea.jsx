import DiceDisplay from './DiceDisplay';

function RollDiceButton({ onClick, disabled, isRolling }) {
    return (
        <button
            type="button"
            className="player-dice-action-btn"
            onClick={onClick}
            disabled={disabled}
            title="Pulse para tirar los dados"
        >
            <img src="/images/dice.svg" alt="Dados" className="player-dice-img" />
            <span className="player-dice-action-text">
                {isRolling ? 'Lanzando...' : 'Pulse para tirar los dados'}
            </span>
        </button>
    );
}

function WaitingForRoll() {
    return (
        <div className="player-dice-waiting">
            <img src="/images/dice.svg" alt="Dados" className="player-dice-img-small" />
            <span className="player-dice-waiting-text">Esperando tirada...</span>
        </div>
    );
}

/**
 * Zona inferior de la tarjeta de un jugador. Tiene tres variantes:
 * tirada inicial, turno activo (dados, temporizador y acciones) o
 * simplemente los dados de su última tirada.
 */
export default function PlayerDiceArea({
    player,
    isMe,
    isActiveTurn,
    isInitialRollPhase,
    activeTurn,
    secondsLeft,
    onInitialRoll,
    isRollingInitial,
    onRollTurn,
    isRollingTurn,
    isMoving,
    canUsePassage,
    onSecretPassage,
    isUsingPassage,
    destinationName,
    onFinishTurn,
    isFinishingTurn,
    isHypothesisPending,
}) {
    if (isInitialRollPhase) {
        const hasRolledInitial = player.initialDiceResult != null;
        return (
            <div className="player-slot-dice-area">
                {isMe && !hasRolledInitial ? (
                    <RollDiceButton onClick={onInitialRoll} disabled={isRollingInitial} isRolling={isRollingInitial} />
                ) : hasRolledInitial ? (
                    <div className="player-dice-result-container">
                        <DiceDisplay player={player} activeTurn={activeTurn} />
                        <span className="player-dice-total">Total: {player.initialDiceResult}</span>
                    </div>
                ) : (
                    <WaitingForRoll />
                )}
            </div>
        );
    }

    if (!isActiveTurn) {
        return (
            <div className="player-slot-turn-area">
                <DiceDisplay player={player} activeTurn={activeTurn} />
            </div>
        );
    }

    const hasRolledTurn = Boolean(activeTurn?.diceResult != null || activeTurn?.hasMoved);

    return (
        <div className="player-slot-dice-area">
            {!hasRolledTurn ? (
                isMe ? (
                    <RollDiceButton onClick={onRollTurn} disabled={isRollingTurn || isMoving} isRolling={isRollingTurn} />
                ) : (
                    <WaitingForRoll />
                )
            ) : (
                <div className="player-dice-result-container">
                    <DiceDisplay player={player} activeTurn={activeTurn} />
                    {activeTurn?.diceResult != null && (
                        <span className="player-dice-total">Total: {activeTurn.diceResult}</span>
                    )}
                </div>
            )}
            {secondsLeft !== null && (
                <span className={`player-slot-timer ${secondsLeft <= 10 ? 'is-warning' : ''}`} title="Tiempo restante del turno">
                    {secondsLeft}s
                </span>
            )}
            {isMe && canUsePassage && onSecretPassage && (
                <button
                    type="button"
                    className="player-slot-passage-btn"
                    onClick={onSecretPassage}
                    disabled={isUsingPassage}
                    title={`Entrar por el pasadizo secreto hacia ${destinationName}`}
                >
                    {isUsingPassage ? 'Entrando...' : `🚪 Pasadizo a ${destinationName}`}
                </button>
            )}
            {isMe && onFinishTurn && (
                <button
                    type="button"
                    className="player-slot-finish-turn-btn"
                    onClick={onFinishTurn}
                    disabled={isFinishingTurn || isHypothesisPending}
                    title={isHypothesisPending ? 'Debes esperar a que se resuelva la hipótesis para finalizar el turno' : 'Finalizar turno'}
                >
                    {isFinishingTurn ? 'Finalizando...' : 'Finalizar turno'}
                </button>
            )}
        </div>
    );
}
