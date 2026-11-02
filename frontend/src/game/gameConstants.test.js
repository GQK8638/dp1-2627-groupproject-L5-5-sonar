import { describe, expect, test } from 'vitest';
import {
    CHARACTER_IMAGES,
    getCardDisplayName,
    getCardImage,
    getBonusCardInfo,
    ROOM_IMAGES,
    WEAPON_IMAGES,
} from './gameConstants';

describe('getCardImage', () => {
    test('provides artwork mappings for all 21 character, weapon, and room cards', () => {
        expect(Object.keys(CHARACTER_IMAGES)).toHaveLength(6);
        expect(Object.keys(WEAPON_IMAGES)).toHaveLength(6);
        expect(Object.keys(ROOM_IMAGES)).toHaveLength(9);
    });

    test('returns the illustration for each supported card type', () => {
        expect(getCardImage({ character: 'PRADO' })).toBe('/images/personajes/Prado.png');
        expect(getCardImage({ weapon: 'LLAVE_INGLESA' })).toBe('/images/armas/Herramienta.png');
        expect(getCardImage({ room: 'STUDY' })).toBe('/images/habitaciones/estudio.png');
        expect(getCardDisplayName({ weapon: 'LLAVE_INGLESA' })).toBe('Herramienta');
    });

    test('handles lowercase card values and unknown cards', () => {
        expect(getCardImage({ character: 'amapola' })).toBe('/images/personajes/Amapola.png');
        expect(getCardImage({ cardType: 'BONUS' })).toBeUndefined();
        expect(getCardImage(null)).toBeUndefined();
    });

    test('describes stored bonus cards for the player hand', () => {
        expect(getBonusCardInfo({ effect: 'EXTRA_DICE_6' })).toMatchObject({
            name: 'Suma 6',
            image: '/images/cartasbonus/suma6.png',
        });
        expect(getBonusCardInfo({ effect: 'SKIP_REFUTATION' }).description).toContain('refutación');
    });
});
