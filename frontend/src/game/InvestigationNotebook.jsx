import React, { useEffect, useMemo, useState } from 'react';
import './investigationNotebook.css';

const SECTIONS = [
    {
        id: 'suspects',
        label: 'Sospechosos',
        icon: '♟',
        items: [
            ['prado', 'Prado'], ['rubio', 'Rubio'], ['celeste', 'Celeste'],
            ['mora', 'Mora'], ['amapola', 'Amapola'], ['blanco', 'Blanco'],
        ],
    },
    {
        id: 'weapons',
        label: 'Armas',
        icon: '⚒',
        items: [
            ['herramienta', 'Herramienta'], ['candelabro', 'Candelabro'], ['cuchillo', 'Puñal'],
            ['pistola', 'Pistola'], ['tuberia', 'Tubería de plomo'], ['cuerda', 'Cuerda'],
        ],
    },
    {
        id: 'rooms',
        label: 'Habitaciones',
        icon: '⌂',
        items: [
            ['bano', 'Baño'], ['estudio', 'Estudio'], ['comedor', 'Comedor'],
            ['juegos', 'Sala de juegos'], ['garaje', 'Garaje'], ['dormitorio', 'Dormitorio'],
            ['salon', 'Salón'], ['cocina', 'Cocina'], ['patio', 'Patio'],
        ],
    },
];

const HAND_CARD_IDS = {
    CHARACTER: {
        AMAPOLA: 'amapola', RUBIO: 'rubio', BLANCO: 'blanco',
        PRADO: 'prado', CELESTE: 'celeste', MORA: 'mora',
    },
    WEAPON: {
        LLAVE_INGLESA: 'herramienta', CANDELABRO: 'candelabro', CUCHILLO: 'cuchillo',
        PISTOLA: 'pistola', TUBERIA_PLOMO: 'tuberia', CUERDA: 'cuerda',
    },
    ROOM: {
        BATHROOM: 'bano', STUDY: 'estudio', DINING_ROOM: 'comedor',
        GAME_ROOM: 'juegos', GARAGE: 'garaje', BEDROOM: 'dormitorio',
        LOUNGE: 'salon', KITCHEN: 'cocina', PATIO: 'patio',
    },
};

function readNotebook(storageKey) {
    try {
        return JSON.parse(window.localStorage.getItem(storageKey) || '{}');
    } catch {
        return {};
    }
}

export default function InvestigationNotebook({ gameCode, username, myHand = [], isOpen, onClose }) {
    const [openItem, setOpenItem] = useState(null);
    const storageKey = useMemo(
        () => `cluedo-notebook:${encodeURIComponent(gameCode || '')}:${encodeURIComponent(username || 'guest')}`,
        [gameCode, username],
    );
    const [notebookState, setNotebookState] = useState(() => ({
        storageKey,
        entries: readNotebook(storageKey),
    }));
    const entries = notebookState.storageKey === storageKey
        ? notebookState.entries
        : readNotebook(storageKey);
    const handCardIds = new Set(myHand.map((card) => {
        const category = String(card.cardType || '').toUpperCase();
        const cardValue = card.character || card.weapon || card.room;
        return HAND_CARD_IDS[category]?.[String(cardValue || '').toUpperCase()];
    }).filter(Boolean));

    useEffect(() => {
        try {
            if (notebookState.storageKey === storageKey) {
                window.localStorage.setItem(storageKey, JSON.stringify(notebookState.entries));
            }
        } catch {
            // Keep the current notes usable even if browser storage is unavailable.
        }
    }, [notebookState, storageKey]);

    useEffect(() => {
        if (!isOpen) return undefined;
        const closeOnEscape = (event) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', closeOnEscape);
        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [isOpen, onClose]);

    const updateEntry = (id, status) => {
        setNotebookState((current) => {
            const currentEntries = current.storageKey === storageKey ? current.entries : readNotebook(storageKey);
            return {
                storageKey,
                entries: {
                    ...currentEntries,
                    [id]: { status },
                },
            };
        });
    };

    return (
            <aside className={`investigation-notebook ${isOpen ? 'is-open' : ''}`} aria-label="Libreta de investigación" aria-hidden={!isOpen} inert={!isOpen}>
                <header className="notebook-header">
                    <div>
                        <span className="notebook-kicker">DP1 · MANSIÓN</span>
                        <h2>Libreta de investigación</h2>
                    </div>
                    <button type="button" className="notebook-close" onClick={onClose} aria-label="Cerrar libreta">×</button>
                </header>

                <div className="notebook-page">
                    {SECTIONS.map((section) => (
                        <section className="notebook-category" key={section.id}>
                            <h3><span aria-hidden="true">{section.icon}</span> {section.id === 'suspects' ? '¿QUIÉN?' : section.id === 'weapons' ? '¿CON QUÉ?' : '¿DÓNDE?'}</h3>
                            <div className="notebook-entries">
                                {section.items.map(([id, label]) => {
                                    const isInHand = handCardIds.has(id);
                                    const status = isInHand ? 'cross' : entries[id]?.status || (entries[id]?.checked ? 'cross' : '');
                                    const menuOpen = openItem === id;
                                    return (
                                        <div className={`notebook-entry ${menuOpen ? 'has-open-menu' : ''}`} key={id}>
                                            <span className="notebook-entry-name">{label}</span>
                                            <button
                                                type="button"
                                                className={`notebook-mark ${status ? `is-${status}` : ''}`}
                                                disabled={isInHand}
                                                onClick={() => setOpenItem(menuOpen ? null : id)}
                                                aria-label={`${label}: ${isInHand ? 'carta en tu mano, descartada automáticamente' : status === 'cross' ? 'descartado' : status === 'question' ? 'duda' : status === 'confirmed' ? 'confirmada como parte de la solución' : 'sin marcar'}. ${isInHand ? '' : 'Cambiar marca'}`}
                                                aria-expanded={menuOpen}
                                                title={isInHand ? 'La tienes en tu mano: descartada automáticamente' : 'Elegir marca'}
                                            >
                                                {status === 'cross' ? '×' : status === 'question' ? '?' : ''}
                                                {status === 'confirmed' ? '✓' : null}
                                            </button>
                                            {menuOpen && (
                                                <div className="notebook-mark-menu" role="group" aria-label={`Marca para ${label}`}>
                                                    <button type="button" className="mark-choice mark-cross" onClick={() => { updateEntry(id, 'cross'); setOpenItem(null); }} aria-label={`Descartar ${label}`} title="Descartar">×</button>
                                                    <button type="button" className="mark-choice mark-question" onClick={() => { updateEntry(id, 'question'); setOpenItem(null); }} aria-label={`Marcar duda en ${label}`} title="Tengo dudas">?</button>
                                                    <button type="button" className="mark-choice mark-confirmed" onClick={() => { updateEntry(id, 'confirmed'); setOpenItem(null); }} aria-label={`Confirmar ${label} como parte de la solución`} title="Confirmada en la solución">✓</button>
                                                    <button type="button" className="mark-choice mark-clear" onClick={() => { updateEntry(id, ''); setOpenItem(null); }} aria-label={`Quitar marca de ${label}`} title="Quitar marca" />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>

                <footer className="notebook-footer">
                    <span>Notas privadas · {username || 'Jugador'}</span>
                </footer>
            </aside>
    );
}
