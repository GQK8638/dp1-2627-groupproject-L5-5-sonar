package es.us.dp1.L5_5_26_27.cluedo.turn;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/** Persiste el código estable de cada estado y reconstruye su clase concreta. */
@Converter
public class TurnStatusConverter implements AttributeConverter<TurnStatus, String> {

	@Override
	public String convertToDatabaseColumn(TurnStatus status) {
		return status == null ? null : status.getCode();
	}

	@Override
	public TurnStatus convertToEntityAttribute(String code) {
		return code == null ? null : TurnStatus.fromCode(code);
	}
}
