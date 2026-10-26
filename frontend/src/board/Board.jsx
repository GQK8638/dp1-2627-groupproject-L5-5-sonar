import React, { useState, useMemo } from 'react';
import './board.css';
import { CELL_TEXTURES } from './boardTextures';
import { getGroupNameByCellId } from './boardRooms';

export default function Board({
    cols = 21,
    rows = 19,
    boxes = [],
    cellTypes = {},
    cellTextures = CELL_TEXTURES,
    onCellClick,
    selectedCellId,
    initialShowIds = false,
    backgroundImage = '/images/background.jpeg',
    width = 600,
}) {
    const [selectedCell, setSelectedCell] = useState(null);
    const [hoveredGroup, setHoveredGroup] = useState(null);
    const [showIds, setShowIds] = useState(initialShowIds);

    const gridCells = useMemo(() => {
        const boxMap = new Map();
        if (boxes && boxes.length > 0) {
            boxes.forEach((b) => {
                const key = `${b.x}-${b.y}`;
                boxMap.set(key, b);
            });
        }

        const textureMap = new Map();
        if (typeof cellTextures === 'object' && cellTextures !== null) {
            Object.entries(cellTextures).forEach(([key, value]) => {
                if (!value) return;
                textureMap.set(String(key), value);
            });
        }

        const list = [];
        for (let y = 1; y < rows + 1; y++) {
            for (let x = 0; x < cols; x++) {
                const existing = boxMap.get(`${x}-${y}`);
                const sequentialId = (y - 1) * cols + x + 1;
                const id = existing?.id ?? sequentialId;

                const type = existing?.type || cellTypes[id] || cellTypes[`${x},${y}`] || null;
                const room = existing?.room || null;

                const group = getGroupNameByCellId(id);

                const texture =
                    existing?.texture ||
                    existing?.image ||
                    existing?.textureUrl ||
                    textureMap.get(String(id)) ||
                    null;

                list.push({
                    id,
                    x,
                    y: y - 1,
                    row: y - 1,
                    col: x,
                    type,
                    room,
                    group,
                    texture,
                });
            }
        }
        return list;
    }, [cols, rows, boxes, cellTypes, cellTextures]);

    const activeSelectedId = selectedCellId ?? selectedCell?.id;

    // Cálculo optimizado del contorno exterior de la sala en hover
    const hoveredRoomOutline = useMemo(() => {
        if (!hoveredGroup) return [];

        const roomCells = new Set(
            gridCells
                .filter((cell) => cell.group === hoveredGroup)
                .map((cell) => `${cell.col}-${cell.row}`)
        );
        const segments = [];

        gridCells.forEach((cell) => {
            if (cell.group !== hoveredGroup) return;

            const neighbors = [
                ['top', cell.col, cell.row - 1],
                ['right', cell.col + 1, cell.row],
                ['bottom', cell.col, cell.row + 1],
                ['left', cell.col - 1, cell.row],
            ];

            neighbors.forEach(([side, col, row]) => {
                if (!roomCells.has(`${col}-${row}`)) {
                    segments.push({ side, col: cell.col, row: cell.row });
                }
            });
        });

        return segments;
    }, [gridCells, hoveredGroup]);

    const handleCellClick = (cell) => {
        setSelectedCell(cell);
        if (onCellClick) {
            onCellClick(cell);
        }
    };

    return (
        <div
            className="board-page-container"
            style={backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : undefined}
        >
            <header className="board-margin-top">
                <div className="top-bar-left">
                    <button className="top-icon-btn" aria-label="Menú principal" title="Menú">
                        <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>☰</span>
                    </button>
                    <span className="board-subtitle">DP1 · Mansión</span>
                </div>

                <div className="top-bar-right">
                    <button
                        className={`top-icon-btn toggle-ids-btn ${showIds ? 'active' : ''}`}
                        onClick={() => setShowIds((prev) => !prev)}
                        title="Alternar visualización de ID en las casillas"
                    >
                        <span>{showIds ? 'Ocultar IDs' : 'Ver IDs'}</span>
                    </button>
                </div>
            </header>

            <div className="board-main-layout">
                <aside className="board-side-margin board-margin-left">
                    <div className="player-slot-placeholder" title="Espacio para Jugador 1">
                        <div className="player-avatar-circle">👤</div>
                        <span className="player-slot-name">Jugador 1</span>
                    </div>
                    <div className="player-slot-placeholder" title="Espacio para Jugador 3">
                        <div className="player-avatar-circle">👤</div>
                        <span className="player-slot-name">Jugador 3</span>
                    </div>
                </aside>

                <main className="board-center-wrapper">
                    <div className="board-frame">
                        <div
                            className="board-grid"
                            style={{
                                '--board-cols': cols,
                                '--board-rows': rows,
                                width: typeof width === 'number' ? `${width}px` : width,
                                position: 'relative',
                            }}
                            role="grid"
                            aria-label={`Tablero de juego de ${cols} por ${rows} casillas`}
                        >
                            {gridCells.map((cell) => {
                                const isSelected = activeSelectedId === cell.id;
                                const isGroupHovered = Boolean(hoveredGroup && cell.group && hoveredGroup === cell.group);

                                const typeClass = cell.type ? `cell-${cell.type.toLowerCase().replace('_', '-')}` : '';
                                const cellStyle = cell.texture
                                    ? { backgroundImage: `url(${cell.texture})` }
                                    : undefined;

                                return (
                                    <button
                                        key={`cell-${cell.x}-${cell.y}`}
                                        id={`cell-${cell.id}`}
                                        data-cell-id={cell.id}
                                        data-x={cell.x}
                                        data-y={cell.y}
                                        data-row={cell.row}
                                        data-col={cell.col}
                                        data-type={cell.type || 'EMPTY'}
                                        data-group={cell.group || ''}
                                        type="button"
                                        className={`board-cell ${typeClass} ${isSelected ? 'selected' : ''} ${isGroupHovered ? 'group-hovered' : ''} ${cell.texture ? 'has-texture' : ''}`}
                                        style={cellStyle}
                                        onClick={() => handleCellClick(cell)}
                                        onMouseEnter={() => {
                                            if (cell.group) setHoveredGroup(cell.group);
                                        }}
                                        onMouseLeave={() => setHoveredGroup(null)}
                                        title={`Casilla #${cell.id} (x: ${cell.x}, y: ${cell.y})${cell.group ? ` [Sala: ${cell.group}]` : ''}`}
                                        aria-label={`Casilla ${cell.id}, columna ${cell.x}, fila ${cell.y}`}
                                    >
                                        {showIds && <span className="cell-id-label">{cell.id}</span>}
                                    </button>
                                );
                            })}

                            {/* Renderizado del contorno unificado de la sala en hover */}
                            {hoveredRoomOutline.map((segment, index) => (
                                <span
                                    key={`${segment.side}-${segment.col}-${segment.row}-${index}`}
                                    className={`room-outline-segment room-outline-${segment.side}`}
                                    style={{
                                        left: `${(segment.col / cols) * 100}%`,
                                        top: `${(segment.row / rows) * 100}%`,
                                        width: `${(1 / cols) * 100}%`,
                                        height: `${(1 / rows) * 100}%`,
                                    }}
                                    aria-hidden="true"
                                />
                            ))}
                        </div>
                    </div>
                </main>

                <aside className="board-side-margin board-margin-right">
                    <div className="player-slot-placeholder" title="Espacio para Jugador 2">
                        <div className="player-avatar-circle">👤</div>
                        <span className="player-slot-name">Jugador 2</span>
                    </div>
                    <div className="player-slot-placeholder" title="Espacio para Jugador 4">
                        <div className="player-avatar-circle">👤</div>
                        <span className="player-slot-name">Jugador 4</span>
                    </div>
                </aside>
            </div>

            <footer className="board-margin-bottom">
                <div className="bottom-bar-center">
                    {selectedCell ? (
                        <div className="cell-info-badge" role="status">
                            Casilla seleccionada: <strong>ID #{selectedCell.id}</strong>
                            {selectedCell.group ? ` · Sala: ${selectedCell.group}` : ''}
                        </div>
                    ) : (
                        <div className="cell-info-badge" style={{ opacity: 0.7 }}>
                            Haz clic en cualquier casilla para ver su ID y coordenadas
                        </div>
                    )}
                </div>
            </footer>
        </div>
    );
}