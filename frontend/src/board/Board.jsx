import { useCallback, useMemo, useState } from 'react';
import './board.css';
import { CELL_TEXTURES } from './boardTextures';
import { getGroupNameByCellId, UNCLICKABLE_CELL_IDS } from './boardRooms';
import { ROOM_NAMES } from '../game/gameConstants';
import BoardTopBar from './BoardTopBar';
import BoardSidebar from './BoardSidebar';
import PlayerColumn from './PlayerColumn';
import BoardGrid from './BoardGrid';
import BoardBottomBar from './BoardBottomBar';

const SLOT_POSITIONS = {
    1: ['one'],
    2: ['one', 'two'],
    3: ['one', 'two', 'four'],
    4: ['one', 'two', 'four', 'five'],
    5: ['one', 'two', 'three', 'four', 'five'],
    6: ['one', 'two', 'three', 'four', 'five', 'six'],
};
const LEFT_COLUMN_POSITIONS = ['one', 'six', 'five'];
const RIGHT_COLUMN_POSITIONS = ['two', 'three', 'four'];

const ALL_CHARACTERS = ['AMAPOLA', 'RUBIO', 'BLANCO', 'PRADO', 'CELESTE', 'MORA'];
const DEFAULT_STARTS = {
    AMAPOLA: { x: 9, y: 9 },
    RUBIO: { x: 10, y: 9 },
    BLANCO: { x: 11, y: 9 },
    PRADO: { x: 9, y: 11 },
    CELESTE: { x: 10, y: 10 },
    MORA: { x: 11, y: 11 },
};

/**
 * Pantalla del tablero. Prepara los datos (casillas, fichas, posición de cada
 * jugador) y compone las distintas zonas: barra superior, menú lateral,
 * columnas de jugadores, cuadrícula y barra inferior.
 */
