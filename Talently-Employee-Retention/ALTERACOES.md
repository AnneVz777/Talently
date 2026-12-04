# O que foi corrigido e adicionado

## Erros corrigidos no site

| # | Erro encontrado | Onde | Correção |
| --- | --- | --- | --- |
| 1 | Validação aceitava Age 18 a 80, JoiningYear 1900 a hoje e experiência 0 a 60, contra o plano e o `validar_entrada()` em Python (22–41, 2012–2018, 0–7) | `src/App.tsx` | Faixas em um só lugar: `src/validacao.ts` (`LIMITES`) |
| 2 | O navegador bloqueava o envio com a validação nativa (`min`/`max`), então a mensagem do Talently nunca aparecia | formulário | `noValidate` no formulário; a validação é a da aplicação |
| 3 | Idade decimal (30,5) era aceita | `src/App.tsx` | Mensagem "Informe um número inteiro, sem casas decimais." |
| 4 | Nenhum elemento tinha identificador para teste | `src/App.tsx` | Atributos `data-testid` nos elementos usados pelos testes |
| 5 | README dizia porta 5173, mas o site abre na 8443 | `README.md` | README corrigido |
| 6 | Rodapé com "© 2025" fixo | `src/App.tsx` | Ano calculado automaticamente |

## Limitações que continuam (não foram "inventadas")

- **O site não está ligado ao modelo.** A tela de resultado diz "Integração pendente". Isso é o defeito **D2** e é o que o CT-39 verifica.
- O site não tem endereços por página (tudo é estado do React). Por isso o teste chega ao formulário navegando: Entrar, login de teste, Nova previsão.
- Login, histórico, perfil e configurações são só visuais (sem back-end).

## Testes adicionados

`tests/system/` com behave + Selenium: 7 cenários de caso de teste (CT-33 a CT-38, mais o CT-39 pendente),
que viram 8 execuções (CT-36 e CT-37 têm 2 exemplos cada). Veja `tests/system/LEIA-ME.md`.
