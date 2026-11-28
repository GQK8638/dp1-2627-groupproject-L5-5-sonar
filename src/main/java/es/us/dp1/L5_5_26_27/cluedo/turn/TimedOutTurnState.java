package es.us.dp1.L5_5_26_27.cluedo.turn;

/** Estado terminal de un turno cuyo tiempo ha expirado. */
public final class TimedOutTurnState implements TurnStatus {

	@Override
	public String getCode() {
		return "TIMEOUT";
	}

	@Override
	public boolean isActive() {
		return false;
	}
}
