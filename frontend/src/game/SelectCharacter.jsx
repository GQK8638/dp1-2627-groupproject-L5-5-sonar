import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import './estilos.css';
import logoCluedo from '../static/images/Cluedo_logo.png'
import api from '../services/api';
import { CHARACTERS as characters, CHARACTER_SELECT_CARDS } from './gameConstants';

const getErrorMessage = (error, fallback) =>
    typeof error.response?.data?.message === 'string'
        ? error.response.data.message
        : typeof error.response?.data === 'string' ? error.response.data : fallback;

export default function SelectCharacter() {
    const { gameCode } = useParams();
    const [params] = useSearchParams();
    const invitation = params.get('invitation');
    const [selectedCharacter, setSelectedCharacter] = useState(null);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [occupiedCharacters, setOccupiedCharacters] = useState([]);
    const [isLoadingPlayers, setIsLoadingPlayers] = useState(true);
    const [playersLoadFailed, setPlayersLoadFailed] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        let isMounted = true;
        api.get(`/games/${encodeURIComponent(gameCode)}/join`)
            .then(({ data }) => {
                const occupied = (data?.players ?? [])
                    .map((player) => String(player.character ?? '').toUpperCase())
                    .filter(Boolean);
                if (isMounted) setOccupiedCharacters(occupied);
            })
            .catch((loadError) => {
                if (isMounted) {
                    setPlayersLoadFailed(true);
                    setError(getErrorMessage(loadError, 'No se ha podido consultar qué personajes están ocupados.'));
                }
            })
            .finally(() => {
                if (isMounted) setIsLoadingPlayers(false);
            });
        return () => { isMounted = false; };
    }, [gameCode]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedCharacter) {
            alert('Por favor, selecciona un personaje.');
            return;
        }
        setError('');
        setIsSubmitting(true);
        try {
            const character = characters.find((item) => item.id === selectedCharacter);
            const endpoint = invitation
                ? `/games/invitations/${encodeURIComponent(invitation)}/accept`
                : `/games/${encodeURIComponent(gameCode)}/players`;
            await api.post(endpoint, {
                character: character.apiValue,
            });
            navigate(`/game/lobby/${gameCode}`);
        } catch (joinError) {
            const message = getErrorMessage(joinError, 'No se ha podido unir a la partida.');
            setError(message);
            if (!invitation) alert(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="create-game-page">
            <div className="cluedo-title">
                <img src={logoCluedo} />
            </div>

            <div className="create-game-card">
                <div className="card-header">
                    <h2>SELECCIONA TU IDENTIDAD</h2>
                    <p>Elige tu personaje para la partida {gameCode}</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="identity-section">
                        <div className="identity-header">
                            <h3>Personajes disponibles</h3>
                            <span>{isLoadingPlayers ? 'Consultando personajes…' : playersLoadFailed ? 'No se pudo cargar la disponibilidad' : 'Borde verde: disponible · Borde rojo: ocupado'}</span>
                        </div>
                        <div className="characters-grid">
                            {characters.map((char) => {
                                const selectCard = CHARACTER_SELECT_CARDS?.[char.apiValue];
                                const isSelected = selectedCharacter === char.id;
                                const isOccupied = occupiedCharacters.includes(char.apiValue);
                                const isUnavailable = isOccupied || isLoadingPlayers || playersLoadFailed;
                                return (
                                    <div
                                        key={char.id}
                                        className={`character-card char-${char.id} ${selectCard ? 'has-card-image' : ''} ${isSelected ? 'selected' : ''} ${isOccupied ? 'occupied' : isUnavailable ? 'pending' : 'available'}`}
                                        onClick={() => !isUnavailable && setSelectedCharacter(char.id)}
                                        title={isOccupied ? `${char.name} ya está elegido` : `${char.name} disponible`}
                                        aria-label={`${char.name}, ${isOccupied ? 'ocupado' : 'disponible'}`}
                                        role="button"
                                        aria-disabled={isUnavailable}
                                        tabIndex={isUnavailable ? -1 : 0}
                                        onKeyDown={(e) => {
                                            if (!isUnavailable && (e.key === 'Enter' || e.key === ' ')) {
                                                e.preventDefault();
                                                setSelectedCharacter(char.id);
                                            }
                                        }}
                                    >
                                        {selectCard ? (
                                            <img
                                                src={selectCard}
                                                alt={char.name}
                                                className="character-card-img"
                                                draggable={false}
                                            />
                                        ) : (
                                            <>
                                                <div className={`character-color ${char.colorClass}`}></div>
                                                <p>{char.name}</p>
                                            </>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-cancel" disabled={isSubmitting} onClick={() => navigate(invitation ? '/' : '/join-game')}>
                            Cancelar
                        </button>
                        <button type="submit" className="btn-create" disabled={!selectedCharacter || isSubmitting || isLoadingPlayers || playersLoadFailed}>
                            {isSubmitting ? 'Uniéndose...' : 'Unirse a la partida'}
                        </button>
                    </div>
                    {error && <p className="lobby-rename-error" role="alert">{error}</p>}
                </form>
            </div>
        </div>
    );
}
