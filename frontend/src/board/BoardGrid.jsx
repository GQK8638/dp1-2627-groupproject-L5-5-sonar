import { useMemo, useState } from 'react';
import { getGroupNameByCellId, UNCLICKABLE_CELL_IDS } from './boardRooms';
import BoardCell from './BoardCell';

const isOnCell = (box, cell) => (
    box?.x != null && box?.y != null
        ? box.x === cell.x && box.y === cell.y
        : box?.id != null && box.id === cell.id
);

/** Clases de borde para dibujar el contorno de una sala alcanzable. */
function getRoomEdgeClasses(cell, cellCoordMap) {
    const groupName = cell.group;
    const neighbors = {
        top: cellCoordMap.get(`${cell.x},${cell.y - 1}`),
        bottom: cellCoordMap.get(`${cell.x},${cell.y + 1}`),
        left: cellCoordMap.get(`${cell.x - 1},${cell.y}`),
        right: cellCoordMap.get(`${cell.x + 1},${cell.y}`),
    };
    return Object.entries(neighbors)
        .filter(([, neighbor]) => !neighbor || neighbor.group !== groupName)
        .map(([side]) => ` edge-${side}`)
        .join('');
}

/**
 * Cuadrícula del tablero: calcula el estado visual de cada casilla
 * (destinos alcanzables, sala actual, resaltado al pasar el ratón)
 * y reparte las fichas de personajes y armas entre las casillas.
 */
export default function BoardGrid({
    cols,
    rows,
    width,
    gridCells,
    reachableBoxIdSet,
    activeSelectedId,
    showIds,
    characterPieces,
    weapons,
    activeTurn,
    animatingPlayer,
    secondsLeft,
    onCellClick,
}) {
    const [hoveredGroup, setHoveredGroup] = useState(null);
    const hasReachableCells = reachableBoxIdSet.size > 0;

    const cellCoordMap = useMemo(() => {
        const map = new Map();
        gridCells.forEach((c) => {
            map.set(`${c.x},${c.y}`, c);
        });
        return map;
    }, [gridCells]);

    const reachableGroups = useMemo(() => {
        const groups = new Set();
        gridCells.forEach((c) => {
            if (reachableBoxIdSet.has(c.id)) {
                if (c.group) groups.add(c.group);
                if (c.room) groups.add(c.room);
            }
        });
        return groups;
    }, [gridCells, reachableBoxIdSet]);

    const activePlayerBox = activeTurn?.player?.currentBox;
    const activePlayerRoom = activePlayerBox?.room;
    const activePlayerGroup = activePlayerBox ? getGroupNameByCellId(activePlayerBox.y * cols + activePlayerBox.x + 1) : null;

    const getCellState = (cell) => {
        const isCurrentRoom = Boolean(
            (activePlayerRoom && cell.room === activePlayerRoom) ||
            (activePlayerGroup && cell.group && cell.group === activePlayerGroup)
        );
        const isSelected = activeSelectedId === cell.id;
        const isUnclickable = UNCLICKABLE_CELL_IDS.has(cell.displayId);
        const isInRoom = !isUnclickable && Boolean(cell.group || cell.room);
        const isReachable = !isUnclickable && !isCurrentRoom && reachableBoxIdSet.has(cell.id);
        const isCellInReachableRoom = !isUnclickable && !isCurrentRoom && Boolean(isInRoom && (reachableGroups.has(cell.group) || (cell.room && reachableGroups.has(cell.room))));
        const isDestination = isReachable || isCellInReachableRoom;

        return {
            isSelected,
            isInRoom,
            isReachable,
            isCellInReachableRoom,
            isDimmed: hasReachableCells && !isDestination && !isSelected,
            isHallwayReachable: !isUnclickable && isReachable && !isInRoom,
            isGroupHovered: !isUnclickable && Boolean(hoveredGroup && cell.group && hoveredGroup === cell.group),
            edgeClasses: isCellInReachableRoom ? getRoomEdgeClasses(cell, cellCoordMap) : '',
        };
    };

    return (
        <div
            className={`board-grid ${hasReachableCells ? "has-reachable-targets" : ""}`}
            style={{
                '--board-cols': cols,
                '--board-rows': rows,
                width: typeof width === 'number' ? `${width}px` : width,
                position: 'relative',
            }}
            role="grid"
            aria-label={`Tablero de juego de ${cols} por ${rows} casillas`}
        >
            {gridCells.map((cell) => (
                <BoardCell
                    key={`cell-${cell.x}-${cell.y}`}
                    cell={cell}
                    state={getCellState(cell)}
                    showIds={showIds}
                    characterPieces={characterPieces.filter((piece) => isOnCell(piece.currentBox, cell))}
                    weapons={weapons.filter((weapon) => isOnCell(weapon.currentBox, cell))}
                    activeTurn={activeTurn}
                    animatingPlayer={animatingPlayer}
                    secondsLeft={secondsLeft}
                    onClick={onCellClick}
                    onHoverGroup={setHoveredGroup}
                />
            ))}
        </div>
    );
}
