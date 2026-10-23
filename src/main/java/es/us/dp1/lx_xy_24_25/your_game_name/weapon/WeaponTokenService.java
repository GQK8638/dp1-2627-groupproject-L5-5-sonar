package es.us.dp1.lx_xy_24_25.your_game_name.weapon;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;

@Service
public class WeaponTokenService {

	private final WeaponTokenRepository weaponTokenRepository;

	public WeaponTokenService(WeaponTokenRepository weaponTokenRepository) {
		this.weaponTokenRepository = weaponTokenRepository;
	}

	@Transactional
	public void createForGame(Game game) {
		List<WeaponToken> tokens = new ArrayList<>();
		for (WeaponType weapon : WeaponType.values()) {
			WeaponToken token = new WeaponToken();
			token.setGame(game);
			token.setWeapon(weapon);
			tokens.add(token);
		}
		weaponTokenRepository.saveAll(tokens);
	}
}
