import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AccusationPanel from './AccusationPanel';

describe('AccusationPanel Component', () => {
    const baseProps = {
        canAccuse: true,
        character: '',
        weapon: '',
        room: '',
        isAccusing: false,
        isNotebookOpen: false,
        onCharacterChange: vi.fn(),
        onWeaponChange: vi.fn(),
        onRoomChange: vi.fn(),
        onToggleNotebook: vi.fn(),
        onAccuse: vi.fn(),
    };

    it('renders nothing when canAccuse is false', () => {
        const { container } = render(<AccusationPanel {...baseProps} canAccuse={false} />);
        expect(container).toBeEmptyDOMElement();
    });

    it('renders the final accusation action button when collapsed by default', () => {
        render(<AccusationPanel {...baseProps} />);

        const deployBtn = screen.getByRole('button', { name: 'Hacer acusación final' });
        expect(deployBtn).toBeInTheDocument();
        expect(screen.getByText('Centro')).toBeInTheDocument();

        expect(screen.queryByRole('dialog', { name: 'Acusación final' })).not.toBeInTheDocument();
    });

    it('opens the accusation modal from the center action button and can close it', () => {
        render(<AccusationPanel {...baseProps} />);

        const deployBtn = screen.getByRole('button', { name: 'Hacer acusación final' });
        fireEvent.click(deployBtn);

        expect(screen.getByRole('dialog', { name: 'Acusación final' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Sospechoso: Prado' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Arma: Pistola' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Habitación: Cocina' })).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Cerrar acusación' }));

        expect(screen.queryByRole('dialog', { name: 'Acusación final' })).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Hacer acusación final' })).toBeInTheDocument();
    });

    it('allows selecting a suspect, weapon, room and confirming the accusation', () => {
        const { rerender } = render(
            <AccusationPanel
                {...baseProps}
                defaultExpanded
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'Sospechoso: Amapola' }));
        fireEvent.click(screen.getByRole('button', { name: 'Arma: Pistola' }));
        fireEvent.click(screen.getByRole('button', { name: 'Habitación: Cocina' }));
        expect(baseProps.onCharacterChange).toHaveBeenCalledWith('AMAPOLA');
        expect(baseProps.onWeaponChange).toHaveBeenCalledWith('PISTOLA');
        expect(baseProps.onRoomChange).toHaveBeenCalledWith('KITCHEN');

        rerender(
            <AccusationPanel
                {...baseProps}
                character="AMAPOLA"
                weapon="PISTOLA"
                room="KITCHEN"
                defaultExpanded
            />,
        );

        const reviewButton = screen.getByRole('button', { name: 'Revisar acusación' });
        expect(reviewButton).toBeEnabled();
        fireEvent.click(reviewButton);

        expect(screen.getByText(/Si fallas, quedarás eliminado/i)).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Corregir' }));
        expect(screen.getByRole('button', { name: 'Revisar acusación' })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Revisar acusación' }));
        fireEvent.click(screen.getByRole('button', { name: 'Confirmar acusación' }));

        expect(baseProps.onAccuse).toHaveBeenCalledTimes(1);
    });

    it('shows all rooms except the center as accusation choices', () => {
        render(<AccusationPanel {...baseProps} defaultExpanded />);

        expect(screen.getAllByRole('button', { name: /^Habitación:/ })).toHaveLength(9);
        expect(screen.queryByRole('button', { name: 'Habitación: Centro' })).not.toBeInTheDocument();
    });

    it('allows consulting the notebook from the accusation modal', () => {
        render(<AccusationPanel {...baseProps} defaultExpanded />);

        fireEvent.click(screen.getByRole('button', { name: 'Consultar libreta' }));

        expect(baseProps.onToggleNotebook).toHaveBeenCalledTimes(1);
        expect(screen.getByRole('dialog', { name: 'Acusación final' })).toBeInTheDocument();
    });

    it('keeps the accusation modal visible when the notebook is open', () => {
        render(<AccusationPanel {...baseProps} defaultExpanded isNotebookOpen />);

        const modal = screen.getByRole('dialog', { name: 'Acusación final' });
        expect(modal).toHaveClass('has-open-notebook');
        expect(modal).toHaveAttribute('aria-modal', 'false');
        expect(screen.getByRole('button', { name: 'Ocultar libreta' })).toBeInTheDocument();
    });

});
