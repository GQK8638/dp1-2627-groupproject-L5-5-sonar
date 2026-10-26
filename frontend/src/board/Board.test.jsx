import React from 'react';
import { describe, test, expect, vi } from 'vitest';
import Board from './Board';
import { assignTexture, assignRange } from './boardTextures';
import { render, screen, fireEvent } from '../test-utils';

describe('Board Component', () => {
    test('renders 399 square buttons for a default 21x19 board', () => {
        render(<Board />);
        const buttons = screen.getAllByRole('button');
        // Total buttons: 399 cell buttons + header/footer control buttons
        const cellButtons = buttons.filter((btn) => btn.id && btn.id.startsWith('cell-'));
        expect(cellButtons).toHaveLength(399);
    });

    test('each cell button has assigned cell id and coordinate data attributes', () => {
        render(<Board />);

        // First cell (0, 0)
        const firstCell = document.getElementById('cell-1');
        expect(firstCell).toBeInTheDocument();
        expect(firstCell).toHaveAttribute('data-cell-id', '1');
        expect(firstCell).toHaveAttribute('data-x', '0');
        expect(firstCell).toHaveAttribute('data-y', '0');

        // Last cell (20, 18) -> 19 * 21 = 399
        const lastCell = document.getElementById('cell-399');
        expect(lastCell).toBeInTheDocument();
        expect(lastCell).toHaveAttribute('data-cell-id', '399');
        expect(lastCell).toHaveAttribute('data-x', '20');
        expect(lastCell).toHaveAttribute('data-y', '18');
    });

    test('clicking a cell invokes onCellClick callback and updates selected display', () => {
        const handleClick = vi.fn();
        render(<Board onCellClick={handleClick} />);

        const targetCell = document.getElementById('cell-42');
        fireEvent.click(targetCell);

        expect(handleClick).toHaveBeenCalledTimes(1);
        expect(handleClick).toHaveBeenCalledWith(
            expect.objectContaining({
                id: 42,
            })
        );

        // Verification of status display update
        const statusElement = screen.getByRole('status');
        expect(statusElement).toHaveTextContent('ID #42');
    });

    test('highlights every cell in a room while hovering one of its cells', () => {
        render(<Board />);

        const bedroomCell = document.getElementById('cell-1');
        const bathroomCell = document.getElementById('cell-7');

        fireEvent.mouseEnter(bedroomCell);

        expect(document.querySelectorAll('.room-outline-segment')).toHaveLength(98);
        expect(document.querySelectorAll('.room-outline-top, .room-outline-bottom')).toHaveLength(28);
        expect(document.querySelectorAll('.room-outline-left, .room-outline-right')).toHaveLength(70);
        expect(bedroomCell).toHaveClass('group-hovered');
        expect(bathroomCell).not.toHaveClass('group-hovered');

        fireEvent.mouseLeave(bedroomCell);

        expect(document.querySelectorAll('.room-outline-segment')).toHaveLength(0);
    });

    test('toggles cell ID visibility when clicking "Ver IDs" button', () => {
        render(<Board />);
        const toggleBtn = screen.getByRole('button', { name: /Ver IDs/i });

        expect(screen.queryByText('1')).not.toBeInTheDocument();

        fireEvent.click(toggleBtn);
        expect(screen.getByText('1')).toBeInTheDocument();
        expect(screen.getByText('399')).toBeInTheDocument();
    });

    test('board grid has a default width of 700px and accepts custom width', () => {
        const { rerender } = render(<Board />);
        const grid = screen.getByRole('grid');
        expect(grid).toHaveStyle({ width: '700px' });

        rerender(<Board cols={19} rows={20} width={900} />);
        expect(grid).toHaveStyle({ width: '900px' });
    });

    test('assigns individual textures to cells by ID', () => {
        const textures = {
            1: '/images/textures/puerta1.png',
            42: '/images/textures/baldosa.png',
        };

        render(<Board cellTextures={textures} />);

        const cell1 = document.getElementById('cell-1');
        const cell42 = document.getElementById('cell-42');
        const cell2 = document.getElementById('cell-2');

        expect(cell1).toHaveClass('has-texture');
        expect(cell1).toHaveStyle({ backgroundImage: 'url(/images/textures/puerta1.png)' });

        expect(cell42).toHaveClass('has-texture');
        expect(cell42).toHaveStyle({ backgroundImage: 'url(/images/textures/baldosa.png)' });

        expect(cell2).not.toHaveClass('has-texture');
        expect(cell2.style.backgroundImage).toBe('');
    });

    test('assigns textures to a list of cell IDs and ranges', () => {
        const textures = {
            // Lista mediante función auxiliar
            ...assignTexture([10, 11, 12], '/images/textures/baldosa_madera.png'),
            // Rango mediante función auxiliar
            ...assignRange(20, 22, '/images/textures/alfombra.png'),
            // Lista separada por comas
            '30, 31': '/images/textures/piedra.png',
        };

        render(<Board cellTextures={textures} />);

        // Verificar lista
        [10, 11, 12].forEach((id) => {
            const cell = document.getElementById(`cell-${id}`);
            expect(cell).toHaveClass('has-texture');
            expect(cell).toHaveStyle({ backgroundImage: 'url(/images/textures/baldosa_madera.png)' });
        });

        // Verificar rango
        [20, 21, 22].forEach((id) => {
            const cell = document.getElementById(`cell-${id}`);
            expect(cell).toHaveClass('has-texture');
            expect(cell).toHaveStyle({ backgroundImage: 'url(/images/textures/alfombra.png)' });
        });

        // Verificar string con comas
        [30, 31].forEach((id) => {
            const cell = document.getElementById(`cell-${id}`);
            expect(cell).toHaveClass('has-texture');
            expect(cell).toHaveStyle({ backgroundImage: 'url(/images/textures/piedra.png)' });
        });
    });
});
