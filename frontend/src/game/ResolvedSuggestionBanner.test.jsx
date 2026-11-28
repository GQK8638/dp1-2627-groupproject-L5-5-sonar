import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ResolvedSuggestionBanner from './ResolvedSuggestionBanner';

describe('ResolvedSuggestionBanner', () => {
    it('no pinta nada si no hay hipótesis resuelta', () => {
        const { container } = render(<ResolvedSuggestionBanner suggestion={null} />);
        expect(container).toBeEmptyDOMElement();
    });

    it('avisa de que nadie ha podido refutar', () => {
        render(<ResolvedSuggestionBanner suggestion={{ status: 'NOT_REFUTED' }} />);
        expect(screen.getByRole('status')).toHaveTextContent('Nadie ha podido refutar tu hipótesis.');
    });

    it('muestra quién refutó y permite ver la carta mostrada', () => {
        const onShowRefutedCard = vi.fn();
        render(
            <ResolvedSuggestionBanner
                suggestion={{ status: 'REFUTED', shownCard: { id: 1 }, refutedByPlayerName: 'player2' }}
                onShowRefutedCard={onShowRefutedCard}
            />,
        );
        expect(screen.getByRole('status')).toHaveTextContent('Tu hipótesis fue refutada por player2.');
        fireEvent.click(screen.getByRole('button', { name: /Ver carta mostrada/ }));
        expect(onShowRefutedCard).toHaveBeenCalledTimes(1);
    });

    it('usa "un jugador" si no se conoce quién refutó', () => {
        render(<ResolvedSuggestionBanner suggestion={{ status: 'REFUTED', shownCard: { id: 1 } }} />);
        expect(screen.getByRole('status')).toHaveTextContent('refutada por un jugador.');
    });

    it('indica la refutación sin carta cuando no se le mostró ninguna', () => {
        render(<ResolvedSuggestionBanner suggestion={{ status: 'REFUTED' }} />);
        expect(screen.getByRole('status')).toHaveTextContent('Tu hipótesis ha sido refutada.');
        expect(screen.queryByRole('button', { name: /Ver carta mostrada/ })).not.toBeInTheDocument();
    });

    it('se cierra con el botón "Cerrar"', () => {
        const onDismiss = vi.fn();
        render(<ResolvedSuggestionBanner suggestion={{ status: 'NOT_REFUTED' }} onDismiss={onDismiss} />);
        fireEvent.click(screen.getByTitle('Cerrar aviso de hipótesis'));
        expect(onDismiss).toHaveBeenCalledTimes(1);
    });
});
