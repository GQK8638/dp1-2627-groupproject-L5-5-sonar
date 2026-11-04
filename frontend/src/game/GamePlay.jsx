import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import api from '../services/api';
import Board from '../board/Board';
import { UNCLICKABLE_CELL_IDS } from '../board/boardRooms';
import InvestigationNotebook from './InvestigationNotebook';
import BonusCardEventModal from './BonusCardEventModal';
import './gameplay.css';
import './estilos.css';

import {
    CHARACTER_NAMES,
    CHARACTER_CLASSES,
    WEAPON_NAMES,
    getCardImage,
    getCardDisplayName,
    getCardTypeName,
    getCardClass,
    ROOM_NAMES,
    getBonusCardInfo,
} from './gameConstants';

const getErrorMessage = (error, fallback) =>
    typeof error.response?.data?.message === 'string'
        ? error.response.data.message
        : typeof error.response?.data === 'string' ? error.response.data : fallback;

const REFRESH_INTERVAL = 2000;

const SECRET_PASSAGES = {
    KITCHEN: { targetRoom: 'GARAGE', targetName: 'Garaje' },
    GARAGE: { targetRoom: 'KITCHEN', targetName: 'Cocina' },
    BEDROOM: { targetRoom: 'LOUNGE', targetName: 'Salón' },
    LOUNGE: { targetRoom: 'BEDROOM', targetName: 'Dormitorio' },
};

function findPath(startBox, targetBox, allBoxes, blockedBoxIds = new Set()) {
    if (!startBox || !targetBox) return [];
    if (startBox.id === targetBox.id) return [startBox];

    const boxByCoord = new Map();
    allBoxes.forEach((b) => boxByCoord.set(`${b.x},${b.y}`, b));

    const queue = [];
    const parentMap = new Map();
    const visited = new Set();

    const startingRoom = startBox.room;
    if (startingRoom) {
        const doors = allBoxes.filter(
            (b) => b.type === 'DOOR' && b.room === startingRoom && !blockedBoxIds.has(b.id)
        );
        for (const door of doors) {
            const doorKey = `${door.x},${door.y}`;
            visited.add(doorKey);
            parentMap.set(doorKey, null);
            queue.push(door);
        }
    } else {
        const startKey = `${startBox.x},${startBox.y}`;
        visited.add(startKey);
        queue.push(startBox);
    }

    const deltas = [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
    ];

    while (queue.length > 0) {
        const current = queue.shift();
        const currentKey = `${current.x},${current.y}`;

        if (current.id === targetBox.id || (targetBox.room && current.room === targetBox.room)) {
            const path = [];
            let currKey = currentKey;
            while (currKey) {
                const b = boxByCoord.get(currKey);
                if (b) path.unshift(b);
                currKey = parentMap.get(currKey);
            }
            if (!startingRoom && path[0]?.id !== startBox.id) {
                path.unshift(startBox);
            }
            if (path[path.length - 1]?.id !== targetBox.id) {
                path.push(targetBox);
            }
            return path;
        }

        for (const [dx, dy] of deltas) {
            const nx = current.x + dx;
            const ny = current.y + dy;
            const neighbor = boxByCoord.get(`${nx},${ny}`);
            if (!neighbor) continue;

            const nKey = `${nx},${ny}`;
            if (visited.has(nKey)) continue;
            if (neighbor.type === 'OUT_OF_BOUNDS') continue;
            if (blockedBoxIds.has(neighbor.id)) continue;

            const seqId = ny * 21 + nx + 1;
            if (UNCLICKABLE_CELL_IDS.has(seqId) || UNCLICKABLE_CELL_IDS.has(neighbor.id)) continue;

            if (startingRoom && neighbor.room === startingRoom) continue;

            if (neighbor.type === 'ROOM') {
                if (current.type === 'DOOR' && current.room === neighbor.room) {
                    visited.add(nKey);
                    parentMap.set(nKey, currentKey);
                    queue.push(neighbor);
                }
                continue;
            }

            visited.add(nKey);
            parentMap.set(nKey, currentKey);
            queue.push(neighbor);
        }
    }

    return [startBox, targetBox];
}

