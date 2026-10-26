package es.us.dp1.lx_xy_24_25.your_game_name.board;

import java.util.List;
import java.util.Map;

import es.us.dp1.lx_xy_24_25.your_game_name.player.CharacterType;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponType;

public final class BoardLayout {

	static final int WIDTH = 21;
	static final int HEIGHT = 20;

	private BoardLayout() {
	}

	public record RoomArea(RoomType room, int minX, int maxX, int minY, int maxY) {
	}

	public record Coord(int x, int y) {
	}

	public record SecretPassage(Coord from, Coord to, RoomType room) {
	}

	static final List<RoomArea> ROOMS = List.of(
			new RoomArea(RoomType.KITCHEN, 0, 5, 0, 4),
			new RoomArea(RoomType.BATHROOM, 8, 12, 0, 3),
			new RoomArea(RoomType.BEDROOM, 15, 20, 0, 4),
			new RoomArea(RoomType.DINING_ROOM, 0, 5, 7, 9),
			new RoomArea(RoomType.LOUNGE, 0, 5, 10, 12),
			new RoomArea(RoomType.CENTER, 8, 12, 7, 12),
			new RoomArea(RoomType.GAME_ROOM, 15, 20, 7, 12),
			new RoomArea(RoomType.GARAGE, 0, 5, 15, 19),
			new RoomArea(RoomType.PATIO, 8, 12, 15, 19),
			new RoomArea(RoomType.STUDY, 15, 20, 15, 19));

	static final List<Coord> DOORS = List.of(
			new Coord(5, 2), new Coord(3, 4),
			new Coord(10, 3),
			new Coord(15, 2), new Coord(17, 4),
			new Coord(5, 8), new Coord(3, 9),
			new Coord(5, 11), new Coord(3, 10),
			new Coord(8, 9), new Coord(12, 9), new Coord(10, 7), new Coord(10, 12),
			new Coord(15, 9), new Coord(17, 12),
			new Coord(5, 17), new Coord(3, 15),
			new Coord(10, 15),
			new Coord(15, 17), new Coord(17, 15));

	static final List<Coord> BONUS_CELLS = List.of(
			new Coord(7, 5),
			new Coord(13, 5),
			new Coord(6, 13),
			new Coord(14, 13),
			new Coord(10, 5),
			new Coord(10, 14));

	static final List<SecretPassage> SECRET_PASSAGES = List.of(
			new SecretPassage(new Coord(0, 0), new Coord(20, 19), RoomType.KITCHEN),
			new SecretPassage(new Coord(20, 19), new Coord(0, 0), RoomType.STUDY),
			new SecretPassage(new Coord(20, 0), new Coord(0, 19), RoomType.BEDROOM),
			new SecretPassage(new Coord(0, 19), new Coord(20, 0), RoomType.GARAGE));

	static final Map<CharacterType, Coord> CHARACTER_STARTS = Map.of(
			CharacterType.AMAPOLA, new Coord(9, 8),
			CharacterType.RUBIO, new Coord(10, 8),
			CharacterType.BLANCO, new Coord(11, 8),
			CharacterType.PRADO, new Coord(9, 10),
			CharacterType.CELESTE, new Coord(10, 10),
			CharacterType.MORA, new Coord(11, 10));

	public static final Map<WeaponType, RoomType> WEAPON_START_ROOMS = Map.of(
			WeaponType.CANDELABRO, RoomType.KITCHEN,
			WeaponType.CUCHILLO, RoomType.DINING_ROOM,
			WeaponType.TUBERIA_PLOMO, RoomType.LOUNGE,
			WeaponType.PISTOLA, RoomType.GAME_ROOM,
			WeaponType.CUERDA, RoomType.STUDY,
			WeaponType.LLAVE_INGLESA, RoomType.BEDROOM);

	static RoomArea findRoomAt(int x, int y) {
		for (RoomArea area : ROOMS) {
			if (x >= area.minX() && x <= area.maxX() && y >= area.minY() && y <= area.maxY()) {
				return area;
			}
		}
		return null;
	}

	public static Coord roomCenter(RoomType room) {
		for (RoomArea area : ROOMS) {
			if (area.room() == room) {
				return new Coord((area.minX() + area.maxX()) / 2, (area.minY() + area.maxY()) / 2);
			}
		}
		throw new IllegalArgumentException("Habitación no definida en el mapa: " + room);
	}

	public static boolean isInAccusationRoom(Box box) {
		return box != null && box.getRoom() != null && box.getRoom().isAccusationRoom();
	}
}
