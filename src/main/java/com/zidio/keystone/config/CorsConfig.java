package com.zidio.keystone.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class CorsConfig {

    @Value("${app.frontend-url:}")
    private String frontendUrl;

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        // Local Vite development servers
        configuration.addAllowedOriginPattern("http://localhost:*");

        // Exact production frontend URL
        configuration.addAllowedOrigin(
                "https://keystone-fullstack-1.onrender.com"
        );

        // Optional URL supplied through Render environment variables
        if (frontendUrl != null && !frontendUrl.isBlank()) {
            configuration.addAllowedOrigin(frontendUrl.trim());
        }

        configuration.addAllowedMethod("*");
        configuration.addAllowedHeader("*");
        configuration.setAllowCredentials(false);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}
