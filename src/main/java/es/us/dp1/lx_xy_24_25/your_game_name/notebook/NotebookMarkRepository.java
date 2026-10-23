package es.us.dp1.lx_xy_24_25.your_game_name.notebook;

import java.util.List;
import java.util.Optional;

import org.springframework.data.repository.CrudRepository;

import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;

public interface NotebookMarkRepository extends CrudRepository<NotebookMark, Integer> {

	List<NotebookMark> findByPlayerOrderByCategoryAscIdAsc(Player player);

	Optional<NotebookMark> findByIdAndPlayer(Integer id, Player player);
}