export default function GamePlay() {
    const { gameCode } = useParams();
    const navigate = useNavigate();
    const { username } = useAuth();
    const [gameState, setGameState] = useState(null);
    const [error, setError] = useState('');
    const [rolling, setRolling] = useState(false);
    const [finishingTurn, setFinishingTurn] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(null);
    const [notebookOpen, setNotebookOpen] = useState(false);
    const [solutionNoticeOpen, setSolutionNoticeOpen] = useState(false);
    const [reachableBoxes, setReachableBoxes] = useState([]);
    const [bonusCardEvent, setBonusCardEvent] = useState(null);
    const [usingBonusCardId, setUsingBonusCardId] = useState(null);
    const [selectedTeleportRoom, setSelectedTeleportRoom] = useState('');
    const [selectedExtraCharacter, setSelectedExtraCharacter] = useState('');
    const [selectedExtraWeapon, setSelectedExtraWeapon] = useState('');
    const [selectedRevealTarget, setSelectedRevealTarget] = useState('');
    const [selectedRevealCardId, setSelectedRevealCardId] = useState('');
    const [animatingPlayer, setAnimatingPlayer] = useState(null);
    const [isMoving, setIsMoving] = useState(false);
    const [isUsingPassage, setIsUsingPassage] = useState(false);
    const [suggestSuspect, setSuggestSuspect] = useState('');
    const [suggestWeapon, setSuggestWeapon] = useState('');
    const [isSuggesting, setIsSuggesting] = useState(false);
    const [selectedRefuteCardId, setSelectedRefuteCardId] = useState('');
    const [isRefuting, setIsRefuting] = useState(false);
    const hasShownSolutionNotice = useRef(false);
    const playedImmediateBonusCardIds = useRef(new Set());

    const fetchGameState = useCallback(async () => {
        try {
            const response = await api.get(`/games/${encodeURIComponent(gameCode)}`);
            setGameState(response.data);
            if (response.data.solutionSaved && !hasShownSolutionNotice.current) {
                hasShownSolutionNotice.current = true;
                setSolutionNoticeOpen(true);
            }
            setError('');
            return response.data;
        } catch (fetchError) {
            setError(getErrorMessage(fetchError, 'No se ha podido cargar el estado de la partida.'));
            return null;
        }
    }, [gameCode]);

    const rollInitialDice = async () => {
        try {
            setRolling(true);
            setError('');
            await api.post(`/games/${encodeURIComponent(gameCode)}/turns/initial-roll`);
            await fetchGameState();
        } catch (rollError) {
            setError(getErrorMessage(rollError, 'No se ha podido realizar la tirada inicial.'));
        } finally {
            setRolling(false);
        }
    };

    const rollTurnDice = async () => {
        if (!gameState?.activeTurn?.id) return;
        try {
            setRolling(true);
            setError('');
            await api.post(`/turns/${gameState.activeTurn.id}/roll`);
            await fetchGameState();
        } catch (rollError) {
            setError(getErrorMessage(rollError, 'No se ha podido lanzar los dados.'));
        } finally {
            setRolling(false);
        }
    };

    const finishCurrentTurn = async () => {
        if (!gameState?.activeTurn?.id) return;
        try {
            setFinishingTurn(true);
            setError('');
            await api.post(`/turns/${gameState.activeTurn.id}/finish`);
            await fetchGameState();
        } catch (finishError) {
            setError(getErrorMessage(finishError, 'No se ha podido finalizar el turno.'));
        } finally {
            setFinishingTurn(false);
        }
    };

    useEffect(() => {
        const expiresAt = gameState?.activeTurn?.expiresAt;
        if (!expiresAt || gameState?.activeTurn?.status !== 'ACTIVE') {
            setSecondsLeft(null);
            return;
        }

        const calculateRemaining = () => {
            const expiryMs = new Date(expiresAt).getTime();
            const diff = Math.max(0, Math.ceil((expiryMs - Date.now()) / 1000));
            return diff;
        };

        setSecondsLeft(calculateRemaining());

        const timerId = window.setInterval(() => {
            const remaining = calculateRemaining();
            setSecondsLeft(remaining);
            if (remaining === 0) {
                fetchGameState();
            }
        }, 1000);

        return () => {
            window.clearInterval(timerId);
        };
    }, [gameState?.activeTurn?.id, gameState?.activeTurn?.expiresAt, gameState?.activeTurn?.status, fetchGameState]);

    useEffect(() => {
        fetchGameState();

        const intervalId = window.setInterval(fetchGameState, REFRESH_INTERVAL);
        return () => {
            window.clearInterval(intervalId);
        };
    }, [fetchGameState]);

    useEffect(() => {
        if (bonusCardEvent) return;
        const unplayedImmediateCard = gameState?.myBonusCards?.find(
            (card) => card.immediate && !playedImmediateBonusCardIds.current.has(card.id),
        );
        if (unplayedImmediateCard) setBonusCardEvent(unplayedImmediateCard);
    }, [bonusCardEvent, gameState?.myBonusCards]);

    useEffect(() => {
        const turn = gameState?.activeTurn;
        const isCurrentPlayersTurn = turn?.player?.user?.username === username;
        if (!isCurrentPlayersTurn || turn?.diceResult == null || turn?.hasMoved) {
            setReachableBoxes([]);
            return undefined;
        }

        let cancelled = false;
        api.get(`/turns/${turn.id}/reachable-boxes`)
            .then((response) => {
                if (!cancelled) setReachableBoxes(response.data || []);
            })
            .catch((fetchError) => {
                if (!cancelled) {
                    setError(getErrorMessage(fetchError, 'No se pudieron cargar las casillas alcanzables.'));
                }
            });

        return () => {
            cancelled = true;
        };
    }, [
        gameState?.activeTurn?.id,
        gameState?.activeTurn?.diceResult,
        gameState?.activeTurn?.hasMoved,
        gameState?.activeTurn?.player?.user?.username,
        username,
    ]);

    const useSecretPassage = async () => {
        if (!gameState?.activeTurn?.id) return;
        try {
            setIsUsingPassage(true);
            setError('');
            await api.post(`/turns/${gameState.activeTurn.id}/secret-passage`);
            await fetchGameState();
        } catch (passageError) {
            setError(getErrorMessage(passageError, 'No se ha podido usar el pasadizo secreto.'));
        } finally {
            setIsUsingPassage(false);
        }
    };

    const moveToCell = async (cell) => {
        if (isMoving) return;
        if (!gameState?.activeTurn?.id) return;

        // Si la celda clickeada es de una sala (ROOM), buscar la DOOR reachable de esa sala
        let targetBox = reachableBoxes.find((box) => box.id === cell.id);
        if (!targetBox && (cell.room || cell.group)) {
            const roomName = cell.room || cell.group;
            targetBox = reachableBoxes.find((box) => box.room === roomName);
        }
        if (!targetBox) return;

        const turnPlayer = gameState.activeTurn.player;
        const startBox = turnPlayer?.currentBox;
        const allBoxes = gameState.board?.boxes || [];

        const blockedIds = new Set(
            (gameState.players || [])
                .filter((p) => p.id !== turnPlayer?.id && p.currentBox?.room == null && p.currentBox?.id != null)
                .map((p) => p.currentBox.id)
        );

        const path = findPath(startBox, targetBox, allBoxes, blockedIds);

        try {
            setIsMoving(true);
            setError('');

            if (path.length > 1) {
                for (let i = 1; i < path.length; i++) {
                    const step = path[i];
                    setAnimatingPlayer({
                        id: turnPlayer.id,
                        x: step.x,
                        y: step.y,
                        boxId: step.id,
                    });
                    await new Promise((resolve) => setTimeout(resolve, 110));
                }
            }

            const previousBonusCardIds = new Set(myBonusCards.map((card) => card.id));
            const response = await api.post(`/turns/${gameState.activeTurn.id}/move`, null, {
                params: { boxId: targetBox.id },
            });
            setReachableBoxes([]);
            const updatedGameState = await fetchGameState();
            const landedOnBonus = typeof response.data?.landedOnBonus === 'boolean'
                ? response.data.landedOnBonus
                : targetBox.type === 'BONUS';
            if (landedOnBonus) {
                const newlyAddedCard = updatedGameState?.myBonusCards?.find(
                    (card) => !previousBonusCardIds.has(card.id),
                );
                setBonusCardEvent(
                    response.data?.drawnBonusCard
                        || newlyAddedCard
                        || { unavailable: true },
                );
            }
        } catch (moveError) {
            setError(getErrorMessage(moveError, 'No se ha podido confirmar el movimiento.'));
        } finally {
            setAnimatingPlayer(null);
            setIsMoving(false);
        }
    };

    const useBonusCard = async (card, options = {}) => {
        if (!gameState?.activeTurn?.id) return;
        const room = options.room ?? selectedTeleportRoom;
        if (card.effect === 'TELEPORT_ANY_ROOM' && !room) {
            setError('Elige una habitación para usar esta carta.');
            return;
        }
        if (card.effect === 'REVEAL_CARD' && !options.targetPlayerId) {
            setError('Elige a qué jugador quieres pedir que revele una carta.');
            return;
        }

        try {
            setUsingBonusCardId(card.id);
            setError('');
            const params = {};
            if (card.effect === 'TELEPORT_ANY_ROOM') params.room = room;
            if (card.effect === 'REVEAL_CARD') params.targetPlayerId = options.targetPlayerId;
            await api.post(
                `/turns/${gameState.activeTurn.id}/bonus-cards/${card.id}/use`,
                null,
                Object.keys(params).length ? { params } : undefined,
            );
            if (bonusCardEvent?.id === card.id) {
                playedImmediateBonusCardIds.current.add(card.id);
                setBonusCardEvent(null);
            }
            resetBonusCardSelection();
            if (card.effect === 'EXTRA_TURN') {
                await api.post(`/turns/${gameState.activeTurn.id}/finish`);
            }
            await fetchGameState();
        } catch (useError) {
            setError(getErrorMessage(useError, 'No se ha podido usar la carta bonus.'));
        } finally {
            setUsingBonusCardId(null);
        }
    };

    const resetBonusCardSelection = () => {
        setSelectedTeleportRoom('');
        setSelectedExtraCharacter('');
        setSelectedExtraWeapon('');
        setSelectedRevealTarget('');
    };

    const playDrawnBonusCard = async () => {
        if (!bonusCardEvent?.id || !gameState?.activeTurn?.id) return;
        if (bonusCardEvent.effect === 'EXTRA_QUESTION') {
            if (!selectedExtraCharacter || !selectedExtraWeapon || !selectedTeleportRoom) {
                setError('Selecciona un sospechoso, un arma y una habitación para formular la pregunta extra.');
                return;
            }
            try {
                setUsingBonusCardId(bonusCardEvent.id);
                setError('');
                await api.post(`/games/${encodeURIComponent(gameCode)}/suggestions/bonus-question`, {
                    bonusCardId: bonusCardEvent.id,
                    character: selectedExtraCharacter,
                    weapon: selectedExtraWeapon,
                    room: selectedTeleportRoom,
                });
                playedImmediateBonusCardIds.current.add(bonusCardEvent.id);
                setBonusCardEvent(null);
                resetBonusCardSelection();
                await fetchGameState();
            } catch (useError) {
                setError(getErrorMessage(useError, 'No se ha podido formular la pregunta extra.'));
            } finally {
                setUsingBonusCardId(null);
            }
            return;
        }
        if (bonusCardEvent.effect === 'REVEAL_CARD') {
            await useBonusCard(bonusCardEvent, { targetPlayerId: Number(selectedRevealTarget) });
            return;
        }
        if (bonusCardEvent.effect === 'TELEPORT_ANY_ROOM') {
            await useBonusCard(bonusCardEvent, { room: selectedTeleportRoom });
            return;
        }
        if (bonusCardEvent.effect === 'EXTRA_DICE_6') {
            await useBonusCard(bonusCardEvent);
            return;
        }
        if (bonusCardEvent.effect !== 'EXTRA_TURN') return;
        await useBonusCard(bonusCardEvent);
    };

    const handlePeekCard = async (card) => {
        if (!card?.id) return;
        try {
            setUsingBonusCardId(card.id);
            setError('');
            await api.post(`/games/${encodeURIComponent(gameCode)}/suggestions/peek`, null, {
                params: { bonusCardId: card.id },
            });
            await fetchGameState();
        } catch (useError) {
            setError(getErrorMessage(useError, 'No se ha podido usar Echa un vistazo.'));
        } finally {
            setUsingBonusCardId(null);
        }
    };

    const handleRevealSelectedCard = async () => {
        const pendingReveal = gameState?.pendingBonusReveals?.[0];
        if (!pendingReveal || !selectedRevealCardId) return;
        try {
            setUsingBonusCardId(`reveal-${pendingReveal.id}`);
            setError('');
            await api.post(
                `/games/${encodeURIComponent(gameCode)}/bonus-card-reveals/${pendingReveal.id}/reveal`,
                { cardId: Number(selectedRevealCardId) },
            );
            setSelectedRevealCardId('');
            await fetchGameState();
        } catch (revealError) {
            setError(getErrorMessage(revealError, 'No se ha podido revelar la carta.'));
        } finally {
            setUsingBonusCardId(null);
        }
    };

    const handleSuggest = async () => {
        const room = activePlayer?.currentBox?.room;
        if (!suggestSuspect || !suggestWeapon || !room) return;
        try {
            setIsSuggesting(true);
            setError('');
            await api.post(`/games/${encodeURIComponent(gameCode)}/suggestions`, {
                character: suggestSuspect,
                weapon: suggestWeapon,
                room,
            });
            setSuggestSuspect('');
            setSuggestWeapon('');
            await fetchGameState();
        } catch (suggestError) {
            setError(getErrorMessage(suggestError, 'No se ha podido formular la hipótesis.'));
        } finally {
            setIsSuggesting(false);
        }
    };

    const handleRefute = async () => {
        const cardId = selectedRefuteCardId || (matchingCards.length === 1 ? matchingCards[0].id : null);
        if (!cardId) return;
        try {
            setIsRefuting(true);
            setError('');
            await api.post(`/games/${encodeURIComponent(gameCode)}/suggestions/refute`, {
                cardId: Number(cardId),
            });
            setSelectedRefuteCardId('');
            await fetchGameState();
        } catch (refuteError) {
            setError(getErrorMessage(refuteError, 'No se ha podido refutar la hipótesis.'));
        } finally {
            setIsRefuting(false);
        }
    };

    const handlePass = async (useSkipBonus = false) => {
        try {
            setIsRefuting(true);
            setError('');
            const params = useSkipBonus && skipRefutationBonusCard ? { bonusCardId: skipRefutationBonusCard.id } : undefined;
            await api.post(`/games/${encodeURIComponent(gameCode)}/suggestions/pass`, null, { params });
            setSelectedRefuteCardId('');
            await fetchGameState();
        } catch (passError) {
            setError(getErrorMessage(passError, 'No se ha podido pasar la refutación.'));
        } finally {
            setIsRefuting(false);
        }
    };

    if (error && !gameState) {
        return (
            <main className="gameplay-page gameplay-error-container">
                <div className="gameplay-error-card" role="alert">
                    <h1>Error de conexión</h1>
                    <p>{error}</p>
                    <button className="btn-cancel" onClick={() => navigate('/')}>
                        Volver al inicio
                    </button>
                </div>
            </main>
        );
    }

    if (!gameState) {
        return (
            <main className="gameplay-page gameplay-loading-container">
                <div className="gameplay-loading-spinner" aria-hidden="true" />
                <p>Cargando partida...</p>
            </main>
        );
    }

    const players = gameState.players || [];
    const activePlayer = gameState.activeTurn?.player;
    const playersWaitingForInitialRoll = players.filter((player) => player.initialDiceResult == null);
    const isInitialRoll = playersWaitingForInitialRoll.length > 0;
    const myPlayer = players.find((p) => p.user?.username === username);
    const canRollInitial = isInitialRoll && myPlayer && myPlayer.initialDiceResult == null;
    const isMyTurn = activePlayer?.user?.username === username;
    const myHand = gameState.myHand || [];
    const myBonusCards = gameState.myBonusCards || [];
    const faceUpCards = gameState.faceUpCards || [];
    const allCardCount = myHand.length + myBonusCards.length;
    const currentRoom = activePlayer?.currentBox?.room;
    const isInCardRoom = currentRoom && currentRoom !== 'CENTER';
    const activeSuggestion = gameState.activeSuggestion || gameState.activeTurn?.suggestion;
    const hasSuggested = Boolean(activeSuggestion);
    const isHypothesisPending = activeSuggestion?.status === 'PENDING';
    const isMyTurnToRefute = isHypothesisPending && (
        activeSuggestion?.currentResponderId === myPlayer?.id ||
        activeSuggestion?.currentResponder?.id === myPlayer?.id
    );
    const isMySuggestion = Boolean(
        (activeSuggestion?.suggestedByPlayerId && activeSuggestion.suggestedByPlayerId === myPlayer?.id) ||
        (activePlayer?.id && activePlayer.id === myPlayer?.id)
    );
    const skipRefutationBonusCard = myBonusCards.find((card) => card.effect === 'SKIP_REFUTATION');
    const pendingBonusReveals = gameState.pendingBonusReveals || [];
    const pendingBonusReveal = pendingBonusReveals[0];
    const publicBonusReveals = gameState.publicBonusReveals || [];
    const selectableRevealPlayers = players.filter((player) =>
        player.id !== myPlayer?.id && !player.eliminated
    );
    const bonusRoomOptions = Object.entries(ROOM_NAMES).filter(([room]) => room !== 'CENTER');
    const bonusCharacterOptions = Object.entries(CHARACTER_NAMES);
    const bonusWeaponOptions = Object.entries(WEAPON_NAMES);
    const matchingCards = (isMyTurnToRefute && activeSuggestion)
        ? myHand.filter((card) =>
            (card.character && card.character === activeSuggestion.character) ||
            (card.weapon && card.weapon === activeSuggestion.weapon) ||
            (card.room && card.room === activeSuggestion.room)
        )
        : [];
    const canSuggest = isMyTurn && isInCardRoom && !hasSuggested && !isMoving && !rolling;
    const canPlayDrawnBonusCard = Boolean(
        bonusCardEvent?.id
        && isMyTurn
        && (
            (bonusCardEvent.effect === 'EXTRA_TURN' && !isHypothesisPending)
            || bonusCardEvent.effect === 'EXTRA_DICE_6'
            || (bonusCardEvent.effect === 'TELEPORT_ANY_ROOM' && selectedTeleportRoom)
            || (bonusCardEvent.effect === 'EXTRA_QUESTION'
                && selectedExtraCharacter && selectedExtraWeapon && selectedTeleportRoom && !hasSuggested)
            || (bonusCardEvent.effect === 'REVEAL_CARD' && selectedRevealTarget)
        )
    );

    return (
        <div className="gameplay-page">
            <BonusCardEventModal
                card={bonusCardEvent}
                onPlay={playDrawnBonusCard}
                onWait={() => setBonusCardEvent(null)}
                isPlaying={usingBonusCardId === bonusCardEvent?.id}
                canPlay={canPlayDrawnBonusCard}
                rooms={bonusRoomOptions}
                characters={bonusCharacterOptions}
                weapons={bonusWeaponOptions}
                players={selectableRevealPlayers}
                selectedRoom={selectedTeleportRoom}
                onRoomChange={setSelectedTeleportRoom}
                selectedCharacter={selectedExtraCharacter}
                onCharacterChange={setSelectedExtraCharacter}
                selectedWeapon={selectedExtraWeapon}
                onWeaponChange={setSelectedExtraWeapon}
                selectedTarget={selectedRevealTarget}
                onTargetChange={setSelectedRevealTarget}
            />
            {!bonusCardEvent && pendingBonusReveal && (
                <div className="solution-notice-backdrop" role="presentation">
                    <section className="solution-notice bonus-card-notice" role="dialog" aria-modal="true" aria-labelledby="reveal-card-title">
                        <p className="solution-notice-eyebrow">CARTA BONUS</p>
                        <h2 id="reveal-card-title">Debes revelar una carta</h2>
                        <p>{pendingBonusReveal.requesterPlayerName} ha usado «Haz que alguien revele una carta». Elige una carta de tu mano; todos los jugadores podrán verla.</p>
                        <label className="bonus-card-event-field">
                            Carta que vas a revelar
                            <select
                                value={selectedRevealCardId}
                                onChange={(event) => setSelectedRevealCardId(event.target.value)}
                            >
                                <option value="">Elige una carta</option>
                                {myHand.map((card) => (
                                    <option key={card.id} value={card.id}>
                                        {getCardTypeName(card)}: {getCardDisplayName(card)}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <button
                            type="button"
                            className="gameplay-roll-button"
                            onClick={handleRevealSelectedCard}
                            disabled={!selectedRevealCardId || usingBonusCardId === `reveal-${pendingBonusReveal.id}`}
                        >
                            {usingBonusCardId === `reveal-${pendingBonusReveal.id}` ? 'Revelando...' : 'Revelar a todos'}
                        </button>
                    </section>
                </div>
            )}
            {publicBonusReveals.length > 0 && (
                <section className="gameplay-public-reveals" aria-live="polite">
                    {publicBonusReveals.map((reveal) => (
                        <p className="gameplay-suggestion-summary" key={reveal.id}>
                            <strong>{reveal.targetPlayerName}</strong> ha revelado públicamente la carta{' '}
                            <strong>{getCardTypeName(reveal.revealedCard)}: {getCardDisplayName(reveal.revealedCard)}</strong>.
                        </p>
                    ))}
                </section>
            )}
            {solutionNoticeOpen && gameState.solutionSaved && (
                <div className="solution-notice-backdrop" role="presentation">
                    <section className="solution-notice" role="dialog" aria-modal="true" aria-labelledby="solution-notice-title">
                        <div className="solution-envelope" aria-hidden="true">
                            <div className="solution-envelope-flap" />
                            <span className="solution-envelope-seal">◆</span>
                            <span className="solution-envelope-stamp">CONFIDENCIAL</span>
                        </div>
                        <p className="solution-notice-eyebrow">SOBRE CONFIDENCIAL</p>
                        <h2 id="solution-notice-title">La solución ya está guardada</h2>
                        <p>Se ha elegido una carta de sospechoso, una de arma y una de habitación. El sobre permanecerá cerrado hasta la acusación.</p>
                        <p className="solution-notice-deal">El resto de cartas ya se ha repartido entre los jugadores.</p>
                        <button className="gameplay-roll-button" onClick={() => setSolutionNoticeOpen(false)}>
                            Ver tablero
                        </button>
                    </section>
                </div>
            )}
            <header className="gameplay-topbar">
                <div className="gameplay-topbar-info">
                    <h1>{gameState.name}</h1>
                    <span className="gameplay-code-badge">
                        Código: <strong>{gameCode}</strong>
                    </span>
                </div>

                <div className={`gameplay-turn-badge ${isMyTurn ? 'gameplay-turn-active' : ''}`}>
                    {activePlayer ? (
                        <>
                            <span>
                                Turno #{gameState.activeTurn?.turnNumber}: <strong>{activePlayer.user?.username}</strong> ({CHARACTER_NAMES[activePlayer.character] || activePlayer.character}){isMyTurn ? ' (Tú)' : ''}
                            </span>
                            {secondsLeft !== null && (
                                <span className={`gameplay-timer-badge ${secondsLeft <= 10 ? 'is-warning' : ''}`} title="Tiempo restante del turno">
                                    <strong>{secondsLeft}s</strong>
                                </span>
                            )}
                        </>
                    ) : (
                        <span>Ronda inicial: tirada de dados</span>
                    )}
                </div>

                <button className="btn-cancel" onClick={() => navigate('/')}>
                    Salir al menú
                </button>
            </header>

            <main className="gameplay-main">
                <section className="gameplay-board-section" aria-label="Tablero de juego">
                    <Board
                        boxes={gameState.board?.boxes || []}
                        players={gameState.players || []}
                        weapons={gameState.weaponTokens || []}
                        activeTurn={gameState.activeTurn}
                        cols={21}
                        rows={19}
                        currentUsername={username}
                        onCellClick={moveToCell}
                        reachableBoxIds={reachableBoxes.map((box) => box.id)}
                        onNotebookOpen={() => setNotebookOpen(true)}
                        onInitialRoll={rollInitialDice}
                        isRollingInitial={rolling}
                        secondsLeft={secondsLeft}
                        animatingPlayer={animatingPlayer}
                    />
                </section>

                <InvestigationNotebook
                    gameCode={gameCode}
                    username={username}
                    myHand={myHand}
                    isOpen={notebookOpen}
                    onClose={() => setNotebookOpen(false)}
                />

                <section className="gameplay-roll-panel" aria-live="polite">
                    {isInitialRoll ? (
                        <>
                            <strong>Ronda inicial · Determinando primer turno</strong>
                            {canRollInitial ? (
                                <>
                                    <span>Lanza los dados para competir por el primer turno:</span>
                                    <button className="gameplay-roll-button" onClick={rollInitialDice} disabled={rolling}>
                                        {rolling ? 'Lanzando...' : '🎲 Pulse para tirar los dados'}
                                    </button>
                                </>
                            ) : myPlayer?.initialDiceResult != null ? (
                                <span>Tu resultado: <b>{myPlayer.initialDiceResult}</b>. Esperando al resto de jugadores...</span>
                            ) : (
                                <span>Esperando tiradas de los jugadores...</span>
                            )}
                        </>
                    ) : (
                        <>
                            <div className="gameplay-turn-header">
                                <strong>{isMyTurn ? '¡Es tu turno!' : `Turno de ${activePlayer?.user?.username || '...'}`}</strong>
                                {secondsLeft !== null && (
                                    <div className={`gameplay-countdown-display ${secondsLeft <= 10 ? 'is-warning' : ''}`} role="timer" aria-live="polite">
                                        <span className="gameplay-countdown-icon">⏱️</span>
                                        <span className="gameplay-countdown-text">
                                            Tiempo restante: <strong>{secondsLeft}s</strong>
                                        </span>
                                    </div>
                                )}
                            </div>
                            <button className="gameplay-roll-button" onClick={rollTurnDice} disabled={!isMyTurn || rolling || isMoving || gameState.activeTurn?.diceResult != null || gameState.activeTurn?.hasMoved}>
                                {rolling ? 'Lanzando...' : gameState.activeTurn?.diceResult != null ? `Resultado: ${gameState.activeTurn.diceResult}` : '🎲 Lanzar dados'}
                            </button>
                            {isMyTurn && activePlayer?.currentBox?.room && SECRET_PASSAGES[activePlayer.currentBox.room] && !gameState.activeTurn?.hasMoved && gameState.activeTurn?.diceResult == null && (
                                <button
                                    type="button"
                                    className="gameplay-secret-passage-button"
                                    onClick={useSecretPassage}
                                    disabled={isUsingPassage || rolling || isMoving}
                                    title={`Usar pasadizo secreto a ${SECRET_PASSAGES[activePlayer.currentBox.room].targetName}`}
                                >
                                    {isUsingPassage ? 'Entrando al pasadizo...' : `Pasadizo secreto a ${SECRET_PASSAGES[activePlayer.currentBox.room].targetName}`}
                                </button>
                            )}
                            {isMyTurn && gameState.activeTurn?.diceResult != null && (
                                !gameState.activeTurn?.hasMoved && reachableBoxes.length > 0 && (
                                    <span className="gameplay-roll-hint">Selecciona una casilla iluminada para confirmar tu movimiento.</span>
                                )
                            )}
                            {isMyTurn && (gameState.activeTurn?.diceResult != null || gameState.activeTurn?.hasMoved) && (
                                <button
                                    className="gameplay-finish-turn-button"
                                    onClick={finishCurrentTurn}
                                    disabled={finishingTurn || isHypothesisPending}
                                    title={isHypothesisPending ? 'Debes esperar a que se resuelva la hipótesis para finalizar el turno' : 'Finalizar turno'}
                                >
                                    {finishingTurn ? 'Finalizando...' : 'Finalizar turno'}
                                </button>
                            )}
                            {isMyTurn && isHypothesisPending && (
                                <span className="gameplay-roll-hint">Esperando a que se resuelva la hipótesis para poder finalizar el turno.</span>
                            )}
                            {isMyTurn && !rolling && gameState.activeTurn?.diceResult == null && (
                                <span className="gameplay-roll-hint">Pulsa para tirar los dados antes de que se agote el tiempo.</span>
                            )}
                            {canSuggest && (
                                <div className="gameplay-suggestion-panel">
                                    <div className="gameplay-suggestion-header">
                                        <strong>Formular Hipótesis</strong>
                                        <span className="gameplay-suggestion-room">
                                            Habitación: <b>{ROOM_NAMES[currentRoom] || currentRoom}</b>
                                        </span>
                                    </div>
                                    <div className="gameplay-suggestion-controls">
                                        <select
                                            aria-label="Seleccionar sospechoso"
                                            value={suggestSuspect}
                                            onChange={(e) => setSuggestSuspect(e.target.value)}
                                            disabled={isSuggesting}
                                        >
                                            <option value="">Elige sospechoso...</option>
                                            {Object.entries(CHARACTER_NAMES).map(([charKey, charName]) => (
                                                <option key={charKey} value={charKey}>{charName}</option>
                                            ))}
                                        </select>
                                        <select
                                            aria-label="Seleccionar arma"
                                            value={suggestWeapon}
                                            onChange={(e) => setSuggestWeapon(e.target.value)}
                                            disabled={isSuggesting}
                                        >
                                            <option value="">Elige arma...</option>
                                            {Object.entries(WEAPON_NAMES).map(([weapKey, weapName]) => (
                                                <option key={weapKey} value={weapKey}>{weapName}</option>
                                            ))}
                                        </select>
                                        <button
                                            type="button"
                                            className="gameplay-roll-button"
                                            onClick={handleSuggest}
                                            disabled={!suggestSuspect || !suggestWeapon || isSuggesting}
                                        >
                                            {isSuggesting ? 'Formulando...' : 'Formular Hipótesis'}
                                        </button>
                                    </div>
                                </div>
                            )}
                            {hasSuggested && activeSuggestion && (
                                <>
                                    <div className="gameplay-suggestion-summary">
                                        <span>
                                            Hipótesis del turno: <strong>{CHARACTER_NAMES[activeSuggestion.character] || activeSuggestion.character}</strong> con <strong>{WEAPON_NAMES[activeSuggestion.weapon] || activeSuggestion.weapon}</strong> en <strong>{ROOM_NAMES[activeSuggestion.room] || activeSuggestion.room}</strong>
                                        </span>
                                    </div>

                                    {isHypothesisPending && isMyTurnToRefute && (
                                        <div className="gameplay-suggestion-panel">
                                            <div className="gameplay-suggestion-header">
                                                <strong>Tu turno para refutar</strong>
                                                <span className="gameplay-suggestion-room">
                                                    Hipótesis de: <b>{activeSuggestion.suggestedByPlayerName || gameState.activeTurn?.player?.user?.username || 'Jugador activo'}</b>
                                                </span>
                                            </div>
                                            {matchingCards.length > 0 ? (
                                                <div className="gameplay-suggestion-controls">
                                                    <select
                                                        aria-label="Seleccionar carta para refutar"
                                                        value={selectedRefuteCardId || (matchingCards.length === 1 ? matchingCards[0].id : '')}
                                                        onChange={(e) => setSelectedRefuteCardId(e.target.value ? Number(e.target.value) : '')}
                                                        disabled={isRefuting}
                                                    >
                                                        {matchingCards.length > 1 && <option value="">Elige carta para mostrar...</option>}
                                                        {matchingCards.map((card) => (
                                                            <option key={card.id} value={card.id}>
                                                                {getCardTypeName(card)}: {getCardDisplayName(card)}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <button
                                                        type="button"
                                                        className="gameplay-roll-button"
                                                        onClick={handleRefute}
                                                        disabled={(!selectedRefuteCardId && matchingCards.length !== 1) || isRefuting}
                                                    >
                                                        {isRefuting ? 'Mostrando...' : 'Mostrar carta'}
                                                    </button>
                                                    {skipRefutationBonusCard && (
                                                        <button
                                                            type="button"
                                                            className="gameplay-secret-passage-button"
                                                            onClick={() => handlePass(true)}
                                                            disabled={isRefuting}
                                                            title="Usar carta bonus para pasar sin refutar"
                                                        >
                                                            {isRefuting ? 'Usando bonus...' : 'Usar carta bonus (Pasar)'}
                                                        </button>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="gameplay-suggestion-controls">
                                                    <span className="gameplay-roll-hint">No tienes cartas que coincidan con la hipótesis.</span>
                                                    <button
                                                        type="button"
                                                        className="gameplay-roll-button"
                                                        onClick={() => handlePass(false)}
                                                        disabled={isRefuting}
                                                    >
                                                        {isRefuting ? 'Pasando...' : 'No puedo refutar (Pasar)'}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {isHypothesisPending && !isMyTurnToRefute && (
                                        <span className="gameplay-roll-hint">
                                            {isMySuggestion
                                                ? `Esperando a que ${activeSuggestion.currentResponderName || 'el siguiente jugador'} intente refutar tu hipótesis...`
                                                : `Turno de ${activeSuggestion.currentResponderName || 'otro jugador'} para intentar refutar la hipótesis...`}
                                        </span>
                                    )}

                                    {activeSuggestion.status === 'REFUTED' && (
                                        <div className="gameplay-suggestion-summary">
                                            {isMySuggestion ? (
                                                <span>
                                                    <strong>Tu hipótesis ha sido refutada:</strong> {activeSuggestion.refutedByPlayerName || 'Un jugador'} te ha mostrado la carta{' '}
                                                    <strong>{activeSuggestion.shownCard ? `${getCardTypeName(activeSuggestion.shownCard)}: ${getCardDisplayName(activeSuggestion.shownCard)}` : 'una carta'}</strong> en secreto.
                                                </span>
                                            ) : (activeSuggestion.refutedByPlayerId === myPlayer?.id || activeSuggestion.currentResponder?.id === myPlayer?.id) ? (
                                                <span>Has refutado la hipótesis mostrándole una carta en secreto a <strong>{activeSuggestion.suggestedByPlayerName || gameState.activeTurn?.player?.user?.username}</strong>.</span>
                                            ) : activeSuggestion.shownCard ? (
                                                <span>
                                                    Has usado «Echa un vistazo» y has visto la carta{' '}
                                                    <strong>{getCardTypeName(activeSuggestion.shownCard)}: {getCardDisplayName(activeSuggestion.shownCard)}</strong>.
                                                </span>
                                            ) : (
                                                <span>La hipótesis de <strong>{activeSuggestion.suggestedByPlayerName || gameState.activeTurn?.player?.user?.username}</strong> ha sido refutada por <strong>{activeSuggestion.refutedByPlayerName || 'otro jugador'}</strong>.</span>
                                            )}
                                        </div>
                                    )}
                                    {activeSuggestion.status === 'REFUTED'
                                        && activeSuggestion.peekAvailable
                                        && activeSuggestion.refutedByPlayerId !== myPlayer?.id
                                        && activeSuggestion.suggestedByPlayerId !== myPlayer?.id
                                        && myBonusCards.some((card) => card.effect === 'PEEK_CARD')
                                        && (
                                            <button
                                                type="button"
                                                className="gameplay-bonus-use-button"
                                                onClick={() => handlePeekCard(myBonusCards.find((card) => card.effect === 'PEEK_CARD'))}
                                                disabled={Boolean(usingBonusCardId)}
                                            >
                                                Echa un vistazo a la carta
                                            </button>
                                        )}

                                    {activeSuggestion.status === 'NOT_REFUTED' && (
                                        <div className="gameplay-suggestion-summary">
                                            <span><strong>Nadie ha podido refutar la hipótesis</strong> formulada por {activeSuggestion.suggestedByPlayerName || gameState.activeTurn?.player?.user?.username}.</span>
                                        </div>
                                    )}
                                </>
                            )}
                        </>
                    )}
                    {error && <span className="gameplay-inline-error" role="alert">{error}</span>}
                </section>

                <section className="gameplay-bottom-panel">
                    <article className="gameplay-panel-card">
                        <h2>
                            <span>Jugadores</span>
                            <span className="gameplay-panel-badge">{players.length}/{gameState.maxPlayers}</span>
                        </h2>
                        <div className="gameplay-players-list">
                            {players.map((player) => {
                                const character = String(player.character ?? '').toUpperCase();
                                const isCurrentTurn = activePlayer?.id === player.id;
                                const isInactiveTurn = Boolean(activePlayer?.id) && !isCurrentTurn;
                                const isMe = player.user?.username === username;

                                return (
                                    <div
                                        key={player.id}
                                        className={`gameplay-player-item ${isCurrentTurn ? 'is-current-turn' : ''} ${isInactiveTurn ? 'is-inactive-turn' : ''} ${isMe ? 'is-me' : ''}`}
                                    >
                                        <div
                                            className={`gameplay-player-token ${CHARACTER_CLASSES[character] ?? ''}`}
                                            title={CHARACTER_NAMES[character] ?? character}
                                            aria-label={CHARACTER_NAMES[character] ?? character}
                                        />
                                        <div className="gameplay-player-details">
                                            <span className="gameplay-player-username">
                                                {player.user?.username} {isMe && '(Tú)'}
                                            </span>
                                            <span className="gameplay-player-character">
                                                {CHARACTER_NAMES[character] ?? character}
                                            </span>
                                        </div>
                                        {isCurrentTurn && <span className="gameplay-panel-badge">Turno</span>}
                                    </div>
                                );
                            })}
                        </div>
                    </article>

                    <article className="gameplay-panel-card">
                        <h2>
                            <span>Mi Mano</span>
                            <span className="gameplay-panel-badge">{allCardCount} cartas</span>
                        </h2>
                        <div className="gameplay-cards-container">
                            {myHand.length === 0 ? (
                                myBonusCards.length === 0 && <p className="gameplay-empty-cards">No tienes cartas asignadas.</p>
                            ) : (
                                <div className="gameplay-cards-grid">
                                    {myHand.map((card) => (
                                        <div
                                            key={`hand-${card.id}`}
                                            className={`gameplay-card-item ${getCardClass(card)}`}
                                        >
                                            <span className="gameplay-card-type-tag">{getCardTypeName(card)}</span>
                                            {getCardImage(card) && (
                                                <img
                                                    className="gameplay-card-image"
                                                    src={getCardImage(card)}
                                                    alt={getCardDisplayName(card)}
                                                />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {myBonusCards.length > 0 && (
                                <div className="gameplay-cards-grid">
                                    {myBonusCards.map((card) => {
                                        const info = getBonusCardInfo(card);
                                        const canPeekNow = card.effect === 'PEEK_CARD'
                                            && activeSuggestion?.status === 'REFUTED'
                                            && activeSuggestion.peekAvailable
                                            && activeSuggestion.suggestedByPlayerId !== myPlayer?.id
                                            && activeSuggestion.refutedByPlayerId !== myPlayer?.id;
                                        const canUseNow = isMyTurn && (
                                            (card.effect === 'EXTRA_TURN' && !isHypothesisPending)
                                            || (gameState.activeTurn?.diceResult == null
                                                && !gameState.activeTurn?.hasMoved
                                                && card.effect === 'EXTRA_DICE_6')
                                        ) || canPeekNow;

                                        return (
                                            <article
                                                key={`bonus-${card.id}`}
                                                className={`gameplay-card-item gameplay-bonus-card ${canUseNow ? 'is-usable' : 'is-unavailable'}`}
                                            >
                                                <span className="gameplay-card-type-tag">Carta bonus</span>
                                                {info.image && <img className="gameplay-card-image" src={info.image} alt="" />}
                                                <strong className="gameplay-card-name">{info.name}</strong>
                                                <p>{info.description}</p>
                                                {card.effect === 'TELEPORT_ANY_ROOM' && (
                                                    <select
                                                        aria-label="Habitación de destino"
                                                        value={selectedTeleportRoom}
                                                        onChange={(event) => setSelectedTeleportRoom(event.target.value)}
                                                        disabled={!canUseNow}
                                                    >
                                                        <option value="">Elige habitación</option>
                                                        {Object.entries(ROOM_NAMES)
                                                            .filter(([room]) => room !== 'CENTER')
                                                            .map(([room, name]) => <option key={room} value={room}>{name}</option>)}
                                                    </select>
                                                )}
                                                <button
                                                    type="button"
                                                    className="gameplay-bonus-use-button"
                                                    disabled={!canUseNow || usingBonusCardId === card.id}
                                                    onClick={() => (card.effect === 'PEEK_CARD'
                                                        ? handlePeekCard(card)
                                                        : useBonusCard(card))}
                                                >
                                                    {usingBonusCardId === card.id
                                                        ? 'Usando...'
                                                        : card.effect === 'PEEK_CARD'
                                                            ? 'Ver la carta mostrada'
                                                            : ['EXTRA_DICE_6', 'EXTRA_TURN'].includes(card.effect)
                                                                ? 'Jugar ahora'
                                                                : 'Usar carta'}
                                                </button>
                                                {!canUseNow && (
                                                    <span className="gameplay-bonus-status">
                                                        {card.effect === 'PEEK_CARD'
                                                            ? 'Disponible después de una refutación, si no eres quien sugirió ni quien refutó.'
                                                            : 'Disponible durante tu turno, antes de tirar los dados.'}
                                                    </span>
                                                )}
                                            </article>
                                        );
                                    })}
                                </div>
                            )}

                            {faceUpCards.length > 0 && (
                                <div className="gameplay-face-up-section">
                                    <h2>
                                        <span>Cartas Boca Arriba (Mesa)</span>
                                        <span className="gameplay-panel-badge">{faceUpCards.length}</span>
                                    </h2>
                                    <div className="gameplay-cards-grid">
                                        {faceUpCards.map((card) => (
                                            <div
                                                key={`faceup-${card.id}`}
                                                className={`gameplay-card-item ${getCardClass(card)}`}
                                            >
                                                <span className="gameplay-card-type-tag">{getCardTypeName(card)}</span>
                                                {getCardImage(card) && (
                                                    <img
                                                        className="gameplay-card-image"
                                                        src={getCardImage(card)}
                                                        alt={getCardDisplayName(card)}
                                                    />
                                                )}
                                                <strong className="gameplay-card-name">{getCardDisplayName(card)}</strong>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </article>
                </section>
            </main>
        </div>
    );
}
