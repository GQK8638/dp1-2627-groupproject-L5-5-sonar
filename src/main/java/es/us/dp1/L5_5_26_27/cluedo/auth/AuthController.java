package es.us.dp1.L5_5_26_27.cluedo.auth;

import java.util.List;
import java.util.stream.Collectors;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import es.us.dp1.L5_5_26_27.cluedo.auth.payload.response.JwtResponse;

import es.us.dp1.L5_5_26_27.cluedo.configuration.jwt.JwtUtils;
import es.us.dp1.L5_5_26_27.cluedo.configuration.jwt.JwtSession;
import es.us.dp1.L5_5_26_27.cluedo.presence.PresenceService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.RequestAttribute;
import es.us.dp1.L5_5_26_27.cluedo.user.UserService;

import es.us.dp1.L5_5_26_27.cluedo.configuration.services.UserDetailsImpl;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import es.us.dp1.L5_5_26_27.cluedo.auth.payload.request.LoginRequest;
import es.us.dp1.L5_5_26_27.cluedo.auth.payload.request.SignupRequest;
import es.us.dp1.L5_5_26_27.cluedo.auth.payload.response.MessageResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.Parameter;

import org.springframework.security.authentication.BadCredentialsException;


@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Autenticación", description = "Registro, inicio y cierre de sesión mediante JWT")
public class AuthController {

	private final AuthenticationManager authenticationManager;
	private final UserService userService;
	private final JwtUtils jwtUtils;
	private final AuthService authService;
	private final PresenceService presenceService;

	@Autowired
	public AuthController(AuthenticationManager authenticationManager, UserService userService, JwtUtils jwtUtils,
			AuthService authService, PresenceService presenceService) {
		this.userService = userService;
		this.jwtUtils = jwtUtils;
		this.authenticationManager = authenticationManager;
		this.authService = authService;
		this.presenceService = presenceService;
	}

	@Operation(summary = "Iniciar sesión", description = "Autentica con usuario y contraseña. Devuelve un JWT que debe enviarse como Bearer token en las operaciones protegidas.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "Credenciales válidas; devuelve el JWT, el usuario y sus roles", content = @Content(schema = @Schema(implementation = JwtResponse.class))),
		@ApiResponse(responseCode = "400", description = "Credenciales incorrectas o campos obligatorios ausentes")
	})
	@PostMapping("/signin")
	public ResponseEntity authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
		try{
			Authentication authentication = authenticationManager.authenticate(
				new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

			SecurityContextHolder.getContext().setAuthentication(authentication);
			String jwt = jwtUtils.generateJwtToken(authentication);

			UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
			List<String> roles = userDetails.getAuthorities().stream().map(item -> item.getAuthority())
				.collect(Collectors.toList());

			return ResponseEntity.ok().body(new JwtResponse(jwt, userDetails.getId(), userDetails.getUsername(), roles));
		}catch(BadCredentialsException exception){
			return ResponseEntity.badRequest().body("Bad Credentials!");
		}
	}

	@Operation(summary = "Validar token JWT", description = "Indica si el token proporcionado sigue siendo válido. El token se envía como parámetro de consulta.")
	@ApiResponse(responseCode = "200", description = "Devuelve true si el token es válido; false en caso contrario")
	@GetMapping("/validate")
	public ResponseEntity<Boolean> validateToken(@Parameter(description = "JWT que se desea validar", example = "eyJhbGciOiJIUzI1NiJ9...") @RequestParam String token) {
		Boolean isValid = jwtUtils.validateJwtToken(token);
		return ResponseEntity.ok(isValid);
	}

	@Operation(summary = "Cerrar sesión", description = "Limpia el contexto de autenticación de esta petición. El cliente debe descartar el token JWT.")
	@ApiResponse(responseCode = "200", description = "Sesión cerrada para la petición actual")
	@PostMapping("/signout")
	public ResponseEntity<MessageResponse> logoutUser(
			@RequestAttribute(value = JwtSession.ATTRIBUTE, required = false) JwtSession session,
			@AuthenticationPrincipal UserDetailsImpl current) {
		if (session != null && current != null) {
			presenceService.signOut(current.getId(), session);
		}
		SecurityContextHolder.clearContext();
		return ResponseEntity.ok(new MessageResponse("Log out successful!"));
	}

	
	@Operation(summary = "Registrar usuario", description = "Crea una cuenta. El nombre de usuario y el correo deben ser únicos.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "Cuenta creada correctamente", content = @Content(schema = @Schema(implementation = MessageResponse.class))),
		@ApiResponse(responseCode = "400", description = "Datos inválidos o nombre/correo ya registrados")
	})
	@PostMapping("/signup")	
	public ResponseEntity<MessageResponse> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
		if (userService.existsUser(signUpRequest.getUsername()).equals(true)) {
			return ResponseEntity.badRequest().body(new MessageResponse("Error: Username is already taken!"));
		}
		if (signUpRequest.getEmail() != null && userService.existsEmail(signUpRequest.getEmail()).equals(true)) {
			return ResponseEntity.badRequest().body(new MessageResponse("Error: Email is already registered!"));
		}
		authService.createUser(signUpRequest);
		return ResponseEntity.ok(new MessageResponse("User registered successfully!"));
	}

}
