package es.us.dp1.L5_5_26_27.cluedo.game;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RenameGameRequest {

	@NotBlank(message = "El nombre de la partida no puede estar vacío")
	@Size(min = 3, max = 40, message = "El nombre de la partida debe tener entre 3 y 40 caracteres")
	private String name;

	private Integer version;

	public RenameGameRequest() {
	}

	public RenameGameRequest(String name) {
		this.name = name;
	}

	public RenameGameRequest(String name, Integer version) {
		this.name = name;
		this.version = version;
	}
}
