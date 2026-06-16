# Requisitos Iniciais - KINETIX

## Objetivo
Desenvolver uma plataforma HealthTech para apoiar fisioterapeutas e pacientes no acompanhamento, prescricao e reabilitacao fisica.

## Requisitos funcionais
- Permitir login de fisioterapeuta e paciente.
- Permitir cadastro de pacientes.
- Permitir cadastro de fisioterapeutas.
- Permitir cadastro de exercicios.
- Permitir prescricao de exercicios.
- Permitir agendamento de atendimento.
- Permitir registro de dor pelo paciente.
- Permitir visualizacao da ficha de exercicios no aplicativo.
- Permitir visualizacao da agenda no painel web.
- Permitir bloqueio de exercicios por regra de dor.

## Requisitos nao funcionais
- Utilizar Java 21 e Spring Boot 3 no backend.
- Utilizar React no painel web.
- Utilizar React Native Expo no mobile.
- Utilizar SQL Server como banco de dados.
- Utilizar Flyway para versionamento do schema.
- Utilizar JWT para autenticacao.
- Disponibilizar documentacao da API via Swagger.
- Considerar LGPD no tratamento dos dados.

## Escopo MVP
- Login
- CRUD de pacientes
- CRUD de fisioterapeutas
- CRUD de exercicios
- Prescricao simples
- Ficha do paciente no app
- Registro de dor
- Agendamento basico
