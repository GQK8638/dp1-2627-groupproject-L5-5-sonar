import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './estilos.css';

const characters = [
    { id: 'amapola', name: 'Amapola', colorClass: 'color-amapola' },
    { id: 'rubio', name: 'Rubio', colorClass: 'color-rubio' },
    { id: 'blanco', name: 'Blanco', colorClass: 'color-blanco' },
    { id: 'prado', name: 'Prado', colorClass: 'color-prado' },
    { id: 'celeste', name: 'Celeste', colorClass: 'color-celeste' },
    { id: 'mora', name: 'Mora', colorClass: 'color-mora' },
];

export default function CreateGame() {
    const [gameName, setGameName] = useState('');
    const [maxPlayers, setMaxPlayers] = useState(4);
    const [selectedCharacter, setSelectedCharacter] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Creando partida:', { gameName, maxPlayers, selectedCharacter });
        alert('Partida creada (simulación)');
    };

    return (
        <div className="create-game-page">
            <div className="cluedo-title">
                <h1><span>CL</span><span style={{ color: '#d34026' }}>U</span><span>EDO</span></h1>                
                <p>EDICIÓN DIGITAL 2012</p>
            </div>

            <div className="create-game-card">
                <div className="card-header">
                    <h2>CONFIGURAR NUEVA PARTIDA</h2>
                    <p>Establece los detalles de la sesión antes de entrar en la mansión.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="gameName">Nombre de la sala</label>
                            <input 
                                type="text" 
                                id="gameName" 
                                placeholder="Ej. El Misterio de Tudor"
                                value={gameName} 
                                onChange={(e) => setGameName(e.target.value)} 
                                required 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="maxPlayers">Límite de participantes</label>
                            <select 
                                id="maxPlayers" 
                                value={maxPlayers} 
                                onChange={(e) => setMaxPlayers(e.target.value)}
                            >
                                {[2, 3, 4, 5, 6].map(num => (
                                    <option key={num} value={num}>{num} jugadores</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="identity-section">
                        <div className="identity-header">
                            <h3>Selecciona tu identidad</h3>
                            <span>Se bloquea para otros jugadores al confirmar</span>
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
                        <button type="button" className="btn-cancel" onClick={() => navigate('/')}>
                            Cancelar
                        </button>
                        <button type="submit" className="btn-create">
                            Crear Partida
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
