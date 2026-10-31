package es.us.dp1.lx_xy_24_25.your_game_name.game;

import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import es.us.dp1.lx_xy_24_25.your_game_name.board.Board;
import es.us.dp1.lx_xy_24_25.your_game_name.card.BonusDeck;
import es.us.dp1.lx_xy_24_25.your_game_name.card.GameDeck;
import es.us.dp1.lx_xy_24_25.your_game_name.card.Solution;
import es.us.dp1.lx_xy_24_25.your_game_name.model.BaseEntity;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.Turn;
import es.us.dp1.lx_xy_24_25.your_game_name.user.User;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponToken;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "games")
public class Game extends BaseEntity {

	@NotBlank
	@Size(min = 3, max = 40)
	@Column(nullable = false)
	private String name;

	@Column(unique = true, nullable = false, length = 6)
	private String code;

	@NotNull
	@Min(2)
	@Max(6)
	@Column(name = "max_players", nullable = false)
	private Integer maxPlayers;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private GameStatus status;

	@ManyToOne(optional = false)
	@JoinColumn(name = "host_id")
	private User host;

	@OneToMany(mappedBy = "game")
	@OrderBy("id ASC")
	private List<Player> players = new ArrayList<>();

	@OneToOne(mappedBy = "game", cascade = jakarta.persistence.CascadeType.ALL, orphanRemoval = true)
	private Board board;

	@JsonIgnore
	@OneToMany(mappedBy = "game")
	@OrderBy("turnNumber ASC")
	private List<Turn> turns = new ArrayList<>();

	@JsonIgnore
	@OneToOne(mappedBy = "game", cascade = jakarta.persistence.CascadeType.ALL, orphanRemoval = true)
	private GameDeck gameDeck;

	@JsonIgnore
	@OneToOne(mappedBy = "game", cascade = jakarta.persistence.CascadeType.ALL, orphanRemoval = true)
	private BonusDeck bonusDeck;

	@JsonIgnore
	@OneToOne(mappedBy = "game", cascade = jakarta.persistence.CascadeType.ALL, orphanRemoval = true)
	private Solution solution;

	@ManyToOne
	@JoinColumn(name = "winner_id")
	private Player winner;

	@JsonIgnore
	@OneToMany(mappedBy = "game")
	private List<WeaponToken> weaponTokens = new ArrayList<>();

}
