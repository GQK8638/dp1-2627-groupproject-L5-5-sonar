package es.us.dp1.lx_xy_24_25.your_game_name.card;

import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.model.BaseEntity;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "bonus_decks")
public class BonusDeck extends BaseEntity {

	@JsonIgnore
	@OneToOne
	@JoinColumn(name = "game_id", unique = true)
	private Game game;

	@OneToMany(mappedBy = "deck", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("deckOrder ASC")
	private List<BonusCard> cards = new ArrayList<>();

}
