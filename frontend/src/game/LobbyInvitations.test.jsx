import { beforeEach, describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Lobby from './Lobby';
import useAuth from '../hooks/useAuth';
import api from '../services/api';

vi.mock('../hooks/useAuth', () => ({ default: vi.fn() }));
vi.mock('../services/api', () => ({ default: { get: vi.fn(), post: vi.fn() } }));

const nico = { id: 19, username: 'BYP5449' };
const players = [{ id: 1, user: nico }, { id: 2, user: { id: 5, username: 'player2' } }];
const friends = [
    { id: 5, username: 'player2', online: true },
    { id: 6, username: 'NicoPrueba', online: false },
];

function renderLobby({ username = nico.username, capacity = 4, list = friends } = {}) {
    useAuth.mockReturnValue({ username });
    api.get.mockImplementation(async path => {
        if (path === '/games/ABC123') {
            return { data: { name: 'Sala de Nico', host: nico, status: 'WAITING', maxPlayers: capacity, players } };
        }
        if (path === '/community/presence/friends') return { data: list };
        throw new Error('Ruta inesperada');
    });
    render(
        <MemoryRouter initialEntries={['/game/lobby/ABC123']}>
            <Routes><Route path="/game/lobby/:gameCode" element={<Lobby />} /></Routes>
        </MemoryRouter>
    );
}

describe('Invitar amigos desde el lobby', () => {
    beforeEach(() => vi.resetAllMocks());

    test('envía al amigo elegido aunque esté desconectado y confirma el envío', async () => {
        renderLobby();
        fireEvent.click(await screen.findByRole('button', { name: 'Invitar amigos' }));
        const modal = within(await screen.findByRole('dialog', { name: 'Invitar amigos' }));
        const send = modal.getByRole('button', { name: 'Enviar invitación' });
        expect(send).toBeDisabled();
        const friend = await modal.findByRole('radio', { name: 'NicoPrueba' });
        expect(friend).toHaveAccessibleDescription('Desconectado');
        fireEvent.click(friend);
        expect(modal.queryByRole('radio', { name: /player2/ })).not.toBeInTheDocument();
        fireEvent.click(send);
        expect(await screen.findByText('Invitación enviada a NicoPrueba.')).toBeInTheDocument();
        expect(api.post).toHaveBeenCalledExactlyOnceWith('/games/ABC123/invitations/6');
    });

    test('mantiene visible el motivo del rechazo y permite cerrar sin reenviar', async () => {
        api.post.mockRejectedValue({ response: { data: { message: 'La partida está completa' } } });
        renderLobby();
        const open = await screen.findByRole('button', { name: 'Invitar amigos' });
        fireEvent.click(open);
        fireEvent.click(await screen.findByRole('radio', { name: /NicoPrueba/ }));
        fireEvent.click(screen.getByRole('button', { name: 'Enviar invitación' }));
        expect(await screen.findByRole('alert')).toHaveTextContent('La partida está completa');
        fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(api.post).toHaveBeenCalledTimes(1);
    });

    test('permite cerrar sin enviar cuando no hay amigos disponibles', async () => {
        renderLobby({ list: [] });
        fireEvent.click(await screen.findByRole('button', { name: 'Invitar amigos' }));
        expect(await screen.findByText('No hay amigos disponibles para invitar.')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
        expect(api.post).not.toHaveBeenCalled();
    });

    test('reserva el acceso al anfitrión', async () => {
        renderLobby({ username: 'player2' });
        expect(await screen.findByText('Esperando al anfitrión...')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Invitar amigos' })).not.toBeInTheDocument();
    });

    test('desactiva el acceso si la sala ya está llena', async () => {
        renderLobby({ capacity: players.length });
        expect(await screen.findByRole('button', { name: 'Invitar amigos' })).toBeDisabled();
    });
});
