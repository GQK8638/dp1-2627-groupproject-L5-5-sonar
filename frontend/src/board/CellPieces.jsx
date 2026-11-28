import {
    CHARACTER_CLASSES,
    CHARACTER_NAMES,
    CHARACTER_TOKENS_3D,
    WEAPON_IMAGES,
    WEAPON_NAMES,
    WEAPON_TOKENS_3D,
} from '../game/gameConstants';

/**
 * Ficha de un personaje (asignado a un jugador o libre). Si es el jugador
 * que se está moviendo, aplica la animación de salto desde la casilla anterior.
 */
function CharacterPiece({ piece, activeTurn, animatingPlayer, secondsLeft, isShared }) {
    const character = String(piece.character ?? '').toUpperCase();
    const isPlayer = piece.isPlayer;
    const isTurnPlayer = isPlayer && activeTurn?.player?.id === piece.id;
    const token3d = CHARACTER_TOKENS_3D?.[character];
    const isAnimating = isPlayer && animatingPlayer?.id === piece.id;
    const moveDx = isAnimating && animatingPlayer?.fromX != null
        ? animatingPlayer.fromX - animatingPlayer.x
        : 0;
    const moveDy = isAnimating && animatingPlayer?.fromY != null
        ? animatingPlayer.fromY - animatingPlayer.y
        : 0;
    const hoppingStyle = isAnimating && (moveDx !== 0 || moveDy !== 0) ? {
        '--move-from-x': moveDx,
        '--move-from-y': moveDy,
    } : undefined;

    const pieceClass = isPlayer ? 'cell-piece-player' : 'cell-piece-unassigned';
    const characterName = CHARACTER_NAMES[character] ?? character;
    const pieceLabel = isPlayer ? `Jugador: ${characterName}` : `Personaje: ${characterName}`;
    const stateClasses = `${CHARACTER_CLASSES[character] ?? ''} ${isTurnPlayer ? 'is-active-turn' : ''} ${isTurnPlayer && secondsLeft !== null && secondsLeft <= 10 ? 'is-warning' : ''} ${isShared ? 'is-shared-cell' : ''} ${isAnimating ? 'is-hopping' : ''}`;

    if (token3d) {
        return (
            <span
                className={`cell-piece ${pieceClass} cell-piece-3d ${stateClasses}`}
                style={hoppingStyle}
                title={pieceLabel}
                aria-label={pieceLabel}
                role="img"
            >
                <img
                    src={token3d}
                    alt=""
                    className="piece-3d-img"
                    draggable={false}
                />
            </span>
        );
    }

    return (
        <span
            className={`cell-piece ${pieceClass} ${stateClasses}`}
            style={hoppingStyle}
            title={pieceLabel}
            aria-label={pieceLabel}
            role="img"
        />
    );
}

/** Ficha de un arma, en 3D si hay modelo o con su imagen/inicial si no. */
function WeaponPiece({ weapon, isShared }) {
    const weaponKey = weapon.weapon === 'CUCHILLO' ? 'PUNAL' : weapon.weapon;
    const weaponName = WEAPON_NAMES[weaponKey] ?? weapon.weapon;
    const weaponImage = WEAPON_IMAGES[weaponKey];
    const weaponToken3d = WEAPON_TOKENS_3D?.[weaponKey];

    if (weaponToken3d) {
        return (
            <span
                className={`cell-piece cell-piece-weapon cell-piece-3d cell-piece-weapon-3d ${isShared ? 'is-shared-cell' : ''}`}
                title={`Arma: ${weaponName}`}
                aria-label={`Arma: ${weaponName}`}
                role="img"
            >
                <img
                    src={weaponToken3d}
                    alt=""
                    className="piece-3d-img piece-3d-weapon-img"
                    draggable={false}
                />
            </span>
        );
    }

    return (
        <span
            className="cell-piece cell-piece-weapon"
            title={`Arma: ${weaponName}`}
            aria-label={`Arma: ${weaponName}`}
            role="img"
        >
            {weaponImage
                ? <img src={weaponImage} alt="" />
                : weaponName?.charAt(0) ?? '?'}
        </span>
    );
}

/** Conjunto de fichas (personajes y armas) que ocupan una casilla. */
export default function CellPieces({ characterPieces, weapons, activeTurn, animatingPlayer, secondsLeft }) {
    if (characterPieces.length === 0 && weapons.length === 0) return null;

    const isShared = (characterPieces.length + weapons.length) > 1;

    return (
        <span className="cell-pieces" aria-label="Fichas en esta casilla">
            {characterPieces.map((piece) => (
                <CharacterPiece
                    key={`player-${piece.id}`}
                    piece={piece}
                    activeTurn={activeTurn}
                    animatingPlayer={animatingPlayer}
                    secondsLeft={secondsLeft}
                    isShared={isShared}
                />
            ))}
            {weapons.map((weapon) => (
                <WeaponPiece key={`weapon-${weapon.id}`} weapon={weapon} isShared={isShared} />
            ))}
        </span>
    );
}
