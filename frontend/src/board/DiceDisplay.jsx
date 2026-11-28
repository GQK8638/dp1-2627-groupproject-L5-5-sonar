/**
 * Muestra los dos dados de un jugador: los del turno activo si es su turno
 * o, si no, los de su tirada inicial.
 */
export default function DiceDisplay({ player, activeTurn }) {
    const isActive = activeTurn?.player?.id === player.id;
    const first = isActive ? activeTurn?.diceOne : player.initialDiceOne;
    const second = isActive ? activeTurn?.diceTwo : player.initialDiceTwo;
    return (
        <span className="player-dice" aria-label={first && second ? `Dados: ${first} y ${second}` : 'Dados'}>
            <span className={`die-face ${first ? `die-${first}` : ''}`}>{first || '·'}</span>
            <span className={`die-face ${second ? `die-${second}` : ''}`}>{second || '·'}</span>
        </span>
    );
}
