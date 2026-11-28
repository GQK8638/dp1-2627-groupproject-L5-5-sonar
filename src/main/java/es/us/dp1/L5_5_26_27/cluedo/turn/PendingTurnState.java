package es.us.dp1.L5_5_26_27.cluedo.turn;

/** Estado reservado para un turno creado antes de activarse. */
public final class PendingTurnState implements TurnStatus {

	@Override
	public String getCode() {
		return "PENDING";
	}

	@Override
	public boolean isActive() {
		return false;
	}

	@Override
	public void activate(Turn turn) {
		turn.setStatus(TurnStatus.ACTIVE);
	}
}
