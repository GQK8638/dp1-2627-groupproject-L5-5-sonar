import React from 'react';
import { BONUS_CARD_INFO, getBonusCardInfo } from './gameConstants';

export default function BonusCardEventModal({ card, onPlay, onWait, isPlaying }) {
    if (!card) return null;

    return (
        <div className="solution-notice-backdrop" role="presentation">
            <section className="solution-notice bonus-card-notice" role="dialog" aria-modal="true" aria-labelledby="bonus-card-title">
                <p className="solution-notice-eyebrow">¡HAS CAÍDO EN UNA CASILLA BONUS!</p>
                <h2 id="bonus-card-title">{getBonusCardInfo(card).name}</h2>
                {BONUS_CARD_INFO[card.effect]?.image && (
                    <img
                        className="bonus-card-event-image"
                        src={BONUS_CARD_INFO[card.effect].image}
                        alt=""
                    />
                )}
                {!card.unavailable && <p>{getBonusCardInfo(card).description}</p>}
                <p className="solution-notice-deal">
                    {card.unavailable
                        ? 'No quedan cartas en el mazo bonus.'
                        : 'La carta se ha añadido a tu mano. Puedes jugarla ahora si su efecto está disponible o guardarla para más adelante.'}
                </p>
                <div className="bonus-card-event-actions">
                    <button
                        type="button"
                        className="gameplay-roll-button"
                        onClick={onPlay}
                        disabled={card.effect !== 'EXTRA_TURN' || isPlaying}
                    >
                        {isPlaying ? 'Jugando...' : 'Jugar carta'}
                    </button>
                    <button
                        type="button"
                        className="gameplay-bonus-use-button"
                        onClick={onWait}
                        disabled={isPlaying}
                    >
                        Esperar
                    </button>
                </div>
                {card.effect !== 'EXTRA_TURN' && (
                    <p className="gameplay-bonus-status">Esta carta se puede jugar en el momento indicado en tu mano.</p>
                )}
            </section>
        </div>
    );
}
