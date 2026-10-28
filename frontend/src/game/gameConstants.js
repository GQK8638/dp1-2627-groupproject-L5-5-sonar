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

export const WEAPON_NAMES = {
    CANDELABRO: 'Candelabro',
    CUCHILLO: 'Cuchillo',
    TUBERIA_PLOMO: 'Tubería de plomo',
    PISTOLA: 'Pistola',
    CUERDA: 'Cuerda',
    LLAVE_INGLESA: 'Llave inglesa',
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

