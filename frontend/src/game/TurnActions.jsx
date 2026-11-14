
const SECRET_PASSAGES = {
    KITCHEN: { targetRoom: 'GARAGE', targetName: 'Garaje' },
    GARAGE: { targetRoom: 'KITCHEN', targetName: 'Cocina' },
    BEDROOM: { targetRoom: 'LOUNGE', targetName: 'Salón' },
    LOUNGE: { targetRoom: 'BEDROOM', targetName: 'Dormitorio' },
};

export default function TurnActions({
    isInitialRoll,
    canRollInitial,
    myInitialDiceResult,
    isMyTurn,
    activePlayerName,
    currentRoom,
    activeTurn,
    rolling,
    isMoving,
    isUsingPassage,
    finishingTurn,
    isHypothesisPending,
    reachableBoxCount,
    secondsLeft,
    error,
    onRollInitial,
    onRollTurn,
    onSecretPassage,
    onFinishTurn,
    children,
}) {
    const passage = currentRoom ? SECRET_PASSAGES[currentRoom] : null;
    const showPassage = isMyTurn && passage && !activeTurn?.hasMoved && activeTurn?.diceResult == null;

    return (
        <section className="gameplay-roll-panel" aria-live="polite">
            {isInitialRoll ? (
                <>
                    <strong>Ronda inicial · Determinando primer turno</strong>
                    {canRollInitial ? (
                        <span>Lanza los dados en tu ficha para competir por el primer turno.</span>
                    ) : myInitialDiceResult != null ? (
                        <span>Tu resultado: <b>{myInitialDiceResult}</b>. Esperando al resto de jugadores...</span>
                    ) : (
                        <span>Esperando tiradas de los jugadores...</span>
                    )}
                </>
            ) : (
                <>
                    <div className="gameplay-turn-header">
                        <strong>{isMyTurn ? '¡Es tu turno!' : `Turno de ${activePlayerName || '...'}`}</strong>
                        {secondsLeft !== null && (
                            <div className={`gameplay-countdown-display ${secondsLeft <= 10 ? 'is-warning' : ''}`} role="timer" aria-live="polite">
                                <span className="gameplay-countdown-icon">⏱️</span>
                                <span className="gameplay-countdown-text">
                                    Tiempo restante: <strong>{secondsLeft}s</strong>
                                </span>
                            </div>
                        )}
                    </div>
                    {showPassage && (
                        <button
                            type="button"
                            className="gameplay-secret-passage-button"
                            onClick={onSecretPassage}
                            disabled={isUsingPassage || rolling || isMoving}
                            title={`Usar pasadizo secreto a ${passage.targetName}`}
                        >
                            {isUsingPassage ? 'Entrando al pasadizo...' : `Pasadizo secreto a ${passage.targetName}`}
                        </button>
                    )}
                    {isMyTurn && !rolling && activeTurn?.diceResult == null && !activeTurn?.hasMoved && (
                        <div className="gameplay-turn-roll-action">
                            <button
                                type="button"
                                className="gameplay-roll-button"
                                onClick={onRollTurn}
                                disabled={rolling || isMoving}
                            >
                                🎲 Lanzar dados
                            </button>
                            <span className="gameplay-roll-hint">Lanza los dados para iniciar tu turno.</span>
                        </div>
                    )}
                    {isMyTurn && activeTurn?.diceResult != null && !activeTurn?.hasMoved && reachableBoxCount > 0 && (
                        <span className="gameplay-roll-hint">
                            {currentRoom && currentRoom !== 'CENTER'
                                ? `Has obtenido un ${activeTurn.diceResult}. Puedes formular una hipótesis o seleccionar una casilla iluminada para moverte.`
                                : 'Selecciona una casilla iluminada para confirmar tu movimiento.'}
                        </span>
                    )}
                    {isMyTurn && (activeTurn?.diceResult != null || activeTurn?.hasMoved) && (
                        <button
                            className="gameplay-finish-turn-button"
                            onClick={onFinishTurn}
                            disabled={finishingTurn || isHypothesisPending}
                            title={isHypothesisPending ? 'Debes esperar a que se resuelva la hipótesis para finalizar el turno' : 'Finalizar turno'}
                        >
                            {finishingTurn ? 'Finalizando...' : 'Finalizar turno'}
                        </button>
                    )}
                    {isMyTurn && isHypothesisPending && (
                        <span className="gameplay-roll-hint">Esperando a que se resuelva la hipótesis para poder finalizar el turno.</span>
                    )}
                    {children}
                </>
            )}
            {error && <span className="gameplay-inline-error" role="alert">{error}</span>}
        </section>
    );
}
