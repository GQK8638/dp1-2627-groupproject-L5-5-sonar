import PlayerSlot from './PlayerSlot';

/**
 * Margen lateral (izquierdo o derecho) del tablero con las tarjetas de
 * los jugadores asignados a cada una de sus posiciones.
 */
export default function PlayerColumn({ side, positions, positionPlayerMap, ...slotProps }) {
    return (
        <aside className={`board-side-margin board-margin-${side}`}>
            {positions.map((position) => (
                <PlayerSlot
                    key={position}
                    {...slotProps}
                    player={positionPlayerMap[position]}
                    position={position}
                />
            ))}
        </aside>
    );
}
