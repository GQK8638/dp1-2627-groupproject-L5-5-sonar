package es.us.dp1.L5_5_26_27.cluedo.user;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;

@RestController
@RequestMapping({"/api/v1/community/users", "/api/v1/users/directory"})
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Comunidad", description = "Búsqueda paginada de perfiles públicos")
public class CommunityRestController {

	private final UserService userService;

	@Autowired
	public CommunityRestController(UserService userService) {
		this.userService = userService;
	}

	@Operation(summary = "Buscar usuarios de la comunidad", description = "Busca por search (o por username como alternativa) y devuelve una página ordenada por nombre de usuario. page empieza en 0 y size usa 6 por defecto, con máximo 50.")
	@GetMapping
	public ResponseEntity<Page<PublicUserResponse>> getCommunityUsers(
			@Parameter(description = "Texto de búsqueda; tiene prioridad sobre username", example = "ana") @RequestParam(required = false) String search,
			@Parameter(description = "Filtro alternativo por nombre de usuario", example = "ana") @RequestParam(required = false) String username,
			@Parameter(description = "Índice de página, empieza en 0", example = "0") @RequestParam(defaultValue = "0") int page,
			@Parameter(description = "Elementos por página; valores fuera de 1..50 usan 6", example = "6") @RequestParam(defaultValue = "6") int size) {
		int pageNumber = Math.max(page, 0);
		int pageSize = (size <= 0 || size > 50) ? 6 : size;
		Pageable pageable = PageRequest.of(pageNumber, pageSize, Sort.by("username").ascending());
		String query = (search != null && !search.isBlank()) ? search : username;
		Page<PublicUserResponse> result = userService.findPublicUsers(query, pageable);
		return new ResponseEntity<>(result, HttpStatus.OK);
	}

}
