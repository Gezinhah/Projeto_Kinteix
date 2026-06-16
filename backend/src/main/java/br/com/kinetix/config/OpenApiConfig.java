package br.com.kinetix.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;

@OpenAPIDefinition(
        info = @Info(
                title = "Kinetix API",
                version = "v1",
                description = "API do projeto Kinetix"
        )
)
public class OpenApiConfig {
}
