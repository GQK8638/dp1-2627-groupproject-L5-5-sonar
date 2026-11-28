/**
 * Barra superior del tablero: botón de menú, código de la sala,
 * acceso rápido al pasadizo secreto y alternador de IDs de casilla.
 */
export default function BoardTopBar({
    gameCode,
    showIds,
    onToggleIds,
    onToggleSidebar,
    canUsePassage,
    onSecretPassage,
    isUsingPassage,
    currentRoomName,
    destinationName,
}) {
    return (
        <header className="board-margin-top">
            <div className="top-bar-left">
                <button
                    type="button"
                    className="top-icon-btn"
                    aria-label="Menú principal"
                    title="Menú"
                    onClick={onToggleSidebar}
                >
                    <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>☰</span>
                    <span>Menú</span>
                </button>
                <span className="board-subtitle">Mansión</span>
                {gameCode && (
                    <span className="board-room-code-badge" title="Código de la sala">
                        Código: <strong>{gameCode}</strong>
                    </span>
                )}
            </div>

            <div className="top-bar-center">
                {canUsePassage && onSecretPassage && (
                    <button
                        type="button"
                        className="board-top-passage-btn"
                        onClick={onSecretPassage}
                        disabled={isUsingPassage}
                        title={`Entrar por el pasadizo secreto de ${currentRoomName} hacia ${destinationName}`}
                    >
                        <span className="passage-badge-icon">🚪</span>
                        <span>Entrar por el pasadizo a <strong>{destinationName}</strong></span>
                    </button>
                )}
            </div>

            <div className="top-bar-right">
                <button
                    className={`top-icon-btn toggle-ids-btn ${showIds ? 'active' : ''}`}
                    onClick={onToggleIds}
                    title="Alternar visualización de ID en las casillas"
                >
                    <span>{showIds ? 'Ocultar IDs' : 'Ver IDs'}</span>
                </button>
            </div>
        </header>
    );
}
