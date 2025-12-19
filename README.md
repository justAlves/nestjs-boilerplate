# Backend Boilerplate

## Visao geral
Este projeto e um boilerplate NestJS com Prisma, focado em modularizacao e geracao rapida de recursos. A base prioriza separacao de responsabilidades, padroes previsiveis e consistencia entre modulos.

## Padroes de projeto
- **Modular por dominio:** cada recurso vive em `src/modules/<recurso>/` com `controller`, `service` e `module`.
- **DTOs e validacao:** DTOs em `src/modules/<recurso>/dto/` para entrada/saida.
- **Repositorio compartilhado:** contratos e implementacoes em `src/shared/repository/` para acesso a dados.
- **Tipos compartilhados:** tipos e entidades Swagger em `src/shared/types/` e `src/shared/swagger/entities/`.
- **Configuracoes isoladas:** arquivos de configuracao em `src/config/`.

## Estrutura do projeto
- `src/` codigo da aplicacao.
- `prisma/` schemas e migrations.
- `tools/devkit/` toolkit de geracao de recursos.
- `dist/` build gerado pelo Nest.

## Comandos principais
- `npm run start` inicia a API.
- `npm run start:dev` watch mode + Prisma Studio.
- `npm run build` gera `dist/`.
- `npm run lint` ESLint com auto-fix.
- `npm run format` Prettier nos arquivos TypeScript.
- `npm run test` e `npm run test:e2e` executam testes Jest.

## Toolkit (Devkit)
O toolkit vive em `tools/devkit/` e gera toda a estrutura de um recurso a partir de templates EJS. Ele roda via:

```bash
npm run g:res
```

Fluxo:
1. O CLI pergunta o nome do recurso (ex: `User`).
2. Em seguida abre um wizard de campos do modelo Prisma.
3. Gera arquivos em `src/modules/`, `src/shared/` e `prisma/schema/`.
4. Atualiza `src/app.module.ts` para importar o modulo criado.

Exemplo de campos no wizard: `name:string, age?:int` (use `?` para opcional).

Arquivos gerados (exemplos):
- `src/modules/users/users.controller.ts`
- `src/modules/users/users.service.ts`
- `src/modules/users/dto/create-user.dto.ts`
- `src/shared/repository/user.repository.ts`
- `src/shared/types/user.type.ts`
- `prisma/schema/user.prisma`

Templates ficam em `tools/devkit/src/templates/`.

### Como melhorar o toolkit
- **Relacoes Prisma:** suporte a `@relation`, arrays e enums.
- **UUID real:** aplicar `@db.Uuid` automaticamente quando tipo for `uuid`.
- **Validacoes DTO:** gerar decorators de `class-validator` com base no tipo.
- **Hooks de formatacao:** rodar Prettier/ESLint ao final.
- **Seguranca de sobrescrita:** avisar ou bloquear quando arquivos ja existem.
- **CLI mais rica:** flags para `--skip-prisma`, `--skip-swagger`, `--only=controller,service`.
- **Testes do devkit:** validar o output dos templates com snapshots.

## Observacoes
- Segredos devem ir para variaveis de ambiente (projeto usa `dotenv`).
- O Prisma Studio sobe junto com `start:dev`.
