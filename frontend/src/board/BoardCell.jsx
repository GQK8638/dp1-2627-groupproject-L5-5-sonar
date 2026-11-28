import CellPieces from './CellPieces';

/**
 * Una casilla del tablero. Recibe ya calculado su estado visual
 * (alcanzable, atenuada, seleccionada...) y pinta las fichas que contiene.
 */
export default function BoardCell({
    cell,
    state,
    showIds,
    characterPieces,
    weapons,
    activeTurn,
    animatingPlayer,
    secondsLeft,
    onClick,
    onHoverGroup,
}) {
    const {
        isSelected,
        isInRoom,
        isReachable,
        isCellInReachableRoom,
        isDimmed,
        isHallwayReachable,
        isGroupHovered,
        edgeClasses,
    } = state;

    const typeClass = cell.type ? `cell-${cell.type.toLowerCase().replace('_', '-')}` : '';
    const cellStyle = cell.texture
        ? { backgroundImage: `url(${cell.texture})` }
        : undefined;
    const hasPlayers = characterPieces.length > 0;
    const hasActivePlayer = characterPieces.some((p) => p.isPlayer && p.id === activeTurn?.player?.id);
    const isReachableDestination = isHallwayReachable || isCellInReachableRoom;

    return (
        <button
            id={`cell-${cell.id}`}
            data-cell-id={cell.id}
            data-x={cell.x}
            data-y={cell.y}
            data-row={cell.row}
            data-col={cell.col}
            data-type={cell.type || 'EMPTY'}
            data-group={cell.group || ''}
            type="button"
            className={`board-cell ${typeClass} ${isInRoom ? 'is-in-room' : ''} ${isSelected ? 'selected' : ''} ${isReachable ? 'is-reachable' : ''} ${isCellInReachableRoom ? `is-room-reachable${edgeClasses}` : ''} ${isDimmed ? 'is-dimmed' : ''} ${isGroupHovered ? 'group-hovered' : ''} ${cell.texture ? 'has-texture' : ''} ${hasPlayers ? 'has-players' : ''} ${hasActivePlayer ? 'has-active-player' : ''}`}
            style={cellStyle}
            onClick={() => onClick(cell)}
            onMouseEnter={() => {
                if (cell.group) onHoverGroup(cell.group);
            }}
            onMouseLeave={() => onHoverGroup(null)}
            title={`Casilla #${cell.id} (x: ${cell.x}, y: ${cell.y})${cell.group ? ` [Sala: ${cell.group}]` : ''}${isReachableDestination ? ' · Destino alcanzable' : ''}`}
            aria-label={`Casilla ${cell.id}, columna ${cell.x}, fila ${cell.y}${isReachableDestination ? ', destino alcanzable' : ''}`}
        >
            {showIds && <span className="cell-id-label">{cell.displayId}</span>}
            {!isInRoom && isReachable && <span className="reachable-step-indicator" aria-hidden="true" />}
            <CellPieces
                characterPieces={characterPieces}
                weapons={weapons}
                activeTurn={activeTurn}
                animatingPlayer={animatingPlayer}
                secondsLeft={secondsLeft}
            />
        </button>
    );
}
