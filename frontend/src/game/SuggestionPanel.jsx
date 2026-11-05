import React from 'react';
import {
    CHARACTER_NAMES,
    ROOM_NAMES,
    WEAPON_NAMES,
    getCardDisplayName,
    getCardTypeName,
} from './gameConstants';

export default function SuggestionPanel({
    canSuggest,
    currentRoom,
    suggestSuspect,
    suggestWeapon,
    isSuggesting,
    onSuspectChange,
    onWeaponChange,
    onSuggest,
    hasSuggested,
    activeSuggestion,
    isHypothesisPending,
    isMyTurnToRefute,
    isMySuggestion,
    matchingCards,
    selectedRefuteCardId,
    isRefuting,
    onRefuteCardChange,
    onRefute,
    skipRefutationBonusCard,
    onPass,
    myPlayerId,
    activePlayerName,
    usingBonusCardId,
    hasPeekCard,
    onPeek,
}) {
    if (!canSuggest && !(hasSuggested && activeSuggestion)) return null;

    const suggesterName = activeSuggestion?.suggestedByPlayerName || activePlayerName;

    return (
        <>
            {canSuggest && (
                <div className="gameplay-suggestion-panel">
                    <div className="gameplay-suggestion-header">
                        <strong>Formular Hipótesis</strong>
                        <span className="gameplay-suggestion-room">
                            Habitación: <b>{ROOM_NAMES[currentRoom] || currentRoom}</b>
                        </span>
                    </div>
                    <div className="gameplay-suggestion-controls">
                        <select
                            aria-label="Seleccionar sospechoso"
                            value={suggestSuspect}
                            onChange={(event) => onSuspectChange(event.target.value)}
                            disabled={isSuggesting}
                        >
                            <option value="">Elige sospechoso...</option>
                            {Object.entries(CHARACTER_NAMES).map(([charKey, charName]) => (
                                <option key={charKey} value={charKey}>{charName}</option>
                            ))}
                        </select>
                        <select
                            aria-label="Seleccionar arma"
                            value={suggestWeapon}
                            onChange={(event) => onWeaponChange(event.target.value)}
                            disabled={isSuggesting}
                        >
                            <option value="">Elige arma...</option>
                            {Object.entries(WEAPON_NAMES).map(([weapKey, weapName]) => (
                                <option key={weapKey} value={weapKey}>{weapName}</option>
                            ))}
                        </select>
                        <button
                            type="button"
                            className="gameplay-roll-button"
                            onClick={onSuggest}
                            disabled={!suggestSuspect || !suggestWeapon || isSuggesting}
                        >
                            {isSuggesting ? 'Formulando...' : 'Formular Hipótesis'}
                        </button>
                    </div>
                </div>
            )}
            {hasSuggested && activeSuggestion && (
                <>
                    <div className="gameplay-suggestion-summary">
                        <span>
                            Hipótesis del turno: <strong>{CHARACTER_NAMES[activeSuggestion.character] || activeSuggestion.character}</strong> con <strong>{WEAPON_NAMES[activeSuggestion.weapon] || activeSuggestion.weapon}</strong> en <strong>{ROOM_NAMES[activeSuggestion.room] || activeSuggestion.room}</strong>
                        </span>
                    </div>

                    {isHypothesisPending && isMyTurnToRefute && (
                        <div className="gameplay-suggestion-panel">
                            <div className="gameplay-suggestion-header">
                                <strong>Tu turno para refutar</strong>
                                <span className="gameplay-suggestion-room">
                                    Hipótesis de: <b>{suggesterName || 'Jugador activo'}</b>
                                </span>
                            </div>
                            {matchingCards.length > 0 ? (
                                <div className="gameplay-suggestion-controls">
                                    <select
                                        aria-label="Seleccionar carta para refutar"
                                        value={selectedRefuteCardId || (matchingCards.length === 1 ? matchingCards[0].id : '')}
                                        onChange={(event) => onRefuteCardChange(event.target.value ? Number(event.target.value) : '')}
                                        disabled={isRefuting}
                                    >
                                        {matchingCards.length > 1 && <option value="">Elige carta para mostrar...</option>}
                                        {matchingCards.map((card) => (
                                            <option key={card.id} value={card.id}>
                                                {getCardTypeName(card)}: {getCardDisplayName(card)}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        type="button"
                                        className="gameplay-roll-button"
                                        onClick={onRefute}
                                        disabled={(!selectedRefuteCardId && matchingCards.length !== 1) || isRefuting}
                                    >
                                        {isRefuting ? 'Mostrando...' : 'Mostrar carta'}
                                    </button>
                                    {skipRefutationBonusCard && (
                                        <button
                                            type="button"
                                            className="gameplay-secret-passage-button"
                                            onClick={() => onPass(true)}
                                            disabled={isRefuting}
                                            title="Usar carta bonus para pasar sin refutar"
                                        >
                                            {isRefuting ? 'Usando bonus...' : 'Usar carta bonus (Pasar)'}
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="gameplay-suggestion-controls">
                                    <span className="gameplay-roll-hint">No tienes cartas que coincidan con la hipótesis.</span>
                                    <button
                                        type="button"
                                        className="gameplay-roll-button"
                                        onClick={() => onPass(false)}
                                        disabled={isRefuting}
                                    >
                                        {isRefuting ? 'Pasando...' : 'No puedo refutar (Pasar)'}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {isHypothesisPending && !isMyTurnToRefute && (
                        <span className="gameplay-roll-hint">
                            {isMySuggestion
                                ? `Esperando a que ${activeSuggestion.currentResponderName || 'el siguiente jugador'} intente refutar tu hipótesis...`
                                : `Turno de ${activeSuggestion.currentResponderName || 'otro jugador'} para intentar refutar la hipótesis...`}
                        </span>
                    )}

                    {activeSuggestion.status === 'REFUTED' && (
                        <div className="gameplay-suggestion-summary">
                            {isMySuggestion ? (
                                <span>
                                    <strong>Tu hipótesis ha sido refutada:</strong> {activeSuggestion.refutedByPlayerName || 'Un jugador'} te ha mostrado la carta{' '}
                                    <strong>{activeSuggestion.shownCard ? `${getCardTypeName(activeSuggestion.shownCard)}: ${getCardDisplayName(activeSuggestion.shownCard)}` : 'una carta'}</strong> en secreto.
                                </span>
                            ) : (activeSuggestion.refutedByPlayerId === myPlayerId || activeSuggestion.currentResponder?.id === myPlayerId) ? (
                                <span>Has refutado la hipótesis mostrándole una carta en secreto a <strong>{suggesterName}</strong>.</span>
                            ) : activeSuggestion.shownCard ? (
                                <span>
                                    Has usado «Echa un vistazo» y has visto la carta{' '}
                                    <strong>{getCardTypeName(activeSuggestion.shownCard)}: {getCardDisplayName(activeSuggestion.shownCard)}</strong>.
                                </span>
                            ) : (
                                <span>La hipótesis de <strong>{suggesterName}</strong> ha sido refutada por <strong>{activeSuggestion.refutedByPlayerName || 'otro jugador'}</strong>.</span>
                            )}
                        </div>
                    )}
                    {activeSuggestion.status === 'REFUTED'
                        && activeSuggestion.peekAvailable
                        && activeSuggestion.refutedByPlayerId !== myPlayerId
                        && activeSuggestion.suggestedByPlayerId !== myPlayerId
                        && hasPeekCard
                        && (
                            <button
                                type="button"
                                className="gameplay-bonus-use-button"
                                onClick={onPeek}
                                disabled={Boolean(usingBonusCardId)}
                            >
                                Echa un vistazo a la carta
                            </button>
                        )}

                    {activeSuggestion.status === 'NOT_REFUTED' && (
                        <div className="gameplay-suggestion-summary">
                            <span><strong>Nadie ha podido refutar la hipótesis</strong> formulada por {suggesterName}.</span>
                        </div>
                    )}
                </>
            )}
        </>
    );
}
