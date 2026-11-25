package es.us.dp1.L5_5_26_27.cluedo.auth.payload.request;

import jakarta.validation.constraints.NotBlank;
import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Credenciales para iniciar sesión")
public class LoginRequest {
	
	@Schema(description = "Nombre de usuario registrado", example = "player1", requiredMode = Schema.RequiredMode.REQUIRED)
	@NotBlank
	private String username;

	@Schema(description = "Contraseña de la cuenta", example = "0wn3r", requiredMode = Schema.RequiredMode.REQUIRED)
	@NotBlank
	private String password;

}
