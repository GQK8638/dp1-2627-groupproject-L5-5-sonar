import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal, ModalBody, ModalHeader } from 'reactstrap';
import { FaEnvelope } from 'react-icons/fa';
import api from '../services/api';

export default function GameInvitations() {
    const [open, setOpen] = useState(false);
    const [invitations, setInvitations] = useState(null);
    const [loadError, setLoadError] = useState(false);
    const [actionError, setActionError] = useState('');
    const [rejecting, setRejecting] = useState(null);
    const revision = useRef(0);

    useEffect(() => {
        const controller = new AbortController();
        let loading = false;
        async function refresh() {
            if (loading) return;
            loading = true;
            const before = revision.current;
            try {
                const { data } = await api.get('/games/invitations', { signal: controller.signal });
                if (!controller.signal.aborted && before === revision.current) {
                    setInvitations(data);
                    setLoadError(false);
                }
            } catch {
                if (!controller.signal.aborted) setLoadError(true);
            } finally {
                loading = false;
            }
        }
        refresh();
        const timer = window.setInterval(refresh, 30_000);
        return () => {
            controller.abort();
            window.clearInterval(timer);
        };
    }, [open]);

    async function reject(id) {
        setRejecting(id);
        setActionError('');
        try {
            await api.delete(`/games/invitations/${id}`);
        } catch (error) {
            if (error.response?.status !== 404) {
                setActionError(error.response?.data?.message || 'No se ha podido rechazar la invitación.');
                return;
            }
        } finally {
            setRejecting(null);
        }
        revision.current++;
        setInvitations(current => current.filter(item => item.id !== id));
    }

    const count = invitations && !loadError ? ` (${invitations.length})` : '';
    return <>
        <button type="button" className="home-capsule-btn home-invitations-trigger" aria-haspopup="dialog"
            onClick={() => { setOpen(true); setActionError(''); }}>
            <FaEnvelope aria-hidden="true" className="home-capsule-icon" /> Invitaciones{count}
        </button>
        <Modal isOpen={open} toggle={() => setOpen(false)} centered fade={false} trapFocus
            labelledBy="inbox-title" contentClassName="home-invitations-dialog">
            <ModalHeader close={<button type="button" aria-label="Cerrar" onClick={() => setOpen(false)}>×</button>}>
                <span id="inbox-title">Invitaciones de partida</span>
            </ModalHeader>
            <ModalBody>
                {loadError && <p role="alert">No se han podido consultar las invitaciones.</p>}
                {!loadError && invitations === null && <p role="status">Cargando invitaciones…</p>}
                {invitations?.length === 0 && !loadError && <p>No tienes invitaciones pendientes.</p>}
                {invitations?.length > 0 && <ul>{invitations.map(item => (
                    <li key={item.id}>
                        <strong>{item.gameName}</strong>
                        <p>{item.hostUsername} te invita a jugar.</p>
                        <div className="home-invitation-actions">
                            {rejecting !== item.id && <Link
                                to={`/select-character/${encodeURIComponent(item.gameCode)}?invitation=${item.id}`}>
                                Elegir personaje
                            </Link>}
                            <button type="button" disabled={rejecting !== null} onClick={() => reject(item.id)}>
                                {rejecting === item.id ? 'Rechazando…' : 'Rechazar'}
                            </button>
                        </div>
                    </li>
                ))}</ul>}
                {actionError && <p role="alert">{actionError}</p>}
            </ModalBody>
        </Modal>
    </>;
}
