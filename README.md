# Aluguéis – App de Gestão de Aluguéis
 
Aplicativo móvel para o proprietário organizar seus **imóveis** (casas e apartamentos), os **inquilinos** de cada imóvel e os **comprovantes de pagamento** (foto ou PDF).
 
Funciona **100% offline**: todos os dados e arquivos ficam guardados no próprio celular, sem servidor e sem API externa.
 
> **Status:** em desenvolvimento (versão 1). Acompanhe o andamento na seção [Roadmap](#roadmap).
 
---
 
## Funcionalidades (versão 1)
 
- Login local com senha e, opcionalmente, biometria
- Cadastro, edição, busca e exclusão de imóveis
- Cadastro de inquilinos por imóvel, com a situação de pagamento (Em dia ou Atrasado)
- Comprovantes por foto, galeria ou PDF, com mês de referência e status (Pago, Pendente, Atrasado)
- Visualização do comprovante e abertura em outro aplicativo ("Abrir com…") ou compartilhamento
- Backup e restauração em arquivo `.zip` (banco + comprovantes)
 
**Fora da versão 1:** sincronização na nuvem, API, notificações e múltiplos dispositivos.
 
## Tecnologias
 
| Área | Tecnologia |
|---|---|
| Base | Expo, React Native, TypeScript |
| Navegação | Expo Router |
| Banco de dados | `expo-sqlite` + Drizzle ORM (com migrações) |
| Arquivos | `expo-file-system`, `expo-image-picker`, `expo-document-picker`, `expo-sharing` |
| Segurança | `expo-secure-store`, `expo-crypto`, `expo-local-authentication` |
| Formulários | React Hook Form + Zod |
| Interface | NativeWind (Tailwind) + React Native Reusables |
 
## Como rodar
 
### Pré-requisitos
 
- [Node.js](https://nodejs.org) (versão LTS) e Git
- App **Expo Go** instalado no celular (Android ou iOS)
- Computador e celular na mesma rede Wi-Fi
 
### Instalação
 
```bash
git clone <URL-DO-REPOSITORIO>
cd alugueis
npm install
```
 
### Execução
 
```bash
npx expo start
```
 
Escaneie o QR code com a câmera (iPhone) ou com o Expo Go (Android).
 
> Algumas funções (como a criação do `.zip` do backup) podem exigir um *development build* em vez do Expo Go. Quando isso acontecer, será indicado aqui.
 
## Estrutura do projeto
 
```
alugueis/
├── app/                      Rotas e telas (Expo Router)
│   ├── _layout.tsx           Migrações do banco e proteção de login
│   ├── login.tsx
│   └── (app)/
│       ├── index.tsx             Meus imóveis
│       ├── imovel/[id].tsx       Inquilinos
│       ├── inquilino/[id].tsx    Comprovantes
│       ├── comprovante/[id].tsx  Visualizar
│       ├── novo-imovel.tsx
│       ├── novo-inquilino.tsx
│       ├── novo-comprovante.tsx
│       └── configuracoes.tsx
├── src/
│   ├── db/                   Conexão, schema (Drizzle) e migrações
│   ├── repositories/         Única camada que acessa o banco
│   ├── services/             Regras do app (login, arquivos, backup)
│   ├── components/           Componentes visuais (ui/ e cartões)
│   ├── hooks/
│   ├── validators/           Esquemas do Zod
│   ├── contexts/
│   ├── utils/
│   └── theme/
└── assets/
```
 
**Fluxo entre camadas:** Tela → Hook → Repositório → Banco. As regras do app (login, arquivos, backup) ficam em `services/`.
 
## Banco de dados
 
SQLite local, com quatro tabelas ligadas ao usuário:
 
| Tabela | Descrição |
|---|---|
| `usuarios` | Usuário local (senha com hash e salt) |
| `imoveis` | Casas e apartamentos |
| `inquilinos` | Inquilinos de cada imóvel |
| `comprovantes` | Comprovantes de pagamento (o arquivo fica no disco; o banco guarda o caminho) |
 
Decisões pensadas para uma API futura:
 
- IDs em **UUID**, gerados no próprio aparelho
- `usuario_id` em todas as tabelas
- `atualizado_em` e `excluido_em` (exclusão lógica) em todas as tabelas
 
Os arquivos dos comprovantes ficam em `comprovantes/{usuario_id}/{imovel_id}/{inquilino_id}/`, dentro do espaço privado do app.
 
## Roadmap
 
| Sprint | Objetivo | Status |
|---|---|---|
| 0 | Preparação: projeto, banco e estrutura | Em andamento |
| 1 | Acesso: criar senha, entrar, biometria | A fazer |
| 2 | Imóveis e inquilinos | A fazer |
| 3 | Comprovantes: adicionar (foto, galeria, PDF) | A fazer |
| 4 | Comprovantes: visualizar e gerenciar | A fazer |
| 5 | Backup e configurações | A fazer |
| 6 | Qualidade e publicação (APK) | A fazer |
 
## Documentação
 
A documentação completa do projeto (regras de negócio, requisitos, diagramas, API futura, design e sprints) fica na pasta `docs/`. Se ainda não estiver aqui, adicione os arquivos exportados.
 
## Cuidados
 
- **Backup é essencial:** desinstalar o app ou perder o celular apaga todos os dados. Use a função de exportar backup com frequência.
- A senha protege o acesso ao app, mas **não criptografa os arquivos**.
- A pasta do app é privada do sistema e não aparece no gerenciador de arquivos.
 
## Contribuindo
 
Projeto pessoal em fase inicial. Sugestões e correções são bem-vindas por *issue* ou *pull request*.
 

 
>>>>>>> b50dc1c5a7877384576348c0823f021d64579fa8
