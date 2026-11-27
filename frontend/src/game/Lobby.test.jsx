import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import api from '../services/api';
import Lobby from './Lobby';

vi.mock('../services/api', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
    },
}));

describe('Lobby', () => {
    test('redirects every player when the game status becomes started', async () => {
        api.get.mockResolvedValue({ data: { status: 'started' } });

        render(
            <MemoryRouter initialEntries={['/game/lobby/ABC123']}>
                <Routes>
                    <Route path="/game/lobby/:gameCode" element={<Lobby />} />
                    <Route path="/game/play/:gameCode" element={<p>Partida abierta</p>} />
                </Routes>
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Partida abierta')).toBeInTheDocument();
        });
        expect(api.get).toHaveBeenCalledWith('/games/ABC123');
    });

    test('allows any connected player to edit game name with optimistic concurrency version', async () => {
        api.get.mockResolvedValue({
            data: {
                name: 'Sala Original',
                code: 'ABC123',
                status: 'WAITING',
                maxPlayers: 4,
                version: 0,
                players: [
                    { id: 1, user: { username: 'player1' }, character: 'AMAPOLA' },
                    { id: 2, user: { username: 'player2' }, character: 'RUBIO' },
                ],
            },
        });
        api.put.mockResolvedValue({
            data: {
                name: 'Sala Renombrada',
                version: 1,
            },
        });

        render(
            <MemoryRouter initialEntries={['/game/lobby/ABC123']}>
                <Routes>
                    <Route path="/game/lobby/:gameCode" element={<Lobby />} />
                </Routes>
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Sala Original')).toBeInTheDocument();
        });

        // Click edit button
        const editBtn = screen.getByRole('button', { name: /Cambiar nombre de la sala/i });
        fireEvent.click(editBtn);

        // Edit input is shown
        const input = screen.getByRole('textbox', { name: /Nuevo nombre de la sala/i });
        expect(input).toHaveValue('Sala Original');

        // Change name
        fireEvent.change(input, { target: { value: 'Sala Renombrada' } });

        // Submit form
        const saveBtn = screen.getByRole('button', { name: /Guardar/i });
        fireEvent.click(saveBtn);

        await waitFor(() => {
            expect(api.put).toHaveBeenCalledWith('/games/ABC123/name', {
                name: 'Sala Renombrada',
                version: 0,
            });
            expect(screen.getByText('Sala Renombrada')).toBeInTheDocument();
        });
    });

    test('displays concurrent conflict error when another player renamed game simultaneously', async () => {
        api.get.mockResolvedValue({
            data: {
                name: 'Sala Concurrente',
                code: 'ABC123',
                status: 'WAITING',
                maxPlayers: 4,
                version: 0,
                players: [{ id: 1, user: { username: 'player1' }, character: 'AMAPOLA' }],
            },
        });
        api.put.mockRejectedValue({
            response: {
                status: 409,
                data: { message: 'La partida ha sido modificada concurrentemente por otro jugador.' },
            },
        });

        render(
            <MemoryRouter initialEntries={['/game/lobby/ABC123']}>
                <Routes>
                    <Route path="/game/lobby/:gameCode" element={<Lobby />} />
                </Routes>
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Sala Concurrente')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByRole('button', { name: /Cambiar nombre de la sala/i }));
        const input = screen.getByRole('textbox', { name: /Nuevo nombre de la sala/i });
        fireEvent.change(input, { target: { value: 'Sala Mi Intento' } });
        fireEvent.click(screen.getByRole('button', { name: /Guardar/i }));

        await waitFor(() => {
            expect(screen.getByText(/¡Conflicto concurrente!/i)).toBeInTheDocument();
        });
    });
});
