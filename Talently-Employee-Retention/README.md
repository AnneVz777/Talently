# Talently — Employee Retention

Projeto React + TypeScript + Vite baseado no protótipo enviado.

## Requisitos
- Node.js 20.19+ ou 22.12+
- npm (ou pnpm)

## Como executar no VS Code

1. Extraia esta pasta.
2. Abra a pasta `Talently-Employee-Retention` no VS Code.
3. Abra o terminal integrado: **Terminal > Novo Terminal**.
4. Instale as dependências:

   ```bash
   npm install
   ```

5. Inicie o servidor:

   ```bash
   npm run dev
   ```

6. Abra no navegador o endereço exibido pelo Vite: **`http://localhost:8443`** (a porta padrão deste projeto está em `vite.config.ts`; se a 8443 estiver ocupada, o servidor não inicia).

## Gerar versão de produção

```bash
npm run build
```

Os arquivos finais serão criados na pasta `dist`.

## Estrutura principal

- `src/App.tsx`: páginas, componentes, navegação e interações da aplicação.
- `src/index.css`: identidade visual, estilos e responsividade.
- `src/main.tsx`: inicialização do React.
- `index.html`: documento HTML principal.
- `package.json`: dependências e comandos do projeto.

## Testes automatizados de sistema (behave + Selenium)

Os testes ficam em `tests/system/`. O passo a passo completo, para quem nunca usou, está em
[`tests/system/LEIA-ME.md`](tests/system/LEIA-ME.md). Resumo:

```bash
# terminal 1: deixe o site rodando
npm run dev

# terminal 2: rode os testes
cd tests/system
pip install -r requirements.txt
behave
```

## Faixas válidas do formulário

O formulário "Nova previsão" aceita somente valores inteiros nas faixas abaixo (as mesmas do plano de teste
e de `validar_entrada()` em Python). Para mudar, edite apenas `src/validacao.ts`.

| Campo | Faixa |
| --- | --- |
| Age | 22 a 41 |
| JoiningYear | 2012 a 2018 |
| ExperienceInCurrentDomain | 0 a 7 |

## Observações sobre as funcionalidades

O projeto preserva o comportamento presente no protótipo. As telas de autenticação, perfil, configurações e histórico ainda não estão conectadas a um backend persistente. O formulário valida e prepara os dados da previsão, mas o serviço preditivo ainda não está integrado; por isso, a tela de resultado informa que a integração está pendente e não inventa uma classificação ou probabilidade.

Para transformar essas partes em funcionalidades reais, será necessário conectar uma API/backend, autenticação, banco de dados e o serviço/modelo de previsão.
