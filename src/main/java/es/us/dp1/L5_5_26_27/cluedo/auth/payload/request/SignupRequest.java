package es.us.dp1.L5_5_26_27.cluedo.auth.payload.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SignupRequest {
	
	// User
	@NotBlank
	private String username;
	
	@NotBlank
	private String authority;

	@NotBlank
	private String password;

	@Email
	@Size(max = 100)
	private String email;
	
	//Both
	@NotBlank
	private String firstName;
	
	@NotBlank
	private String lastName;
		
	
	//Owner
	private String city;
	private String address;
	private String telephone;


}
