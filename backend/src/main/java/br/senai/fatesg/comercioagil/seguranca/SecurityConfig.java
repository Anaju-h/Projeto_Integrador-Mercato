package br.senai.fatesg.comercioagil.seguranca;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Autenticação stateless por JWT em cookie HttpOnly (DS-059: sem localStorage/sessionStorage).
 * CORS fechado: front e API ficam no mesmo domínio atrás do NGINX (SAMEORIGIN).
 */
@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain filtros(HttpSecurity http, JwtCookieFilter jwtFilter) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())            // cookie SameSite=Strict, mesma origem
            .cors(cors -> cors.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .headers(h -> h.frameOptions(f -> f.sameOrigin()))
            .authorizeHttpRequests(a -> a
                .requestMatchers("/auth/login", "/auth/logout", "/actuator/health").permitAll()
                // RN: só ADMINISTRADOR altera cadastros sensíveis e vê dados gerenciais
                .requestMatchers("/usuarios/**", "/painel/**", "/relatorios/**", "/despesas/**",
                    "/categorias-despesa/**", "/fornecedores/**").hasRole("ADMINISTRADOR")
                .requestMatchers(HttpMethod.POST,  "/produtos/**", "/categorias/**", "/estoque/**").hasRole("ADMINISTRADOR")
                .requestMatchers(HttpMethod.PUT,   "/produtos/**", "/categorias/**").hasRole("ADMINISTRADOR")
                .requestMatchers(HttpMethod.PATCH, "/produtos/**", "/categorias/**").hasRole("ADMINISTRADOR")
                .requestMatchers(HttpMethod.PATCH, "/clientes/*/inativar").hasRole("ADMINISTRADOR")
                .requestMatchers(HttpMethod.POST, "/vendas/*/cancelar").hasRole("ADMINISTRADOR")
                .requestMatchers(HttpMethod.DELETE, "/**").denyAll()   // RN: inativar, nunca excluir
                .anyRequest().authenticated())
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
            .build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }
}