export default function Board({
    cols = 21,
    rows = 19,
    boxes = [],
    players = [],
    weapons = [],
    characterTokens = [],
    cellTypes = {},
    cellTextures = CELL_TEXTURES,
    onCellClick,
    reachableBoxIds = [],
    selectedCellId,
    activeTurn,
    initialShowIds = false,
    backgroundImage = '/images/fondo.png',
    width = 600,
    currentUsername,
    onNotebookOpen,
    onInitialRoll,
    isRollingInitial = false,
    onRollTurn,
    isRollingTurn = false,
    isMoving = false,
    secondsLeft = null,
    onFinishTurn = null,
    isFinishingTurn = false,
    isHypothesisPending = false,
    canUsePassage = false,
    onSecretPassage = null,
    isUsingPassage = false,
    currentRoom = null,
    passageDestinationRoom = null,
    animatingPlayer = null,
    myHand = [],
    myBonusCards = [],
    onExitMenu = null,
    gameCode = null,
}) {
    const [selectedCell, setSelectedCell] = useState(null);
    const [showIds, setShowIds] = useState(initialShowIds);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const closeSidebar = useCallback(() => setSidebarOpen(false), []);

    const destinationName = ROOM_NAMES[passageDestinationRoom] || passageDestinationRoom || 'la otra habitación';
    const currentRoomName = ROOM_NAMES[currentRoom] || currentRoom || 'habitación';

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
                key.split(',').forEach((cellId) => textureMap.set(cellId.trim(), value));
            });
        }

        const list = [];
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const existing = boxMap.get(`${x}-${y}`);
                const sequentialId = y * cols + x + 1;
                const id = existing?.id ?? sequentialId;

                const type = cellTypes[id] || cellTypes[`${x},${y}`] || null;
                const group = getGroupNameByCellId(sequentialId);

                const texture =
                    existing?.texture ||
                    existing?.image ||
                    existing?.textureUrl ||
                    textureMap.get(String(sequentialId)) ||
                    null;

                list.push({
                    id,
                    displayId: sequentialId,
                    x,
                    y,
                    row: y,
                    col: x,
                    type,
                    boxType: existing?.type || null,
                    room: existing?.room || null,
                    group,
                    texture,
                });
            }
        }
        return list;
    }, [cols, rows, boxes, cellTypes, cellTextures]);

    const activeSelectedId = selectedCellId ?? selectedCell?.id;
    const reachableBoxIdSet = useMemo(() => new Set(reachableBoxIds), [reachableBoxIds]);

    const effectivePlayers = useMemo(() => {
        if (!animatingPlayer) return players;
        return players.map((p) => {
            if (p.id === animatingPlayer.id) {
                return {
                    ...p,
                    currentBox: {
                        ...p.currentBox,
                        x: animatingPlayer.x,
                        y: animatingPlayer.y,
                        id: animatingPlayer.boxId ?? p.currentBox?.id,
                    },
                };
            }
            return p;
        });
    }, [players, animatingPlayer]);

    const effectiveCharacterPieces = useMemo(() => {
        const playerMap = new Map();
        effectivePlayers.forEach((p) => {
            if (p.character) {
                playerMap.set(String(p.character).toUpperCase(), p);
            }
        });

        const tokenMap = new Map();
        (characterTokens || []).forEach((t) => {
            if (t.character) {
                tokenMap.set(String(t.character).toUpperCase(), t);
            }
        });

        return ALL_CHARACTERS.map((charKey) => {
            const player = playerMap.get(charKey);
            const token = tokenMap.get(charKey);

            if (player) {
                return {
                    ...player,
                    character: charKey,
                    isPlayer: true,
                    currentBox: player.currentBox || token?.currentBox || DEFAULT_STARTS[charKey],
                };
            }

            return {
                id: `unassigned-${charKey.toLowerCase()}`,
                character: charKey,
                isPlayer: false,
                currentBox: token?.currentBox || DEFAULT_STARTS[charKey],
            };
        });
    }, [effectivePlayers, characterTokens]);

    const positionPlayerMap = useMemo(() => {
        const map = {};
        if (!players || players.length === 0) return map;
        const count = Math.min(Math.max(players.length, 1), 6);
        const positions = SLOT_POSITIONS[count] || SLOT_POSITIONS[6];
        players.slice(0, count).forEach((player, idx) => {
            const pos = positions[idx];
            if (pos) {
                map[pos] = player;
            }
        });
        return map;
    }, [players]);

    const handleCellClick = (cell) => {
        const activePlayerBox = activeTurn?.player?.currentBox;
        const activePlayerRoom = activePlayerBox?.room;
        const activePlayerGroup = activePlayerBox ? getGroupNameByCellId(activePlayerBox.y * cols + activePlayerBox.x + 1) : null;
        const seqId = cell.y * cols + cell.x + 1;
        if (UNCLICKABLE_CELL_IDS.has(seqId)) {
            return;
        }

        const isCurrentRoom = Boolean(
            (activePlayerRoom && (cell.room === activePlayerRoom || cell.group === activePlayerRoom)) ||
            (activePlayerGroup && (cell.group === activePlayerGroup || cell.room === activePlayerGroup))
        );
        if (isCurrentRoom) {
            return;
        }

        setSelectedCell(cell);
        if (onCellClick) {
            onCellClick(cell);
        }
    };

    const passageProps = {
        canUsePassage,
        onSecretPassage,
        isUsingPassage,
        destinationName,
    };

    const playerSlotProps = {
        positionPlayerMap,
        currentUsername,
        isInitialRollPhase: !activeTurn && players.some((p) => p.initialDiceResult == null),
        activeTurn,
        secondsLeft,
        onNotebookOpen,
        onInitialRoll,
        isRollingInitial,
        onRollTurn,
        isRollingTurn,
        isMoving,
        onFinishTurn,
        isFinishingTurn,
        isHypothesisPending,
        ...passageProps,
    };

    return (
        <div
            className="board-page-container"
            style={backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : undefined}
        >
            <BoardTopBar
                gameCode={gameCode}
                showIds={showIds}
                onToggleIds={() => setShowIds((prev) => !prev)}
                onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
                currentRoomName={currentRoomName}
                {...passageProps}
            />

            <BoardSidebar
                isOpen={sidebarOpen}
                onClose={closeSidebar}
                onExitMenu={onExitMenu}
                onNotebookOpen={onNotebookOpen}
                {...passageProps}
            />

            <div className="board-main-layout">
                <PlayerColumn side="left" positions={LEFT_COLUMN_POSITIONS} {...playerSlotProps} />

                <main className="board-center-wrapper">
                    <div className="board-frame">
                        <BoardGrid
                            cols={cols}
                            rows={rows}
                            width={width}
                            gridCells={gridCells}
                            reachableBoxIdSet={reachableBoxIdSet}
                            activeSelectedId={activeSelectedId}
                            showIds={showIds}
                            characterPieces={effectiveCharacterPieces}
                            weapons={weapons}
                            activeTurn={activeTurn}
                            animatingPlayer={animatingPlayer}
                            secondsLeft={secondsLeft}
                            onCellClick={handleCellClick}
                        />
                    </div>
                </main>

                <PlayerColumn side="right" positions={RIGHT_COLUMN_POSITIONS} {...playerSlotProps} />
            </div>

            <BoardBottomBar
                selectedCell={selectedCell}
                myHand={myHand}
                myBonusCards={myBonusCards}
                currentRoomName={currentRoomName}
                {...passageProps}
            />
        </div>
    );
}
