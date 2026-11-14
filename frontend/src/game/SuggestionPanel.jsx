import { useState, useEffect } from 'react';
import {
    CHARACTERS,
    CHARACTER_NAMES,
    CHARACTER_IMAGES,
    CHARACTER_SELECT_CARDS,
    ROOM_NAMES,
    ROOM_IMAGES,
    WEAPON_NAMES,
    WEAPON_IMAGES,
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
    const [isModalOpen, setIsModalOpen] = useState(true);

    useEffect(() => {
        if (canSuggest) {
            setIsModalOpen(true);
        }
    }, [canSuggest, currentRoom]);

    if (!canSuggest && !(hasSuggested && activeSuggestion)) return null;

    const suggesterName = activeSuggestion?.suggestedByPlayerName || activePlayerName;
    const roomName = ROOM_NAMES[currentRoom] || currentRoom;
    const roomImage = ROOM_IMAGES[currentRoom];

    return (
        <>
            {canSuggest && isModalOpen && (
                <div
                    className="suggestion-modal-overlay"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="suggestion-modal-title"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setIsModalOpen(false);
                        }
                    }}
                >
                    <div className="suggestion-modal-card">
                        <button
                            type="button"
                            className="suggestion-modal-close"
                            onClick={() => setIsModalOpen(false)}
                            aria-label="Cerrar sugerencia"
                            title="Cerrar ventana para ver el tablero"
                        >
                            ✕
                        </button>

                        <div className="suggestion-modal-header">
                            <div className="suggestion-room-thumbnail">
                                {roomImage ? (
                                    <img src={roomImage} alt={roomName} />
                                ) : (
                                    <div className="suggestion-room-fallback">🚪</div>
                                )}
                            </div>
                            <div className="suggestion-header-text">
                                <h2 id="suggestion-modal-title">Sugerencia</h2>
                                <p>
                                    Estás en el <span className="suggestion-room-highlight">{roomName}</span>. Selecciona un sospechoso y un arma para formular tu sugerencia.
                                </p>
                            </div>
                        </div>

                        <div className="suggestion-section">
                            <h3 className="suggestion-section-title">Sospechoso</h3>
                            <div className="suggestion-choices-container">
                                <div className="suggestion-choices-grid">
                                    {CHARACTERS.map((char) => {
                                        const isSelected = suggestSuspect === char.apiValue;
                                        const charImg = CHARACTER_SELECT_CARDS?.[char.apiValue] || CHARACTER_IMAGES[char.apiValue];
                                        return (
                                            <button
                                                key={char.id}
                                                type="button"
                                                className={`suggestion-choice-card is-character ${isSelected ? 'selected' : ''}`}
                                                onClick={() => onSuspectChange(char.apiValue)}
                                                aria-label={`Sospechoso: ${char.name}`}
                                                aria-pressed={isSelected}
                                                title={`Sospechoso: ${char.name}`}
                                                disabled={isSuggesting}
                                            >
                                                <div className="suggestion-choice-img-wrap">
                                                    {charImg && (
                                                        <img src={charImg} alt="" draggable={false} />
                                                    )}
                                                </div>
                                                <span className="suggestion-choice-label">{char.name}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="suggestion-section">
                            <h3 className="suggestion-section-title">Arma</h3>
                            <div className="suggestion-choices-container">
                                <div className="suggestion-choices-grid">
                                    {Object.entries(WEAPON_NAMES).map(([weapKey, weapName]) => {
                                        const isSelected = suggestWeapon === weapKey;
                                        const weapImg = WEAPON_IMAGES[weapKey];
                                        return (
                                            <button
                                                key={weapKey}
                                                type="button"
                                                className={`suggestion-choice-card is-weapon ${isSelected ? 'selected' : ''}`}
                                                onClick={() => onWeaponChange(weapKey)}
                                                aria-label={`Arma: ${weapName}`}
                                                aria-pressed={isSelected}
                                                title={`Arma: ${weapName}`}
                                                disabled={isSuggesting}
                                            >
                                                <div className="suggestion-choice-img-wrap">
                                                    {weapImg && (
                                                        <img src={weapImg} alt="" draggable={false} />
                                                    )}
                                                </div>
                                                <span className="suggestion-choice-label">{weapName}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="suggestion-modal-footer">
                            <button
                                type="button"
                                className="suggestion-submit-button"
                                onClick={onSuggest}
                                disabled={!suggestSuspect || !suggestWeapon || isSuggesting}
                            >
                                <svg
                                    className="suggestion-submit-icon"
                                    viewBox="0 0 24 24"
                                    width="20"
                                    height="20"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <circle cx="11" cy="11" r="8"></circle>
                                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                </svg>
                                <span>{isSuggesting ? 'Sugiriendo...' : 'Sugerir'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {canSuggest && !isModalOpen && (
                <div className="gameplay-suggestion-panel">
                    <div className="gameplay-suggestion-header">
                        <strong>Formular Hipótesis</strong>
                        <span className="gameplay-suggestion-room">
                            Habitación: <b>{roomName}</b>
                        </span>
                    </div>
                    <div className="gameplay-suggestion-controls">
                        <button
                            type="button"
                            className="gameplay-roll-button"
                            onClick={() => setIsModalOpen(true)}
                        >
                            Abrir ventana de sugerencia ({roomName})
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
