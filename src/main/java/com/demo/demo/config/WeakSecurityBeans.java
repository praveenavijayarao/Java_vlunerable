package com.demo.demo.config;

import org.h2.server.web.JakartaWebServlet;

import org.springframework.boot.tomcat.servlet.TomcatServletWebServerFactory;
import org.springframework.boot.web.servlet.ServletRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Extra misconfigurations for the lab.
 *
 * - CORS: every Origin is reflected and credentials are allowed (vuln #22)
 * - Tomcat TRACE method enabled                            (vuln #48)
 * - H2 console exposed without authentication              (vuln #31/36)
 */
@Configuration
public class WeakSecurityBeans {

    // Vuln #22: CORS misconfiguration - reflect ANY origin + allow credentials
    @Bean
    public WebMvcConfigurer weakCorsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        .allowedOriginPatterns("*")
                        .allowedMethods("*")
                        .allowedHeaders("*")
                        .allowCredentials(true);
            }
        };
    }

    // Vuln #48: unrestricted HTTP methods - TRACE enabled on the connector
    @Bean
    public TomcatServletWebServerFactory tomcatFactory() {
        TomcatServletWebServerFactory factory = new TomcatServletWebServerFactory();
        factory.addConnectorCustomizers(connector -> connector.setAllowTrace(true));
        return factory;
    }

    // Vuln #31/36: H2 console exposed at /h2-console with no authentication
    // (Boot 4 removed the h2-console auto-configuration, so register it manually)
    @Bean
    public ServletRegistrationBean<JakartaWebServlet> h2ConsoleServlet() {
        ServletRegistrationBean<JakartaWebServlet> registration =
                new ServletRegistrationBean<>(new JakartaWebServlet(), "/h2-console/*");
        registration.addInitParameter("webAllowOthers", "true");
        return registration;
    }
}
