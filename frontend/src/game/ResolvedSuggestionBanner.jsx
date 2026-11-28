/**
 * Aviso que ve el autor de una hipótesis cuando esta se resuelve:
 * refutada (con acceso a la carta mostrada si la hay) o sin refutar.
 */
export default function ResolvedSuggestionBanner({ suggestion, onShowRefutedCard, onDismiss }) {
    if (!suggestion) return null;

    let message;
    if (suggestion.status !== 'REFUTED') {
        message = <strong>Nadie ha podido refutar tu hipótesis.</strong>;
    } else if (suggestion.shownCard) {
        message = (
            <>
                Tu hipótesis fue refutada por <strong>{suggestion.refutedByPlayerName || 'un jugador'}</strong>.{' '}
                <button
                    type="button"
                    className="gameplay-refuted-reopen-btn"
                    onClick={onShowRefutedCard}
                >
                    👁️ Ver carta mostrada
                </button>
            </>
        );
    } else {
        message = <strong>Tu hipótesis ha sido refutada.</strong>;
    }

    return (
        <div className="gameplay-suggestion-summary gameplay-resolved-banner" role="status">
            <span>{message}</span>
            <button
                type="button"
                className="gameplay-dismiss-btn"
                onClick={onDismiss}
                title="Cerrar aviso de hipótesis"
            >
                ✕ Cerrar
            </button>
        </div>
    );
}
