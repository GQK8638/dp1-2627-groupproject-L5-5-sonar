import {
    getBonusCardInfo,
    getCardDisplayName,
    getCardImage,
    getCardTypeName,
} from '../game/gameConstants';

/** Inclinación y desplazamiento de una carta para dibujar la mano en abanico. */
function getFanStyle(index, total) {
    const diff = index - (total - 1) / 2;
    return {
        '--card-angle': `${diff * 3.5}deg`,
        '--card-y': `${Math.abs(diff) * 2.5}px`,
        zIndex: index + 1,
    };
}

/** Una carta de la mano: su imagen o, si no la tiene, un recuadro con tipo y nombre. */
function HandCard({ className, style, title, ariaLabel, image, name, fallbackType, fallbackClassName, children }) {
    return (
        <div
            className={className}
            style={style}
            title={title}
            aria-label={ariaLabel}
        >
            {image ? (
                <img
                    src={image}
                    alt={name}
                    className="board-hand-card-img"
                    draggable={false}
                />
            ) : (
                <div className={fallbackClassName}>
                    <span className="card-fallback-type">{fallbackType}</span>
                    <strong className="card-fallback-name">{name}</strong>
                </div>
            )}
            {children}
        </div>
    );
}

/** Mano del jugador (cartas normales y bonus) dispuesta en abanico. */
export default function BoardHand({ myHand, myBonusCards }) {
    if (myHand.length === 0 && myBonusCards.length === 0) return null;

    const total = myHand.length + myBonusCards.length;

    return (
        <div className="board-hand-container" aria-label="Cartas en mi mano">
            <span className="board-hand-label">Mis Cartas</span>
            <div className="board-hand-cards">
                {myHand.map((card, idx) => {
                    const name = getCardDisplayName(card);
                    const typeName = getCardTypeName(card);
                    return (
                        <HandCard
                            key={`board-card-${card.id || idx}`}
                            className="board-hand-card"
                            style={getFanStyle(idx, total)}
                            title={`${name} (${typeName})`}
                            ariaLabel={`Carta: ${name}, ${typeName}`}
                            image={getCardImage(card)}
                            name={name}
                            fallbackType={typeName}
                            fallbackClassName="board-hand-card-fallback"
                        />
                    );
                })}

                {myBonusCards.map((card, idx) => {
                    const info = getBonusCardInfo(card);
                    return (
                        <HandCard
                            key={`board-bonus-card-${card.id || idx}`}
                            className="board-hand-card board-hand-card-bonus"
                            style={getFanStyle(myHand.length + idx, total)}
                            title={`Carta Bonus: ${info.name}`}
                            ariaLabel={`Carta Bonus: ${info.name}`}
                            image={info.image}
                            name={info.name}
                            fallbackType="BONUS"
                            fallbackClassName="board-hand-card-fallback bonus-fallback"
                        >
                            <span className="board-hand-bonus-pill">BONUS</span>
                        </HandCard>
                    );
                })}
            </div>
        </div>
    );
}
