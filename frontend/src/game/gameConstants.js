export const CHARACTERS = [
    { id: 'amapola', name: 'Amapola', apiValue: 'AMAPOLA', colorClass: 'color-amapola' },
    { id: 'rubio', name: 'Rubio', apiValue: 'RUBIO', colorClass: 'color-rubio' },
    { id: 'blanco', name: 'Blanco', apiValue: 'BLANCO', colorClass: 'color-blanco' },
    { id: 'prado', name: 'Prado', apiValue: 'PRADO', colorClass: 'color-prado' },
    { id: 'celeste', name: 'Celeste', apiValue: 'CELESTE', colorClass: 'color-celeste' },
    { id: 'mora', name: 'Mora', apiValue: 'MORA', colorClass: 'color-mora' },
];

export const CHARACTER_NAMES = {
    AMAPOLA: 'Amapola',
    RUBIO: 'Rubio',
    BLANCO: 'Blanco',
    PRADO: 'Prado',
    CELESTE: 'Celeste',
    MORA: 'Mora',
};

export const CHARACTER_CLASSES = {
    AMAPOLA: 'color-amapola',
    RUBIO: 'color-rubio',
    BLANCO: 'color-blanco',
    PRADO: 'color-prado',
    CELESTE: 'color-celeste',
    MORA: 'color-mora',
};

export const CHARACTER_IMAGES = {
    AMAPOLA: '/images/personajes/Amapola.png',
    RUBIO: '/images/personajes/Rubio.png',
    BLANCO: '/images/personajes/Blanco.png',
    PRADO: '/images/personajes/Prado.png',
    CELESTE: '/images/personajes/Celeste.png',
    MORA: '/images/personajes/Mora.png',
};

export const WEAPON_NAMES = {
    CANDELABRO: 'Candelabro',
    CUCHILLO: 'Cuchillo',
    TUBERIA_PLOMO: 'Tubería de plomo',
    PISTOLA: 'Pistola',
    CUERDA: 'Cuerda',
    LLAVE_INGLESA: 'Herramienta',
};

export const WEAPON_IMAGES = {
    CANDELABRO: '/images/armas/Candelabro.png',
    CUCHILLO: '/images/armas/Puñal.png',
    TUBERIA_PLOMO: '/images/armas/Tuberia de plomo.png',
    PISTOLA: '/images/armas/Pistola.png',
    CUERDA: '/images/armas/Cuerda.png',
    LLAVE_INGLESA: '/images/armas/Herramienta.png',
};

export const ROOM_NAMES = {
    KITCHEN: 'Cocina',
    DINING_ROOM: 'Comedor',
    LOUNGE: 'Salón',
    PATIO: 'Patio',
    GAME_ROOM: 'Sala de juegos',
    STUDY: 'Estudio',
    BEDROOM: 'Dormitorio',
    BATHROOM: 'Baño',
    GARAGE: 'Garaje',
    CENTER: 'Centro',
};

export const ROOM_IMAGES = {
    KITCHEN: '/images/habitaciones/cocina.png',
    DINING_ROOM: '/images/habitaciones/comedor.png',
    LOUNGE: '/images/habitaciones/salon.png',
    PATIO: '/images/habitaciones/patio.png',
    GAME_ROOM: '/images/habitaciones/Saladejuegos.png',
    STUDY: '/images/habitaciones/estudio.png',
    BEDROOM: '/images/habitaciones/dormitorio.png',
    BATHROOM: '/images/habitaciones/baño.png',
    GARAGE: '/images/habitaciones/garaje.png',
};

export const getCardImage = (card) => {
    if (!card) return undefined;
    if (card.character) return CHARACTER_IMAGES[String(card.character).toUpperCase()];
    if (card.weapon) return WEAPON_IMAGES[String(card.weapon).toUpperCase()];
    if (card.room) return ROOM_IMAGES[String(card.room).toUpperCase()];
    return undefined;
};

export const getCardDisplayName = (card) => {
    if (!card) return 'Carta desconocida';
    if (card.character) return CHARACTER_NAMES[card.character] || card.character;
    if (card.weapon) return WEAPON_NAMES[card.weapon] || card.weapon;
    if (card.room) return ROOM_NAMES[card.room] || card.room;
    return 'Carta';
};

export const getCardTypeName = (card) => {
    if (!card) return 'DESCONOCIDA';
    const type = card.cardType || '';
    if (type === 'CHARACTER') return 'Sospechoso';
    if (type === 'WEAPON') return 'Arma';
    if (type === 'ROOM') return 'Habitación';
    return type;
};

export const getCardClass = (card) => {
    const type = card?.cardType || '';
    if (type === 'CHARACTER') return 'card-character';
    if (type === 'WEAPON') return 'card-weapon';
    if (type === 'ROOM') return 'card-room';
    return '';
};

export const BONUS_CARD_INFO = {
    EXTRA_DICE_6: {
        name: 'Suma 6',
        description: 'Suma 6 al movimiento de tu próxima tirada.',
        image: '/images/cartasbonus/suma6.png',
    },
    EXTRA_TURN: {
        name: 'Turno extra',
        description: 'Al finalizar este turno, jugarás otro consecutivo.',
        image: '/images/cartasbonus/turnoextra.png',
    },
    TELEPORT_ANY_ROOM: {
        name: 'Mover a una habitación',
        description: 'Teletranspórtate a una habitación antes de tirar los dados.',
        image: '/images/cartasbonus/mover.png',
    },
    SKIP_REFUTATION: {
        name: 'Evitar refutación',
        description: 'Solo se puede usar durante una fase de refutación.',
    },
};

export const getBonusCardInfo = (card) =>
    BONUS_CARD_INFO[card?.effect] || { name: 'Carta bonus', description: 'Efecto desconocido.' };
