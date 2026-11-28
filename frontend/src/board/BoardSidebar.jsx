import { useEffect } from 'react';

function SidebarActionButton({ icon, label, sub, className = '', onClick, disabled }) {
    return (
        <button
            type="button"
            className={`board-sidebar-action-btn${className ? ` ${className}` : ''}`}
            onClick={onClick}
            disabled={disabled}
        >
            <span className="board-sidebar-btn-icon">{icon}</span>
            <div className="board-sidebar-btn-texts">
                <span className="board-sidebar-btn-label">{label}</span>
                <span className="board-sidebar-btn-sub">{sub}</span>
            </div>
        </button>
    );
}

/**
 * Menú lateral desplegable del tablero (salir, libreta y pasadizo secreto).
 * Se cierra al pulsar fuera, en "Reanudar partida" o con la tecla Escape.
 */
export default function BoardSidebar({
    isOpen,
    onClose,
    onExitMenu,
    onNotebookOpen,
    canUsePassage,
    onSecretPassage,
    isUsingPassage,
    destinationName,
}) {
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const runAndClose = (action) => () => {
        onClose();
        action();
    };

    return (
        <div
            className="board-sidebar-backdrop"
            onClick={onClose}
            data-testid="board-sidebar-backdrop"
        >
            <aside
                className="board-sidebar-drawer"
                onClick={(e) => e.stopPropagation()}
                aria-label="Menú del juego"
            >
                <div className="board-sidebar-header">
                    <div className="board-sidebar-title-row">
                        <span className="board-sidebar-icon">🏰</span>
                        <h2 className="board-sidebar-title">Menú</h2>
                    </div>
                    <button
                        type="button"
                        className="board-sidebar-close-btn"
                        onClick={onClose}
                        aria-label="Cerrar menú"
                        title="Cerrar menú"
                    >
                        ✕
                    </button>
                </div>

                <div className="board-sidebar-body">
                    <SidebarActionButton
                        icon="🚪"
                        label="Salir al menú"
                        sub="Volver a la pantalla principal"
                        className="board-sidebar-exit-btn"
                        onClick={runAndClose(() => {
                            if (onExitMenu) {
                                onExitMenu();
                            } else {
                                window.location.href = '/';
                            }
                        })}
                    />
                    {onNotebookOpen && (
                        <SidebarActionButton
                            icon="📖"
                            label="Libreta de notas"
                            sub="Consultar pistas y sospechas"
                            onClick={runAndClose(onNotebookOpen)}
                        />
                    )}
                    {canUsePassage && onSecretPassage && (
                        <SidebarActionButton
                            icon="🚪"
                            label="Entrar por el pasadizo"
                            sub={`Ir directamente a ${destinationName}`}
                            className="board-sidebar-passage-btn"
                            onClick={runAndClose(onSecretPassage)}
                            disabled={isUsingPassage}
                        />
                    )}
                </div>

                <div className="board-sidebar-footer">
                    <button
                        type="button"
                        className="board-sidebar-cancel-btn"
                        onClick={onClose}
                    >
                        Reanudar partida
                    </button>
                </div>
            </aside>
        </div>
    );
}
