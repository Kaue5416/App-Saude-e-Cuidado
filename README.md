# App Saúde & Consulta (S&C) — Versão Final (Entrega 03)

Aplicativo mobile para busca e agendamento de consultas médicas e veterinárias, desenvolvido em **React Native**, **Expo** e **TypeScript**, integrado a uma **API REST** em **Node.js/Express** e banco de dados relacional **PostgreSQL**.

## Integrantes
- Kauê de Souza Marinho

## Descrição e Funcionalidades
O **S&C** permite que o usuário realize cadastro/login com autenticação **JWT** e controle de acesso por perfil (**RBAC**: `PACIENTE`, `MEDICO`, `ADMIN`), busque e filtre profissionais de saúde ou clínicas por especialidade (incluindo veterinária), consulte horários, agende, reagende, conclua ou cancele consultas, visualize orientações do atendimento, avalie consultas, acompanhe notificações e gerencie seu perfil com foto da galeria e lembretes via notificações locais.

- **Protótipo no Figma:** https://www.figma.com/design/Syu9uPGxsuJKyZzWRMuDRa/S-C?node-id=0-1&t=pEZoB5x5PJ6EF7eT-1
- **Buids do App:** https://expo.dev/accounts/kaue_marinho/projects/App-SC/builds

## Tecnologias Utilizadas
- **Mobile:** React Native, Expo, TypeScript, `expo-image-picker` e `expo-notifications`
- **Back-end:** Node.js, Express, `cors`, `dotenv`, `jsonwebtoken` e `bcryptjs`
- **Banco de Dados:** PostgreSQL (`pg` / Neon)
- **Build / Deploy:** Expo Application Services (EAS Build — `.apk` / `.aab` assinado)

## Banco de Dados PostgreSQL (6 Tabelas)
1. `usuarios` (inclui `role` para RBAC)
2. `medicos`
3. `consultas`
4. `avaliacoes`
5. `prontuarios_registros`
6. `notificacoes`

## Casos de Uso e Endpoints da API

### Casos de Uso Iniciais (UC01 – UC09)
- **UC01:** Cadastro e autenticação de usuário (`POST /api/usuarios/cadastro`, `POST /api/usuarios/login`)
- **UC02 / UC07:** Listar e filtrar profissionais por especialidade (`GET /api/medicos?especialidade=...`)
- **UC03:** Obter horários ocupados de um médico no dia (`GET /api/medicos/:medico_id/horarios?data=YYYY-MM-DD`)
- **UC04:** Criar agendamento (`POST /api/consultas`)
- **UC05:** Reagendar consulta (`PUT /api/consultas/:id/reagendar`)
- **UC06:** Cancelar consulta (`DELETE /api/consultas/:id`)
- **UC08:** Atualizar perfil do usuário (`PUT /api/usuarios/:id`)
- **UC09:** Listar consultas ativas e histórico (`GET /api/consultas/usuario/:usuario_id`)

### Novos Casos de Uso — Entrega 03 (UC10 – UC13)
- **UC10:** Avaliar consulta (`POST /api/consultas/:id/avaliacao`)
- **UC11:** Consultar registro e orientações da consulta (`GET /api/consultas/:id/registro`)
- **UC12:** Listar e marcar notificações como lidas (`GET /api/usuarios/:usuario_id/notificacoes`, `PATCH /api/notificacoes/:id/ler`)
- **UC13:** Concluir consulta (`PATCH /api/consultas/:id/concluir`)

![Diagrama de Classe](assets/Diagrama(atualizado).png)

## Diagrama de Classes Refatorado (Domínio Final)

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

    Usuario "1" -- "*" Consulta : realiza
    Medico "1" -- "*" Consulta : possui
    Consulta "1" -- "0..1" Avaliacao : recebe
    Consulta "1" -- "0..1" ProntuarioRegistro : gera
    Usuario "1" -- "*" Notificacao : recebe
```

## Como Executar e Gerar o Build

### 1. Back-end e Banco de Dados
1. Instale as dependências: `npm install`
2. Configure `DATABASE_URL` e `JWT_SECRET` no arquivo `.env`.
3. Inicie o servidor: `node server.js`

### 2. Aplicativo Mobile (Expo Go e EAS Build)
1. Instale as dependências: `npm install`
2. Configure `EXPO_PUBLIC_API_URL` (se necessário) com o IP local da API.
3. Para rodar em desenvolvimento: `npx expo start` e abra no **Expo Go**.
4. Para gerar o arquivo assinado (`.apk` ou `.aab`): `npx eas-cli build --platform android --profile preview` (ou `production`).