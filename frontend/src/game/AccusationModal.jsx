import {
    CHARACTERS,
    CHARACTER_IMAGES,
    CHARACTER_SELECT_CARDS,
    ROOM_IMAGES,
    ROOM_NAMES,
    WEAPON_IMAGES,
    WEAPON_NAMES,
} from './gameConstants';

const CARD_ROOMS = Object.entries(ROOM_NAMES).filter(([room]) => room !== 'CENTER');

export default function AccusationModal({
    isOpen,
    onClose,
    character,
    weapon,
    room,
    isAccusing,
    isNotebookOpen,
    confirming,
    onCharacterChange,
    onWeaponChange,
    onRoomChange,
    onToggleNotebook,
    onReview,
    onCorrect,
    onConfirm,
}) {
    if (!isOpen) return null;

    return (
        <div
            className={`suggestion-modal-overlay ${isNotebookOpen ? 'has-open-notebook' : ''}`}
            role="dialog"
            aria-modal={!isNotebookOpen}
            aria-labelledby="accusation-modal-title"
            onClick={(event) => {
                if (event.target === event.currentTarget && !isNotebookOpen) onClose();
            }}
        >
            <div className="suggestion-modal-card accusation-modal-card">
                <button
                    type="button"
                    className="suggestion-modal-close"
                    onClick={onClose}
                    aria-label="Cerrar acusación"
                    title="Cerrar acusación"
                    disabled={isAccusing}
                >
                    ✕
                </button>

                <div className="suggestion-modal-header">
                    <div className="suggestion-room-thumbnail">
                        <div className="suggestion-room-fallback" aria-hidden="true">⚖️</div>
                    </div>
                    <div className="suggestion-header-text">
                        <h2 id="accusation-modal-title">Acusación final</h2>
                        <p>
                            Estás en el <span className="suggestion-room-highlight">Centro</span>. Selecciona un sospechoso, un arma y una habitación.
                        </p>
                    </div>
                </div>

                {confirming ? (
                    <div className="accusation-confirmation" aria-live="polite">
                        <h3>Revisa tu acusación</h3>
                        <p>
                            Acusas a <strong>{CHARACTERS.find((item) => item.apiValue === character)?.name || character}</strong> con{' '}
                            <strong>{WEAPON_NAMES[weapon] || weapon}</strong> en <strong>{ROOM_NAMES[room] || room}</strong>.
                        </p>
                        <p className="accusation-warning">
                            Si fallas, quedarás eliminado y no podrás volver a moverte ni formular hipótesis.
                        </p>
                    </div>
                ) : (
                    <div className="suggestion-sections-container">
                        <div className="suggestion-section">
                            <h3 className="suggestion-section-title">Sospechoso</h3>
                            <div className="suggestion-choices-container">
                                <div className="suggestion-choices-grid">
                                    {CHARACTERS.map((item) => {
                                        const isSelected = character === item.apiValue;
                                        const image = CHARACTER_SELECT_CARDS[item.apiValue] || CHARACTER_IMAGES[item.apiValue];
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                className={`suggestion-choice-card is-character ${isSelected ? 'selected' : ''}`}
                                                onClick={() => onCharacterChange(item.apiValue)}
                                                aria-label={`Sospechoso: ${item.name}`}
                                                aria-pressed={isSelected}
                                                disabled={isAccusing}
                                            >
                                                <div className="suggestion-choice-img-wrap">
                                                    {image && <img src={image} alt="" draggable={false} />}
                                                </div>
                                                <span className="suggestion-choice-label">{item.name}</span>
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
                                    {Object.entries(WEAPON_NAMES).map(([key, name]) => {
                                        const isSelected = weapon === key;
                                        return (
                                            <button
                                                key={key}
                                                type="button"
                                                className={`suggestion-choice-card is-weapon ${isSelected ? 'selected' : ''}`}
                                                onClick={() => onWeaponChange(key)}
                                                aria-label={`Arma: ${name}`}
                                                aria-pressed={isSelected}
                                                disabled={isAccusing}
                                            >
                                                <div className="suggestion-choice-img-wrap">
                                                    {WEAPON_IMAGES[key] && <img src={WEAPON_IMAGES[key]} alt="" draggable={false} />}
                                                </div>
                                                <span className="suggestion-choice-label">{name}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="suggestion-section">
                            <h3 className="suggestion-section-title">Habitación</h3>
                            <div className="suggestion-choices-container">
                                <div className="suggestion-choices-grid">
                                    {CARD_ROOMS.map(([key, name]) => {
                                        const isSelected = room === key;
                                        return (
                                            <button
                                                key={key}
                                                type="button"
                                                className={`suggestion-choice-card is-room ${isSelected ? 'selected' : ''}`}
                                                onClick={() => onRoomChange(key)}
                                                aria-label={`Habitación: ${name}`}
                                                aria-pressed={isSelected}
                                                disabled={isAccusing}
                                            >
                                                <div className="suggestion-choice-img-wrap">
                                                    {ROOM_IMAGES[key] && <img src={ROOM_IMAGES[key]} alt="" draggable={false} />}
                                                </div>
                                                <span className="suggestion-choice-label">{name}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="suggestion-modal-footer accusation-modal-footer">
                    <button
                        type="button"
                        className="suggestion-notebook-button"
                        onClick={onToggleNotebook}
                        aria-pressed={isNotebookOpen}
                    >
                        {isNotebookOpen ? 'Ocultar libreta' : 'Consultar libreta'}
                    </button>
                    {confirming ? (
                        <>
                            <button
                                type="button"
                                className="accusation-correct-button"
                                onClick={onCorrect}
                                disabled={isAccusing}
                            >
                                Corregir
                            </button>
                            <button
                                type="button"
                                className="suggestion-submit-button"
                                onClick={onConfirm}
                                disabled={isAccusing}
                            >
                                {isAccusing ? 'Acusando...' : 'Confirmar acusación'}
                            </button>
                        </>
                    ) : (
                        <button
                            type="button"
                            className="suggestion-submit-button"
                            onClick={onReview}
                            disabled={!character || !weapon || !room || isAccusing}
                        >
                            Revisar acusación
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
