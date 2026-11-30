import BoardHand from './BoardHand';

/**
 * Barra inferior del tablero: mano del jugador y acceso al pasadizo secreto.
 */
export default function BoardBottomBar({
    myHand,
    myBonusCards,
    canUsePassage,
    onSecretPassage,
    isUsingPassage,
    currentRoomName,
    destinationName,
}) {
    return (
        <footer className="board-margin-bottom">
            <div className="bottom-bar-center">
                <BoardHand myHand={myHand} myBonusCards={myBonusCards} />
            </div>

            <div className="bottom-bar-right">
                {canUsePassage && onSecretPassage && (
                    <button
                        type="button"
                        className="board-bottom-passage-btn"
                        onClick={onSecretPassage}
                        disabled={isUsingPassage}
                        title={`Entrar por el pasadizo secreto de ${currentRoomName} hacia ${destinationName}`}
                    >
                        <span>🚪 Pasadizo a <strong>{destinationName}</strong></span>
                    </button>
                )}
            </div>
        </footer>
    );
}
