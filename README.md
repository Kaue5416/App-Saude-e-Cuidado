# App Saúde & Consulta (S&C) — Entrega 03

Aplicativo mobile para busca e agendamento de consultas médicas e veterinárias, desenvolvido com **React Native**, **Expo** e **TypeScript**, integrado a uma **API REST** construída com **Node.js e Express** e a um banco de dados relacional **PostgreSQL**, hospedado no Neon.

## Integrante

- Kauê de Souza Marinho

## Descrição do Projeto

O **Saúde & Consulta (S&C)** é um aplicativo desenvolvido para facilitar a busca por profissionais de saúde e o gerenciamento de consultas médicas e veterinárias.

O sistema permite que os usuários realizem cadastro e login com autenticação JWT, utilizando controle de acesso por perfil (RBAC), com os papéis de paciente, médico e administrador.

Por meio do aplicativo, é possível buscar profissionais por especialidade, consultar horários disponíveis, agendar, reagendar e cancelar consultas, acompanhar o histórico de atendimentos, avaliar profissionais, consultar orientações e receber notificações.

O aplicativo também disponibiliza gerenciamento de perfil, incluindo seleção de foto da galeria.

## Links do Projeto

- **Protótipo no Figma:** [Acessar protótipo](https://www.figma.com/design/Syu9uPGxsuJKyZzWRMuDRa/S-C?node-id=0-1&t=pEZoB5x5PJ6EF7eT-1)
- **Builds do aplicativo:** [Acessar builds](https://expo.dev/accounts/kaue_marinho/projects/App-SC/builds)

## Tecnologias Utilizadas

- **Mobile:** React Native, Expo e TypeScript.
- **Bibliotecas mobile:** `expo-image-picker` e `expo-notifications`.
- **Back-end:** Node.js e Express.
- **Bibliotecas do back-end:** `cors`, `dotenv`, `jsonwebtoken`, `bcryptjs` e `pg`.
- **Banco de dados:** PostgreSQL, hospedado no Neon.
- **Build e publicação:** Expo Application Services (EAS Build).

## Banco de Dados

O banco de dados utiliza PostgreSQL e possui as seguintes tabelas:

1. `usuarios` — armazena os dados dos usuários e seus respectivos perfis de acesso.
2. `medicos` — armazena informações dos profissionais.
3. `consultas` — registra os agendamentos e seus status.
4. `avaliacoes` — armazena as avaliações realizadas pelos pacientes.
5. `prontuarios` — armazena registros e orientações dos atendimentos.
6. `notificacoes` — registra as notificações destinadas aos usuários.
7. `historico_consultas` — registra as alterações de data e horário dos reagendamentos, mantendo os valores anteriores e novos.

## Casos de Uso e Endpoints da API

### Casos de Uso Iniciais (UC01 – UC09)

- **UC01 — Cadastro e autenticação:** permite cadastrar usuários e realizar login.
  - `POST /api/usuarios/cadastro`
  - `POST /api/usuarios/login`
- **UC02 / UC07 — Busca de profissionais:** permite listar e filtrar profissionais por especialidade.
  - `GET /api/medicos?especialidade=...`
- **UC03 — Consulta de horários:** permite consultar os horários ocupados de um profissional.
  - `GET /api/medicos/:medico_id/horarios?data=YYYY-MM-DD`
- **UC04 — Agendamento:** permite criar uma nova consulta.
  - `POST /api/consultas`
- **UC05 — Reagendamento:** permite alterar a data e o horário de uma consulta.
  - `PUT /api/consultas/:id/reagendar`
- **UC06 — Cancelamento:** permite cancelar uma consulta.
  - `DELETE /api/consultas/:id`
- **UC08 — Atualização de perfil:** permite atualizar os dados do usuário.
  - `PUT /api/usuarios/:id`
- **UC09 — Consultas e histórico:** permite listar as consultas do usuário, incluindo consultas anteriores e canceladas.
  - `GET /api/consultas/usuario/:usuario_id`

### Novos Casos de Uso — Entrega 03 (UC10 – UC14)

- **UC10 — Avaliação de consulta:** permite avaliar uma consulta realizada.
  - `POST /api/consultas/:id/avaliacao`
- **UC11 — Registro de atendimento:** permite consultar registros e orientações da consulta.
  - `GET /api/consultas/:id/registro`
- **UC12 — Notificações:** permite listar notificações e marcar notificações como lidas.
  - `GET /api/usuarios/:usuario_id/notificacoes`
  - `PATCH /api/notificacoes/:id/ler`
- **UC13 — Conclusão de consulta:** permite registrar a conclusão de um atendimento.
  - `PATCH /api/consultas/:id/concluir`
- **UC14 — Histórico de reagendamentos:** permite consultar as alterações realizadas em uma consulta, identificando a data e o horário anteriores e os novos.
  - `GET /api/consultas/:id/historico`

## Histórico de Reagendamentos

Na Entrega 03, foi implementado o registro das alterações de agendamento.

Quando uma consulta é reagendada, o sistema registra:

- Identificação da consulta.
- Identificação do usuário.
- Data e horário anteriores.
- Nova data e horário.
- Tipo de alteração.
- Data em que a alteração foi registrada.

Essas informações são armazenadas na tabela `historico_consultas`

## Diagrama de Classes

![Diagrama de Classe](assets/Diagrama(atualizado).png)

### Diagrama de Classes Refatorado (Domínio Final)

```mermaid
classDiagram
    class Usuario {
        +UUID id
        +String nome
        +String email
        +String senha
        +String telefone
        +String role
        +DateTime criado_em
        +cadastrar()
        +autenticar()
        +atualizarPerfil()
    }

    class Medico {
        +UUID id
        +String nome
        +String especialidade
        +String crm
        +Decimal valor_consulta
        +listar()
        +buscarPorEspecialidade()
    }

    class Consulta {
        +UUID id
        +UUID usuario_id
        +UUID medico_id
        +DateTime data_hora
        +String status
        +String observacoes
        +DateTime criado_em
        +agendar()
        +reagendar()
        +cancelar()
        +concluir()
        +listarDoUsuario()
    }

    class Avaliacao {
        +UUID id
        +UUID consulta_id
        +UUID usuario_id
        +Integer nota
        +String comentario
        +DateTime criado_em
        +avaliar()
    }

    class ProntuarioRegistro {
        +UUID id
        +UUID consulta_id
        +String profissional_nome
        +String resumo_atendimento
        +String prescricao_orientacoes
        +DateTime criado_em
        +buscarRegistro()
    }

    class Notificacao {
        +UUID id
        +UUID usuario_id
        +String titulo
        +String mensagem
        +Boolean lida
        +DateTime criado_em
        +listar()
        +marcarComoLida()
    }

    class HistoricoConsulta {
        +UUID id
        +UUID consulta_id
        +UUID usuario_id
        +DateTime data_hora_anterior
        +DateTime data_hora_nova
        +String tipo_alteracao
        +DateTime criado_em
        +registrarAlteracao()
        +consultarHistorico()
    }

    Usuario "1" -- "*" Consulta : realiza
    Medico "1" -- "*" Consulta : possui
    Consulta "1" -- "0..1" Avaliacao : recebe
    Consulta "1" -- "0..1" ProntuarioRegistro : gera
    Usuario "1" -- "*" Notificacao : recebe
    Consulta "1" -- "*" HistoricoConsulta : possui
    Usuario "1" -- "*" HistoricoConsulta : realiza
```

## Como Executar o Projeto

### 1. Back-end

1. Acesse a pasta do projeto.
2. Instale as dependências:

```bash
npm install
```

3. Configure as variáveis de ambiente no arquivo `.env`:

```env
DATABASE_URL=sua_string_de_conexao
JWT_SECRET=sua_chave_secreta
```

4. Inicie o servidor:

```bash
node server.js
```
O servidor deverá permanecer em execução enquanto o aplicativo estiver utilizando a API local.

### 2. Aplicativo Mobile

1. Instale as dependências do projeto:

```bash
npm install
```
2. Configure o endereço da API na variável `EXPO_PUBLIC_API_URL`, caso utilizada pelo projeto.
3. Inicie o Expo:

```bash
npx expo start
```
4. Abra o aplicativo pelo Expo Go ou pelo ambiente configurado para execução.

## Considerações Finais

O projeto S&C busca oferecer uma solução integrada para o gerenciamento de consultas médicas e veterinárias, reunindo funcionalidades de cadastro, autenticação, agendamento, reagendamento, cancelamento, avaliações, notificações e registros de atendimento.

Na Entrega 03, foram ampliadas as funcionalidades do sistema e implementado o histórico de reagendamentos, permitindo armazenar e consultar as alterações realizadas nas consultas.

A aplicação utiliza uma arquitetura integrada entre o aplicativo mobile, a API REST e o banco de dados PostgreSQL, garantindo a persistência das informações e o controle de acesso aos recursos do sistema.