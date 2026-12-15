# Email Service

Serviço independente de envio de e-mails, desenvolvido em TypeScript e Node.js, com API HTTP baseada em Fastify.

O objetivo é centralizar o envio de e-mails de diferentes aplicações, começando pelo WikiStudy, mas mantendo uma arquitetura reutilizável para outros projetos.

## 1. Tecnologias

- Node.js 24+
- TypeScript
- Fastify
- Nodemailer
- Zod
- dotenv
- Gmail SMTP

## 2. Arquitetura

O serviço utiliza uma arquitetura baseada em abstração de providers.

```text
Cliente (WikiStudy, outros projetos)
              |
              v
         Fastify API
              |
              v
       Email Routes
              |
              v
        EmailService
              |
              v
       EmailProvider
              |
              v
         SmtpProvider
              |
              v
          Gmail SMTP
```

A interface `EmailProvider` permite substituir o Gmail por outros provedores futuramente, sem modificar a lógica principal do serviço.

Possíveis provedores futuros:

- Brevo
- Amazon SES
- Resend
- Outros servidores SMTP

## 3. Estrutura atual

```text
src/
├── modules/
│   └── emails/
│       ├── email.routes.ts
│       └── email.service.ts
├── providers/
│   ├── email-provider.ts
│   └── smtp/
│       └── smtp.provider.ts
├── config/
│   └── env.ts
├── lib/
├── app.ts
├── server.ts
└── test-smtp.ts
```

`test-smtp.ts` é um arquivo temporário utilizado para testar a conexão SMTP.

## 4. Configuração

### Instalação

```bash
npm install
```

### Variáveis de ambiente

Criar um arquivo `.env` na raiz:

```env
PORT=3000
HOST=0.0.0.0

API_KEY=sua_chave_segura

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false

SMTP_USER=wikistudy.email@gmail.com
SMTP_PASSWORD=sua_senha_de_app
```

A senha SMTP deve ser uma senha de app gerada pelo Google, não a senha normal da conta.

Nunca versionar o arquivo `.env`.

### Arquivo `.gitignore`

```gitignore
node_modules/
dist/
.env
```

## 5. Scripts

Atualmente, o `package.json` possui os seguintes scripts:

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test:smtp": "tsx src/test-smtp.ts"
  }
}
```

### Desenvolvimento

```bash
npm run dev
```

### Compilação

```bash
npm run build
```

### Produção

```bash
npm start
```

### Teste SMTP

```bash
npm run test:smtp
```

## 6. Endpoints

### Health Check

```http
GET /v1/health
```

Resposta:

```json
{
  "status": "ok",
  "service": "email-service"
}
```

### Envio de e-mail

```http
POST /v1/emails
```

Autenticação:

```http
x-api-key: SUA_API_KEY
```

Corpo da requisição:

```json
{
  "to": ["destinatario@gmail.com"],
  "subject": "Assunto do e-mail",
  "html": "<h1>Olá!</h1><p>Mensagem de teste.</p>",
  "text": "Olá! Mensagem de teste."
}
```

O campo `text` é opcional.

O remetente é definido pelo próprio serviço, utilizando `SMTP_USER`. O cliente não pode escolher livremente o remetente.

Resposta de sucesso:

```json
{
  "ok": true,
  "id": "<message-id@gmail.com>"
}
```

Resposta de autenticação inválida:

```json
{
  "ok": false,
  "error": "Invalid API key."
}
```

## 7. Segurança e validação

A API já possui:

- Autenticação por API Key.
- Validação dos dados com Zod.
- Remetente controlado pelo servidor.
- Tratamento de erros no envio.
- Registro de erros pelo logger do Fastify.

### Limites de entrada planejados

O schema do endpoint deverá aplicar os seguintes limites:

| Campo | Limite |
|---|---:|
| Destinatários | 1 a 10 |
| Assunto | 200 caracteres |
| HTML | 100.000 caracteres |
| Texto | 100.000 caracteres |

**Atenção:** esses limites foram definidos como próxima alteração durante o desenvolvimento. Confirmar se já foram aplicados ao retomar o projeto.

## 8. Estado atual do projeto

### Concluído

- [x] Inicialização do projeto Node.js.
- [x] Configuração do TypeScript.
- [x] Instalação das dependências.
- [x] Configuração das variáveis de ambiente.
- [x] Criação da interface `EmailProvider`.
- [x] Implementação do `SmtpProvider`.
- [x] Configuração do Gmail SMTP.
- [x] Teste de conexão SMTP.
- [x] Criação do `EmailService`.
- [x] Criação do endpoint `POST /v1/emails`.
- [x] Autenticação por API Key.
- [x] Integração com Fastify.
- [x] Compilação TypeScript sem erros.
- [x] Primeiro envio real de e-mail.
- [x] Confirmação de recebimento da mensagem.

### Próximas tarefas

1. Aplicar os limites de entrada no schema Zod.
2. Implementar rate limiting por API Key.
3. Melhorar a proteção contra abuso.
4. Organizar melhor o tratamento de erros.
5. Criar API Keys individuais por projeto.
6. Implementar histórico de envios.
7. Avaliar PostgreSQL e Drizzle.
8. Implementar templates de e-mail.
9. Avaliar fila de processamento para envios.
10. Preparar deploy em ambiente de produção.

## 9. Decisões arquiteturais

- Manter o serviço independente das aplicações consumidoras.
- Não acoplar a lógica de negócio ao Nodemailer.
- Utilizar uma interface para abstrair os provedores.
- Manter as credenciais exclusivamente no servidor.
- Não introduzir Redis ou filas enquanto não houver necessidade.
- Utilizar PostgreSQL futuramente para persistência de dados.
- Permitir que diferentes projetos utilizem o mesmo serviço através de API Keys próprias.

## 10. Observações sobre Gmail SMTP

O Gmail está sendo utilizado inicialmente por ser uma alternativa gratuita que não exige domínio próprio.

Entretanto, ele possui limites de envio e políticas próprias. Não deve ser considerado equivalente a uma infraestrutura transacional especializada.

Quando o volume de envios crescer, será necessário avaliar a migração para um provedor dedicado.

---

**Projeto:** Email Service  
**Linguagem:** TypeScript  
**Runtime:** Node.js  
**Transporte atual:** Gmail SMTP  
**Estado:** MVP funcional, em desenvolvimento.
