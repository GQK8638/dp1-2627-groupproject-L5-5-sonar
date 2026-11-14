import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SuggestionPanel from './SuggestionPanel';

describe('SuggestionPanel Component (HU-016)', () => {
    const baseProps = {
        canSuggest: true,
        currentRoom: 'LOUNGE',
        suggestSuspect: '',
        suggestWeapon: '',
        isSuggesting: false,
        onSuspectChange: vi.fn(),
        onWeaponChange: vi.fn(),
        onSuggest: vi.fn(),
        hasSuggested: false,
        activeSuggestion: null,
        isHypothesisPending: false,
        isMyTurnToRefute: false,
        isMySuggestion: true,
        matchingCards: [],
        selectedRefuteCardId: null,
        isRefuting: false,
        onRefuteCardChange: vi.fn(),
        onRefute: vi.fn(),
        skipRefutationBonusCard: null,
        onPass: vi.fn(),
        myPlayerId: 1,
        activePlayerName: 'TestPlayer',
        usingBonusCardId: null,
        hasPeekCard: false,
        onPeek: vi.fn(),
    };

    it('renders nothing when cannot suggest and no active suggestion exists', () => {
        const { container } = render(
            <SuggestionPanel {...baseProps} canSuggest={false} />
        );
        expect(container).toBeEmptyDOMElement();
    });

    it('renders the centered suggestion modal when canSuggest is true', () => {
        render(<SuggestionPanel {...baseProps} />);

        expect(screen.getByRole('dialog', { name: 'Sugerencia' })).toBeInTheDocument();
        expect(screen.getByText('Salón')).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 3, name: 'Sospechoso' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 3, name: 'Arma' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Sugerir' })).toBeDisabled();
    });

    it('renders all 6 suspects and 6 weapons inside the modal', () => {
        render(<SuggestionPanel {...baseProps} />);

        const suspects = ['Amapola', 'Rubio', 'Blanco', 'Prado', 'Celeste', 'Mora'];
        suspects.forEach((name) => {
            expect(screen.getByRole('button', { name: `Sospechoso: ${name}` })).toBeInTheDocument();
        });

        const weapons = ['Candelabro', 'Cuchillo', 'Tubería de plomo', 'Pistola', 'Cuerda', 'Herramienta'];
        weapons.forEach((name) => {
            expect(screen.getByRole('button', { name: `Arma: ${name}` })).toBeInTheDocument();
        });
    });

    it('invokes onSuspectChange and onWeaponChange when selecting options', () => {
        render(<SuggestionPanel {...baseProps} />);

        fireEvent.click(screen.getByRole('button', { name: 'Sospechoso: Prado' }));
        expect(baseProps.onSuspectChange).toHaveBeenCalledWith('PRADO');

        fireEvent.click(screen.getByRole('button', { name: 'Arma: Pistola' }));
        expect(baseProps.onWeaponChange).toHaveBeenCalledWith('PISTOLA');
    });

    it('enables the submit button when both suspect and weapon are selected and calls onSuggest', () => {
        render(
            <SuggestionPanel
                {...baseProps}
                suggestSuspect="PRADO"
                suggestWeapon="PISTOLA"
            />
        );

        const pradoButton = screen.getByRole('button', { name: 'Sospechoso: Prado' });
        expect(pradoButton).toHaveClass('selected');

        const pistolaButton = screen.getByRole('button', { name: 'Arma: Pistola' });
        expect(pistolaButton).toHaveClass('selected');

        const submitBtn = screen.getByRole('button', { name: 'Sugerir' });
        expect(submitBtn).not.toBeDisabled();

        fireEvent.click(submitBtn);
        expect(baseProps.onSuggest).toHaveBeenCalledTimes(1);
    });

    it('allows closing the modal to inspect board and reopening it from the action panel', () => {
        render(<SuggestionPanel {...baseProps} />);

        const closeBtn = screen.getByRole('button', { name: 'Cerrar sugerencia' });
        fireEvent.click(closeBtn);

        expect(screen.queryByRole('dialog', { name: 'Sugerencia' })).not.toBeInTheDocument();

        const reopenBtn = screen.getByRole('button', { name: /Abrir ventana de sugerencia/ });
        expect(reopenBtn).toBeInTheDocument();

        fireEvent.click(reopenBtn);
        expect(screen.getByRole('dialog', { name: 'Sugerencia' })).toBeInTheDocument();
    });
});
