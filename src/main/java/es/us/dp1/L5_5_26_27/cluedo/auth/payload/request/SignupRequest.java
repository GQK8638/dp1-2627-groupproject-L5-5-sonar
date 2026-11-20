package es.us.dp1.L5_5_26_27.cluedo.auth.payload.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Datos para registrar una cuenta nueva")
public class SignupRequest {

	@Schema(description = "Nombre de usuario único, máximo 255 caracteres", example = "detective1", requiredMode = Schema.RequiredMode.REQUIRED)
	@NotBlank
	@Size(max = 255)
	private String username;

	@Schema(description = "Correo electrónico válido y único, máximo 100 caracteres", example = "detective@example.com", requiredMode = Schema.RequiredMode.REQUIRED)
	@NotBlank
	@Email
	@Size(max = 100)
	private String email;

	@Schema(description = "Contraseña, máximo 100 caracteres", example = "secret123", requiredMode = Schema.RequiredMode.REQUIRED)
	@NotBlank
	@Size(max = 100)
	private String password;

	@Schema(description = "URL o referencia del avatar", example = "/avatars/detective.png")
	@Size(max = 255)
	private String avatar;

	@Schema(description = "Rol de la cuenta (PLAYER o ADMIN); si se omite, se asigna PLAYER", example = "PLAYER")
	private String authority;

}
