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
        onCharacterChange: vi.fn(),
        onWeaponChange: vi.fn(),
        onRoomChange: vi.fn(),
        onAccuse: vi.fn(),
    };

    it('renders nothing when canAccuse is false', () => {
        const { container } = render(<AccusationPanel {...baseProps} canAccuse={false} />);
        expect(container).toBeEmptyDOMElement();
    });

    it('renders as a compact interactive button when collapsed by default', () => {
        render(<AccusationPanel {...baseProps} />);

        const deployBtn = screen.getByRole('button', { name: /Desplegar ventana de acusación final/i });
        expect(deployBtn).toBeInTheDocument();
        expect(screen.getByText('Acusación final')).toBeInTheDocument();
        expect(screen.getByText('Centro')).toBeInTheDocument();

        // The form selects should NOT be visible while collapsed
        expect(screen.queryByLabelText('Seleccionar sospechoso de la acusación')).not.toBeInTheDocument();
    });

    it('deploys the full panel when clicking the interactive button, and can be hidden again', () => {
        render(<AccusationPanel {...baseProps} />);

        const deployBtn = screen.getByRole('button', { name: /Desplegar ventana de acusación final/i });
        fireEvent.click(deployBtn);

        // Now the selectors and header are deployed
        expect(screen.getByLabelText('Seleccionar sospechoso de la acusación')).toBeInTheDocument();
        expect(screen.getByLabelText('Seleccionar arma de la acusación')).toBeInTheDocument();
        expect(screen.getByLabelText('Seleccionar habitación de la acusación')).toBeInTheDocument();

        // Click hide button to tuck it away
        const hideBtn = screen.getByRole('button', { name: 'Esconder ventana de acusación' });
        fireEvent.click(hideBtn);

        // It is back to the compact interactive button
        expect(screen.queryByLabelText('Seleccionar sospechoso de la acusación')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Desplegar ventana de acusación final/i })).toBeInTheDocument();
    });

    it('allows selecting values and submitting when deployed', () => {
        render(
            <AccusationPanel
                {...baseProps}
                character="AMAPOLA"
                weapon="PISTOLA"
                room="KITCHEN"
                defaultExpanded={true}
            />
        );

        const submitBtn = screen.getByRole('button', { name: 'Formular acusación final' });
        expect(submitBtn).toBeEnabled();

        fireEvent.click(submitBtn);

        expect(screen.getByRole('dialog', { name: 'Confirmar acusación' })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Confirmar acusación' }));
        expect(baseProps.onAccuse).toHaveBeenCalledTimes(1);
    });
});
