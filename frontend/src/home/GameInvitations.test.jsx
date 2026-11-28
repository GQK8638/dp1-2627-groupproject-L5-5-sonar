import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import SelectCharacter from '../game/SelectCharacter';
import api from '../services/api';
import GameInvitations from './GameInvitations';

vi.mock('../services/api', () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }));

const invitation = { id: 12, gameCode: 'ABC123', gameName: 'Sala de Nico', hostUsername: 'BYP5449' };

function renderMenu() {
    return render(<MemoryRouter><Routes>
        <Route path="/" element={<GameInvitations />} />
        <Route path="/select-character/:gameCode" element={<SelectCharacter />} />
        <Route path="/game/lobby/ABC123" element={<p>Lobby de Nico</p>} />
    </Routes></MemoryRouter>);
}

async function openInvitation() {
    renderMenu();
    fireEvent.click(await screen.findByRole('button', { name: 'Invitaciones (1)' }));
    expect(await screen.findByText('BYP5449 te invita a jugar.')).toBeVisible();
    expect(screen.getByText('Sala de Nico')).toBeVisible();
}

beforeEach(() => {
    vi.resetAllMocks();
    api.get.mockResolvedValue({ data: [invitation] });
});
afterEach(() => vi.useRealTimers());

test('muestra invitaciones que llegan mientras el menú está abierto', async () => {
    vi.useFakeTimers();
    api.get.mockResolvedValueOnce({ data: [] });
    await act(async () => { renderMenu(); });
    expect(screen.getByRole('button', { name: 'Invitaciones (0)' })).toBeVisible();
    await act(async () => { await vi.advanceTimersByTimeAsync(30_000); });
    expect(screen.getByRole('button', { name: 'Invitaciones (1)' })).toBeVisible();
});

test('rechaza la invitación y actualiza el contador', async () => {
    await openInvitation();
    fireEvent.click(screen.getByRole('button', { name: 'Rechazar' }));
    expect(await screen.findByText('No tienes invitaciones pendientes.')).toBeVisible();
    expect(api.delete).toHaveBeenCalledWith('/games/invitations/12');
    expect(screen.getByText('Invitaciones (0)')).toBeInTheDocument();
});

test('conserva la invitación si falla el rechazo', async () => {
    api.delete.mockRejectedValueOnce(new Error('offline'));
    await openInvitation();
    fireEvent.click(screen.getByRole('button', { name: 'Rechazar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido rechazar');
    expect(screen.getByText('Sala de Nico')).toBeVisible();
});

test('confirma el personaje antes de aceptar y abre la sala al completarse', async () => {
    await openInvitation();
    fireEvent.click(screen.getByRole('link', { name: 'Elegir personaje' }));
    expect(api.post).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Seleccionar Rubio' }));
    fireEvent.click(screen.getByRole('button', { name: 'Unirse a la partida' }));
    expect(await screen.findByText('Lobby de Nico')).toBeVisible();
    expect(api.post).toHaveBeenCalledWith('/games/invitations/12/accept', { character: 'RUBIO' });
});

test('muestra el motivo si la sala se llena y permite volver al menú', async () => {
    api.post.mockRejectedValueOnce({ response: { data: { message: 'La partida está completa' } } });
    await openInvitation();
    fireEvent.click(screen.getByRole('link', { name: 'Elegir personaje' }));
    fireEvent.click(screen.getByRole('button', { name: 'Seleccionar Blanco' }));
    fireEvent.click(screen.getByRole('button', { name: 'Unirse a la partida' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('La partida está completa');
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(await screen.findByRole('button', { name: 'Invitaciones (1)' })).toBeVisible();
});
