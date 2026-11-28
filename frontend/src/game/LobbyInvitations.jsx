import { useEffect, useState } from 'react';
import { Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';
import { FaUserPlus } from 'react-icons/fa';
import { getFriendsPresence } from '../services/community';
import api from '../services/api';

export default function LobbyInvitations({ gameCode, players, full }) {
    const [open, setOpen] = useState(false);
    const [friends, setFriends] = useState(null);
    const [selectedId, setSelectedId] = useState(null);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const [confirmation, setConfirmation] = useState('');

    useEffect(() => {
        if (!open) return;
        const controller = new AbortController();
        getFriendsPresence(controller.signal)
            .then(data => { if (!controller.signal.aborted) setFriends(data); })
            .catch(() => {
                if (!controller.signal.aborted) setError('No se ha podido cargar la lista de amigos.');
            });
        return () => controller.abort();
    }, [open]);

    function show() {
        setFriends(null);
        setError('');
        setConfirmation('');
        setSelectedId(null);
        setOpen(true);
    }

    function close() {
        if (!sending) setOpen(false);
    }

    const available = friends?.filter(friend => !players.some(player => player.user?.id === friend.id));
    const selected = available?.find(friend => friend.id === selectedId);

    async function send() {
        if (!selected || full || sending) return;
        setSending(true);
        setError('');
        try {
            await api.post(`/games/${encodeURIComponent(gameCode)}/invitations/${selected.id}`);
            setConfirmation(`Invitación enviada a ${selected.username}.`);
            setOpen(false);
        } catch (failure) {
            setError(failure.response?.data?.message || 'No se ha podido enviar la invitación.');
        } finally {
            setSending(false);
        }
    }

    return (
        <>
            <button type="button" className="lobby-edit-name-btn lobby-invite-trigger" onClick={show} disabled={full}
                aria-haspopup="dialog">
                <FaUserPlus aria-hidden="true" /> Invitar amigos
            </button>
            {confirmation && <p className="lobby-invite-confirmation" role="status">{confirmation}</p>}
            <Modal isOpen={open} toggle={close} labelledBy="lobby-invite-title" centered fade={false}
                trapFocus contentClassName="lobby-invite-dialog">
                <ModalHeader close={
                    <button className="lobby-invite-close" type="button" aria-label="Cerrar" disabled={sending}
                        onClick={close}>×</button>
                }><span id="lobby-invite-title">Invitar amigos</span></ModalHeader>
                <ModalBody>
                    {full && <p role="status">La sala está completa.</p>}
                    {!full && available?.length > 0 && (
                        <fieldset disabled={sending}>
                            <legend>Selecciona un amigo</legend>
                            {available.map(friend => (
                                <label key={friend.id} className="lobby-invite-friend">
                                    <input type="radio" name="lobby-friend" checked={selectedId === friend.id}
                                        aria-label={friend.username} aria-describedby={`invite-status-${friend.id}`}
                                        onChange={() => { setSelectedId(friend.id); setError(''); }} />
                                    <strong>{friend.username}</strong>
                                    <small id={`invite-status-${friend.id}`}>{friend.online ? 'En línea' : 'Desconectado'}</small>
                                </label>
                            ))}
                        </fieldset>
                    )}
                    {!full && available?.length === 0 && <p>No hay amigos disponibles para invitar.</p>}
                    {!full && !friends && !error && <p role="status">Cargando amigos…</p>}
                    {error && <p className="lobby-rename-error" role="alert">{error}</p>}
                </ModalBody>
                <ModalFooter>
                    <button type="button" className="btn-create" disabled={!selected || full || sending} onClick={send}>
                        {sending ? 'Enviando…' : 'Enviar invitación'}
                    </button>
                </ModalFooter>
            </Modal>
        </>
    );
}
