import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import GamePlay from './GamePlay';
import api from '../services/api';

vi.mock('../hooks/useAuth', () => ({
    default: () => ({ username: 'player1' }),
}));

vi.mock('../board/Board', () => ({
    default: ({ onCellClick, reachableBoxIds }) => {
        const bonusBox = { id: 181, x: 12, y: 8, type: 'BONUS', room: null };
        return (
            <button
                type="button"
                disabled={!reachableBoxIds.includes(bonusBox.id)}
                onClick={() => onCellClick(bonusBox)}
            >
                Mover a casilla bonus
            </button>
        );
    },
}));

vi.mock('./InvestigationNotebook', () => ({ default: () => null }));

vi.mock('../services/api', () => ({
    default: { get: vi.fn(), post: vi.fn() },
}));

describe('GamePlay bonus card flow', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('shows the drawn card on reaching a bonus cell and keeps it in hand when waiting', async () => {
        const bonusCard = { id: 901, effect: 'EXTRA_DICE_6', immediate: false };
        const player = {
            id: 1,
            character: 'AMAPOLA',
            initialDiceResult: 6,
            user: { username: 'player1' },
            currentBox: { id: 180, x: 11, y: 8, type: 'PATH', room: null },
        };
        const initialState = {
            name: 'Test',
            code: 'TEST01',
            maxPlayers: 3,
            status: 'STARTED',
            players: [player],
            board: { boxes: [player.currentBox, { id: 181, x: 12, y: 8, type: 'BONUS', room: null }] },
            activeTurn: {
                id: 51,
                turnNumber: 1,
                status: 'ACTIVE',
                player,
                diceResult: 1,
                hasMoved: false,
                expiresAt: null,
            },
            myHand: [],
            myBonusCards: [],
            faceUpCards: [],
            weaponTokens: [],
            solutionSaved: false,
        };
        const updatedState = {
            ...initialState,
            myBonusCards: [bonusCard],
            activeTurn: { ...initialState.activeTurn, hasMoved: true },
        };
        let hasMoved = false;

        api.get.mockImplementation((url) => {
            if (url === '/games/TEST01') {
                return Promise.resolve({ data: hasMoved ? updatedState : initialState });
            }
            if (url === '/turns/51/reachable-boxes') {
                return Promise.resolve({
                    data: [{ id: 181, x: 12, y: 8, type: 'BONUS', room: null }],
                });
            }
            throw new Error(`Unexpected GET ${url}`);
        });
        api.post.mockImplementation((url) => {
            if (url === '/turns/51/move') {
                hasMoved = true;
                return Promise.resolve({
                    data: { landedOnBonus: true, drawnBonusCard: bonusCard },
                });
            }
            throw new Error(`Unexpected POST ${url}`);
        });

        render(
            <MemoryRouter initialEntries={['/games/TEST01']}>
                <Routes>
                    <Route path="/games/:gameCode" element={<GamePlay />} />
                </Routes>
            </MemoryRouter>,
        );

        const moveButton = await screen.findByRole('button', { name: 'Mover a casilla bonus' });
        await waitFor(() => expect(moveButton).toBeEnabled());
        fireEvent.click(moveButton);

        expect(await screen.findByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText('¡HAS CAÍDO EN UNA CASILLA BONUS!')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Suma 6' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Jugar carta' })).toBeDisabled();

        fireEvent.click(screen.getByRole('button', { name: 'Esperar' }));

        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(screen.getByText('Suma 6')).toBeInTheDocument();
        expect(document.querySelector('.gameplay-bonus-card img')).toHaveAttribute(
            'src',
            '/images/cartasbonus/suma6.png',
        );
    });
});
