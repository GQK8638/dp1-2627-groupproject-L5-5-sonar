import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './estilos.css';
import logoCluedo from '../static/images/Cluedo_logo.png'

const characters = [
    { id: 'amapola', name: 'Amapola', colorClass: 'color-amapola' },
    { id: 'rubio', name: 'Rubio', colorClass: 'color-rubio' },
    { id: 'blanco', name: 'Blanco', colorClass: 'color-blanco' },
    { id: 'prado', name: 'Prado', colorClass: 'color-prado' },
    { id: 'celeste', name: 'Celeste', colorClass: 'color-celeste' },
    { id: 'mora', name: 'Mora', colorClass: 'color-mora' },
];

export default function SelectCharacter() {
    const { gameCode } = useParams();
    const [selectedCharacter, setSelectedCharacter] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!selectedCharacter) {
            alert('Por favor, selecciona un personaje.');
            return;
        }
        console.log('Uniendo a partida con personaje:', { gameCode, selectedCharacter });
        // Aquí luego meteremos la comprobación de concurrencia con el backend (HU-42)
        alert('Personaje bloqueado correctamente. Entrando al Lobby...');
        navigate(`/game/lobby/${gameCode}`);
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
                            <span>Solo puedes elegir los que no estén ya ocupados</span>
                        </div>
                        <div className="characters-grid">
                            {characters.map((char) => (
                                <div
                                    key={char.id}
                                    className={`character-card ${selectedCharacter === char.id ? 'selected' : ''}`}
                                    onClick={() => setSelectedCharacter(char.id)}
                                >
                                    <div className={`character-color ${char.colorClass}`}></div>
                                    <p>{char.name}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-cancel" onClick={() => navigate('/join-game')}>
                            Cancelar
                        </button>
                        <button type="submit" className="btn-create" disabled={!selectedCharacter}>
                            Unirse a la partida
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
