package es.us.dp1.L5_5_26_27.cluedo.turn;

/** Estado de un turno que admite acciones y puede terminar o expirar. */
public final class ActiveTurnState implements TurnStatus {

	@Override
	public String getCode() {
		return "ACTIVE";
	}

	@Override
	public boolean isActive() {
		return true;
	}

	@Override
	public void finish(Turn turn) {
		turn.setStatus(TurnStatus.FINISHED);
	}

	@Override
	public void timeout(Turn turn) {
		turn.setStatus(TurnStatus.TIMEOUT);
	}
}
