package es.us.dp1.L5_5_26_27.cluedo.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Campos editables del perfil del usuario autenticado")
public record ProfileUpdateRequest(
		@Schema(description = "Nuevo nombre de usuario, obligatorio y máximo 255 caracteres", example = "detective1")
		@NotBlank(message = "El nombre de usuario es obligatorio")
		@Size(max = 255, message = "El nombre de usuario no puede superar los 255 caracteres")
		String username,

		@Schema(description = "Correo electrónico válido, obligatorio y máximo 100 caracteres", example = "detective@example.com")
		@NotBlank(message = "El correo electrónico es obligatorio")
		@Email(message = "El correo electrónico no es válido")
		@Size(max = 100, message = "El correo electrónico no puede superar los 100 caracteres")
		String email,

		@Schema(description = "URL o referencia del avatar, máximo 255 caracteres", example = "/avatars/detective.png")
		@Size(max = 255, message = "El avatar no puede superar los 255 caracteres")
		String avatar) {
}
