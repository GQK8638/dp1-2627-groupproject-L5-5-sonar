import BoardHand from './BoardHand';

/** Indicador con la casilla seleccionada (o una pista si no hay ninguna). */
function CellInfoBadge({ selectedCell }) {
    if (!selectedCell) {
        return (
            <div className="cell-info-badge" style={{ opacity: 0.7 }}>
                Haz clic en cualquier casilla para ver su ID y coordenadas
            </div>
        );
    }
    return (
        <div className="cell-info-badge" role="status">
            Casilla seleccionada: <strong>ID #{selectedCell.id}</strong>
            {selectedCell.group ? ` · Sala: ${selectedCell.group}` : ''}
        </div>
    );
}

/**
 * Barra inferior del tablero: información de la casilla seleccionada,
 * mano del jugador y acceso al pasadizo secreto.
 */
export default function BoardBottomBar({
    selectedCell,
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
            <div className="bottom-bar-left">
                <CellInfoBadge selectedCell={selectedCell} />
            </div>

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
