import { useState } from 'react';
import AccusationModal from './AccusationModal';

export default function AccusationPanel({
    canAccuse,
    character,
    weapon,
    room,
    isAccusing,
    isNotebookOpen = false,
    onCharacterChange,
    onWeaponChange,
    onRoomChange,
    onToggleNotebook,
    onAccuse,
    defaultExpanded = false,
}) {
    const [isExpanded, setIsExpanded] = useState(defaultExpanded);
    const [confirming, setConfirming] = useState(false);

    if (!canAccuse) return null;

    if (!isExpanded) {
        return (
            <div className="gameplay-panel-bottom-dock">
                <button
                    type="button"
                    className="gameplay-action-dock-btn gameplay-accusation-dock-btn"
                    onClick={() => setIsExpanded(true)}
                    aria-expanded={false}
                    aria-label="Hacer acusación final"
                    title="Hacer acusación final"
                >
                    <span className="dock-btn-icon">⚖️</span>
                    <span className="dock-btn-label">Hacer acusación final</span>
                    <span className="dock-btn-badge">Centro</span>
                    <span className="dock-btn-action">Abrir ▲</span>
                </button>
            </div>
        );
    }

    const selectionComplete = Boolean(character && weapon && room);

    const reviewAccusation = () => {
        if (!selectionComplete || isAccusing) return;
        setConfirming(true);
    };

    const closeAccusation = () => {
        if (isAccusing) return;
        setConfirming(false);
        setIsExpanded(false);
    };

    return (
        <AccusationModal
            isOpen={isExpanded}
            onClose={closeAccusation}
            character={character}
            weapon={weapon}
            room={room}
            isAccusing={isAccusing}
            isNotebookOpen={isNotebookOpen}
            confirming={confirming}
            onCharacterChange={onCharacterChange}
            onWeaponChange={onWeaponChange}
            onRoomChange={onRoomChange}
            onToggleNotebook={onToggleNotebook}
            onReview={reviewAccusation}
            onCorrect={() => setConfirming(false)}
            onConfirm={onAccuse}
        />
    );
}
