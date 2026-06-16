# Modelo Conceitual Inicial - KINETIX

## Entidades principais
- Usuario
- Paciente
- Fisioterapeuta
- Exercicio
- Prescricao
- PrescricaoExercicio
- RegistroDor
- Agendamento

## Relacionamentos iniciais
- Usuario autentica o acesso ao sistema.
- Fisioterapeuta cadastra pacientes.
- Fisioterapeuta cadastra exercicios.
- Fisioterapeuta cria prescricoes para pacientes.
- Prescricao possui varios exercicios.
- Paciente registra dor associada a um exercicio.
- Paciente solicita agendamento com fisioterapeuta.

## Regras de negocio iniciais
- Um paciente deve pertencer a um fisioterapeuta responsavel.
- Um exercicio pode estar em varias prescricoes.
- Dor alta gera alerta de seguranca.
- Exercicio com dor recorrente pode ser bloqueado.
