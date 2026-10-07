import React from 'react';
import '../App.css';
import '../static/css/home/home.css';
import logo from '../static/images/logoPNG_3.png';
import logoCluedo from '../static/images/Cluedo_logo.png'

import { Link } from 'react-router-dom';

export default function Home() {
    return (
        <div className="home-page-container">
            <div className="hero-div">
                <img src={logoCluedo} />

                <img src={logo} />
                <Link to="/create-game">
                    <button className="create-game-btn">
                        Crear una partida
                    </button>
                </Link>
                <Link to="/join-game">
                    <button className="create-game-btn join-game-btn">
                        Unirse a una partida
                    </button>
                </Link>

            </div>
        </div>
    );
}