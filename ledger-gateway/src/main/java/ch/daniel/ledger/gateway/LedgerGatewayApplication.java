package ch.daniel.ledger.gateway;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.annotation.RegisteredOAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.oidc.web.logout.OidcClientInitiatedLogoutSuccessHandler;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.*;

import org.springframework.security.oauth2.client.web.DefaultOAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestCustomizers;

@SpringBootApplication
@EnableWebSecurity
@RestController
public class LedgerGatewayApplication {

	public static void main(String[] args) {
		SpringApplication.run(LedgerGatewayApplication.class, args);
	}

	@Bean
	public SecurityFilterChain securityFilterChain(
			HttpSecurity http,
			ClientRegistrationRepository clientRegistrationRepository
	) throws Exception {
		// Redirect back to the React SPA after Keycloak logs the user out
		OidcClientInitiatedLogoutSuccessHandler oidcLogoutSuccessHandler =
				new OidcClientInitiatedLogoutSuccessHandler(clientRegistrationRepository);
		oidcLogoutSuccessHandler.setPostLogoutRedirectUri("http://localhost:5173");

		DefaultOAuth2AuthorizationRequestResolver pkceResolver =
				new DefaultOAuth2AuthorizationRequestResolver(
						clientRegistrationRepository,
						"/oauth2/authorization"
				);
		pkceResolver.setAuthorizationRequestCustomizer(OAuth2AuthorizationRequestCustomizers.withPkce());

		http
				.cors(cors -> cors.configurationSource(corsConfigurationSource()))
				.csrf(AbstractHttpConfigurer::disable)
				.authorizeHttpRequests(auth -> auth
						.requestMatchers("/bff/me").permitAll()
						.anyRequest().authenticated()
				)
				// Return 401 instead of an HTML redirect when unauthenticated XHR/fetch calls hit /api/**
				.exceptionHandling(exceptions -> exceptions
						.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
				)
				// After Keycloak OAuth2 login completes, redirect the browser back to the React app
				.oauth2Login(oauth2 -> oauth2
						.authorizationEndpoint(authz -> authz
								.authorizationRequestResolver(pkceAndIdpResolver(clientRegistrationRepository))
						)
						.defaultSuccessUrl("http://localhost:5173", true)
				)
				.logout(logout -> logout
						.logoutSuccessHandler(oidcLogoutSuccessHandler)
				);

		return http.build();
	}

	/**
	 * Enforces OAuth 2.1 PKCE (S256) on every login redirect and forwards optional
	 * 'kc_idp_hint' query parameters (e.g., for Corporate Staff SSO federation).
	 */
	private OAuth2AuthorizationRequestResolver pkceAndIdpResolver(
			ClientRegistrationRepository clientRegistrationRepository
	) {
		DefaultOAuth2AuthorizationRequestResolver defaultResolver =
				new DefaultOAuth2AuthorizationRequestResolver(
						clientRegistrationRepository,
						"/oauth2/authorization"
				);
		defaultResolver.setAuthorizationRequestCustomizer(OAuth2AuthorizationRequestCustomizers.withPkce());

		return new OAuth2AuthorizationRequestResolver() {
			@Override
			public OAuth2AuthorizationRequest resolve(HttpServletRequest request) {
				return customizeWithIdpHint(defaultResolver.resolve(request), request);
			}

			@Override
			public OAuth2AuthorizationRequest resolve(HttpServletRequest request, String clientRegistrationId) {
				return customizeWithIdpHint(defaultResolver.resolve(request, clientRegistrationId), request);
			}

			private OAuth2AuthorizationRequest customizeWithIdpHint(
					OAuth2AuthorizationRequest authRequest,
					HttpServletRequest request
			) {
				if (authRequest == null) {
					return null;
				}
				String idpHint = request.getParameter("kc_idp_hint");
				if (idpHint == null || idpHint.isBlank()) {
					return authRequest;
				}
				Map<String, Object> extraParams = new HashMap<>(authRequest.getAdditionalParameters());
				extraParams.put("kc_idp_hint", idpHint);

				return OAuth2AuthorizationRequest.from(authRequest)
						.additionalParameters(extraParams)
						.build();
			}
		};
	}

	@Bean
	public CorsConfigurationSource corsConfigurationSource() {
		CorsConfiguration config = new CorsConfiguration();
		config.setAllowedOrigins(List.of("http://localhost:5173"));
		config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
		config.setAllowedHeaders(List.of("*"));
		// Essential so the browser sends the HttpOnly JSESSIONID cookie with every request
		config.setAllowCredentials(true);

		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
		source.registerCorsConfiguration("/**", config);
		return source;
	}

	@GetMapping("/bff/me")
	public Map<String, Object> currentUser(
			@AuthenticationPrincipal OidcUser user,
			@RegisteredOAuth2AuthorizedClient("keycloak") OAuth2AuthorizedClient authorizedClient
	) {
		if (user == null) {
			return Map.of("authenticated", false);
		}

		List<String> roles = extractRolesFromAccessToken(authorizedClient.getAccessToken().getTokenValue());
		String username = Objects.requireNonNullElse(user.getPreferredUsername(), user.getName());
		String subject = Objects.requireNonNullElse(user.getSubject(), user.getName());

		return Map.of(
				"authenticated", true,
				"username", username,
				"subject", subject,
				"roles", roles
		);
	}

	@SuppressWarnings("unchecked")
	private List<String> extractRolesFromAccessToken(String jwtToken) {
		try {
			String[] parts = jwtToken.split("\\.");
			String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]));
			Map<String, Object> claims = new tools.jackson.databind.ObjectMapper().readValue(payloadJson, Map.class);
			if (claims.get("realm_access") instanceof Map<?, ?> realmAccess
					&& realmAccess.get("roles") instanceof List<?> r) {
				return r.stream().map(Object::toString).toList();
			}
		} catch (Exception ignored) {
		}
		return List.of();
	}

}
