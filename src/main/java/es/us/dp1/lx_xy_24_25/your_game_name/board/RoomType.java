package es.us.dp1.lx_xy_24_25.your_game_name.board;

public enum RoomType {
	KITCHEN,
	DINING_ROOM,
	LOUNGE,
	PATIO,
	GAME_ROOM,
	STUDY,
	BEDROOM,
	BATHROOM,
	GARAGE,
	CENTER;

	public boolean isCardRoom() {
		return this != CENTER;
	}

	public boolean isAccusationRoom() {
		return this == CENTER;
	}
}
