package es.us.dp1.L5_5_26_27.cluedo.weapon;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum WeaponType {
	CANDELABRO,
	PUNAL,
	TUBERIA_PLOMO,
	PISTOLA,
	CUERDA,
	LLAVE_INGLESA;

	@JsonCreator
	public static WeaponType fromString(String value) {
		if (value == null) {
			return null;
		}
		String upper = value.trim().toUpperCase();
		if ("CUCHILLO".equals(upper)) {
			return PUNAL;
		}
		return WeaponType.valueOf(upper);
	}
}
