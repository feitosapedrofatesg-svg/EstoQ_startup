package com.estoq.config.security;


import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import jakarta.servlet.DispatcherType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextHolderFilter;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfException;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.security.web.header.writers.StaticHeadersWriter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizedClientRepository;

import java.util.Arrays;
import java.util.List;

@Configuration
public class SecurityConfig {

        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }

        @Bean
        public SecurityContextRepository securityContextRepository() {
                return new HttpSessionSecurityContextRepository();
        }

        @Bean
        public CsrfTokenRepository csrfTokenRepository() {
                return new HttpSessionCsrfTokenRepository();
        }

        @Bean
        public AuthenticationManager authenticationManager(CustomUserDetailsService users, PasswordEncoder encoder) {
                var provider = new DaoAuthenticationProvider(users);
                provider.setPasswordEncoder(encoder);
                return new ProviderManager(provider);
        }

        @Bean
        public CorsConfigurationSource cors(@Value("${estoq.cors.origins:}") String origins) {
                var cors = new CorsConfiguration();
                cors.setAllowedOrigins(
                                Arrays.stream(origins.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList());
                cors.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
                cors.setAllowedHeaders(List.of("Content-Type", "X-CSRF-TOKEN"));
                cors.setAllowCredentials(true);
                var source = new UrlBasedCorsConfigurationSource();
                source.registerCorsConfiguration("/**", cors);
                return source;
        }

        @Bean
        public SecurityFilterChain security(HttpSecurity http, SecurityExceptionHandlers errors,
                        SecurityContextRepository context, CsrfTokenRepository csrf, CorsConfigurationSource cors,
                        SessaoValidaService sessoes, ObjectProvider<GoogleOAuthConfig> google,
                        ObjectProvider<ClientRegistrationRepository> clientesGoogle,
                        ObjectProvider<OAuth2AuthorizedClientRepository> autorizacoesGoogle,
                        @Value("${server.servlet.session.cookie.name:ESTOQSESSION}") String cookieSessao) throws Exception {
                http
                                // Identifica o protocolo publicado para conferir o backend antes do frontend.
                                .headers(h -> h.addHeaderWriter(new StaticHeadersWriter("X-Estoq-Sincronizacao", "3")))
                                .cors(c -> c.configurationSource(cors))
                                .csrf(c -> c.csrfTokenRepository(csrf)
                                                .csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler()))
                                .securityContext(c -> c.securityContextRepository(context))
                                .requestCache(c -> c.disable())
                                .addFilterAfter(new UsuarioAtivoFilter(sessoes),
                                                SecurityContextHolderFilter.class)
                                .authorizeHttpRequests(a -> a
                                                // O pedido original já foi autorizado; o encerramento SSE pode ocorrer após logout.
                                                .dispatcherTypeMatchers(DispatcherType.ASYNC).permitAll()
                                                .requestMatchers("/api/documentos", "/api/saude/vivo", "/api/saude/pronto", "/api/auth/csrf", "/api/auth/login", "/api/registro",
                                                                "/api/auth/email/confirmar", "/api/auth/email/reenviar",
                                                                "/api/auth/google/configuracao", "/api/auth/google/pendente",
                                                                "/api/auth/google/vincular", "/api/auth/google/cancelar", "/api/registro/google",
                                                                "/api/oauth2/authorization/google", "/api/login/oauth2/code/google",
                                                                "/v3/api-docs/**",
                                                                "/swagger-ui/**", "/swagger-ui.html")
                                                .permitAll()
                                                .requestMatchers("/api/auth/me", "/api/auth/logout", "/api/auth/preferencias").authenticated()
                                                .requestMatchers(HttpMethod.GET, "/api/sincronizacao/eventos")
                                                .hasAnyRole("ADMIN", "COZINHA", "OPERACIONAL", "NUTRICIONISTA")
                                                .requestMatchers("/api/backups", "/api/backups/**").hasRole("PLATAFORMA")
                                                .requestMatchers("/api/plataforma/**").hasRole("PLATAFORMA")
                                                .requestMatchers(HttpMethod.GET, "/api/balancos/proximo")
                                                .hasAnyRole("ADMIN", "COZINHA", "OPERACIONAL", "NUTRICIONISTA")
                                                .requestMatchers(HttpMethod.GET, "/api/notas-fiscais/**")
                                                .hasAnyRole("ADMIN", "OPERACIONAL")
                                                .requestMatchers(HttpMethod.POST, "/api/notas-fiscais/analisar",
                                                                "/api/notas-fiscais/*/confirmar")
                                                .hasAnyRole("ADMIN", "OPERACIONAL")
                                                .requestMatchers(HttpMethod.POST, "/api/entradas").hasAnyRole("ADMIN", "OPERACIONAL")
                                                .requestMatchers(HttpMethod.GET, "/api/estoque/planilha").hasAnyRole("ADMIN", "NUTRICIONISTA")
                                                .requestMatchers(HttpMethod.GET, "/api/estoque/**").hasAnyRole("ADMIN", "COZINHA", "OPERACIONAL")
                                                .requestMatchers(HttpMethod.GET, "/api/categorias/**",
                                                                "/api/produtos/**", "/api/lotes/**",
                                                                "/api/estoque", "/api/produtos-abertos/**",
                                                                "/api/balancos/**", "/api/movimentacoes/**",
                                                                "/api/alertas/**")
                                                .hasAnyRole("ADMIN", "COZINHA", "OPERACIONAL")
                                                .requestMatchers(HttpMethod.POST, "/api/consumos", "/api/consumos/lote", "/api/desperdicios",
                                                                "/api/produtos-abertos/abrir",
                                                                "/api/produtos-abertos/*/consumir",
                                                                "/api/produtos-abertos/*/desperdicar",
                                                                "/api/balancos", "/api/balancos/*/iniciar",
                                                                "/api/balancos/*/contagens/sistema")
                                                .hasAnyRole("ADMIN", "COZINHA", "OPERACIONAL")
                                                .requestMatchers(HttpMethod.PUT, "/api/balancos/*/itens/*/contagem",
                                                                "/api/alertas/*/visualizado")
                                                .hasAnyRole("ADMIN", "COZINHA", "OPERACIONAL")
                                                .requestMatchers(HttpMethod.GET, "/api/relatorios/**",
                                                                "/api/dashboard/**",
                                                                "/api/parametros-cmv")
                                                .hasAnyRole("ADMIN", "NUTRICIONISTA")
                                                .requestMatchers(HttpMethod.PUT, "/api/parametros-cmv")
                                                .hasAnyRole("ADMIN", "NUTRICIONISTA")
                                                .requestMatchers(HttpMethod.PUT, "/api/relatorios/cmv/receita-base",
                                                                "/api/relatorios/faturamento-diario")
                                                .hasAnyRole("ADMIN", "NUTRICIONISTA")
                                                .anyRequest().hasRole("ADMIN"))
                                .exceptionHandling(e -> e
                                                .authenticationEntryPoint(
                                                                (req, res, ex) -> errors.responder(res, 401,
                                                                                "Autenticação necessária."))
                                                .accessDeniedHandler((req, res, ex) -> errors.responder(res, 403,
                                                                ex instanceof CsrfException
                                                                                ? "Token CSRF inválido ou expirado."
                                                                                : "Seu perfil não possui permissão para esta operação.")))
                                .logout(l -> l.logoutUrl("/api/auth/logout").invalidateHttpSession(true)
                                                .deleteCookies(cookieSessao)
                                                .logoutSuccessHandler((req, res, auth) -> res.setStatus(204)));
                var loginGoogle = google.getIfAvailable();
                if (loginGoogle != null) loginGoogle.configurar(http, clientesGoogle.getObject(), autorizacoesGoogle.getObject());
                return http.build();
        }
}
