import React, { useState, useMemo } from 'react';
import './board.css';
import { CELL_TEXTURES } from './boardTextures';

/**
 * Componente Board (Tablero de Cluedo)
 *
 * Renderiza una cuadrícula de botones cuadrados (21x19 por defecto)
 * con identificadores únicos para cada casilla y márgenes preparados
 * para ubicar elementos circundantes (jugadores, chat, menús, etc.).
 *
 * @param {number} cols - Número de columnas (por defecto: 21)
 * @param {number} rows - Número de filas (por defecto: 19)
 * @param {Array} boxes - Lista de casillas existentes (opcional, p.ej. recibida del backend)
 * @param {Object} cellTypes - Mapa { [cellId]: BoxType } para asignar tipos rápidamente
 * @param {Object} cellTextures - Mapa { [cellId]: string } con URLs/rutas de texturas por ID o 'x,y'
 * @param {Function} onCellClick - Callback al hacer click en una casilla
 * @param {number|string} selectedCellId - ID de casilla seleccionada externamente
 * @param {boolean} initialShowIds - Si true, muestra el número de ID visible dentro del botón
 * @param {string} backgroundImage - Ruta de la imagen de fondo (por defecto: '/images/tableroPlantilla.png')
 * @param {number|string} width - Ancho total de la matriz de casillas (por defecto: 700)
 */
export default function Board({
    cols = 23,
    rows = 18,
    boxes = [],
    cellTypes = {},
    cellTextures = CELL_TEXTURES,
    onCellClick,
    selectedCellId,
    initialShowIds = false,
    backgroundImage = '/images/hola.jpg',
    width = 700,
}) {
    const [selectedCell, setSelectedCell] = useState(null);
    const [showIds, setShowIds] = useState(initialShowIds);

    // Generar la matriz de casillas con su respectivo ID y coordenadas (x, y)
    const gridCells = useMemo(() => {
        // Mapeo rápido si se pasa una lista de boxes existente
        const boxMap = new Map();
        if (boxes && boxes.length > 0) {
            boxes.forEach((b) => {
                const key = `${b.x}-${b.y}`;
                boxMap.set(key, b);
            });
        }

        // Mapeo normalizado de texturas (soporta IDs individuales, listas de IDs o rangos)
        const textureMap = new Map();
        if (Array.isArray(cellTextures)) {
            cellTextures.forEach((item) => {
                if (!item || !item.texture) return;
                if (Array.isArray(item.ids)) {
                    item.ids.forEach((id) => textureMap.set(String(id), item.texture));
                } else if (item.from != null && item.to != null) {
                    for (let i = item.from; i <= item.to; i++) {
                        textureMap.set(String(i), item.texture);
                    }
                } else if (item.id != null) {
                    textureMap.set(String(item.id), item.texture);
                }
            });
        } else if (cellTextures && typeof cellTextures === 'object') {
            Object.entries(cellTextures).forEach(([key, value]) => {
                if (!value) return;
                if (key.includes(',')) {
                    const parts = key.split(',').map((p) => p.trim());
                    if (parts.length === 2 && Number(parts[0]) < cols && Number(parts[1]) < rows) {
                        textureMap.set(`${parts[0]},${parts[1]}`, value);
                        textureMap.set(`${parts[0]}-${parts[1]}`, value);
                    } else {
                        parts.forEach((p) => textureMap.set(p, value));
                    }
                } else {
                    textureMap.set(String(key), value);
                }
            });
        }

        const list = [];
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const existing = boxMap.get(`${x}-${y}`);
                const sequentialId = y * cols + x + 1; // ID 1..399 (21x19)
                const id = existing?.id ?? sequentialId;
                const type = existing?.type || cellTypes[id] || cellTypes[`${x},${y}`] || null;
                const room = existing?.room || null;

                // Asignar textura individual por ID, coordenadas o propiedad existente
                const texture =
                    existing?.texture ||
                    existing?.image ||
                    existing?.textureUrl ||
                    textureMap.get(String(id)) ||
                    textureMap.get(`${x},${y}`) ||
                    textureMap.get(`${x}-${y}`) ||
                    null;

                list.push({
                    id,
                    x,
                    y,
                    row: y,
                    col: x,
                    type,
                    room,
                    texture,
                });
            }
        }
        return list;
    }, [cols, rows, boxes, cellTypes, cellTextures]);

    const activeSelectedId = selectedCellId ?? selectedCell?.id;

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
            {/* ---------------------------------------------------------
                MÁRGEN SUPERIOR: Menú, Título y opciones de desarrollo
            --------------------------------------------------------- */}
            <header className="board-margin-top">
                <div className="top-bar-left">
                    <button className="top-icon-btn" aria-label="Menú principal" title="Menú">
                        <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>☰</span>
                    </button>
                    <span className="board-subtitle">DP1 · Mansión</span>
                </div>

                <div className="top-bar-center">
                    <h1 className="board-title">
                        CL<span>U</span><span className="accent">E</span>DO
                    </h1>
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

            {/* ---------------------------------------------------------
                ÁREA PRINCIPAL: Márgenes laterales (Jugadores) + Tablero
            --------------------------------------------------------- */}
            <div className="board-main-layout">
                {/* Margen Izquierdo: Jugadores 1 y 3 (similar al mockup) */}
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

                {/* Centro: Marco y Cuadrícula del Tablero */}
                <main className="board-center-wrapper">
                    <div className="board-frame">
                        <div
                            className="board-grid"
                            style={{
                                '--board-cols': cols,
                                '--board-rows': rows,
                                width: typeof width === 'number' ? `${width}px` : width,
                            }}
                            role="grid"
                            aria-label={`Tablero de juego de ${cols} por ${rows} casillas`}
                        >
                            {gridCells.map((cell) => {
                                const isSelected = activeSelectedId === cell.id;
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
                                        type="button"
                                        className={`board-cell ${typeClass} ${isSelected ? 'selected' : ''} ${cell.texture ? 'has-texture' : ''}`}
                                        style={cellStyle}
                                        onClick={() => handleCellClick(cell)}
                                        title={`Casilla #${cell.id} (x: ${cell.x}, y: ${cell.y})${cell.type ? ` [${cell.type}]` : ''}`}
                                        aria-label={`Casilla ${cell.id}, columna ${cell.x}, fila ${cell.y}`}
                                    >
                                        {showIds && <span className="cell-id-label">{cell.id}</span>}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </main>

                {/* Margen Derecho: Jugadores 2 y 4 (similar al mockup) */}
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

            {/* ---------------------------------------------------------
                MÁRGEN INFERIOR: Botones de acción, chat y detalles
            --------------------------------------------------------- */}
            <footer className="board-margin-bottom">

                <div className="bottom-bar-center">
                    {selectedCell ? (
                        <div className="cell-info-badge" role="status">
                            Casilla seleccionada: <strong>ID #{selectedCell.id}</strong> · (x: {selectedCell.x}, y: {selectedCell.y})
                            {selectedCell.type ? ` · Tipo: ${selectedCell.type}` : ' · Sin tipo'}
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
