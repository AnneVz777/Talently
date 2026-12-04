# Testes de sistema do Talently (behave + Selenium)

Estes testes **abrem o site de verdade num navegador Chrome**, clicam, preenchem o formulário e conferem o que
aparece na tela, como um usuário faria. Cada teste é um **cenário** escrito em português no arquivo
`features/talently.feature` (linguagem Gherkin).

## O que você precisa ter instalado

| Programa | Para quê | Como conferir (no terminal) |
| --- | --- | --- |
| Node.js 20.19+ ou 22.12+ | rodar o site | `node -v` |
| Python 3.9 ou mais novo | rodar os testes | `python --version` |
| Google Chrome | o navegador que o teste abre | abra o Chrome normalmente |
| Internet (só na 1ª vez) | o Selenium baixa o ChromeDriver sozinho | — |

## Passo a passo

Use **dois terminais** abertos ao mesmo tempo (no VS Code: Terminal > Novo Terminal, e clique no `+` para abrir outro).

### Terminal 1: deixar o site rodando

Dentro da pasta do projeto (onde está o `package.json`):

```powershell
npm install
npm run dev
```

Aguarde aparecer o endereço **http://localhost:8443**. Abra no navegador e confira que o Talently aparece.
**Deixe este terminal aberto**: se você fechar, o site sai do ar e os testes falham.

### Terminal 2: rodar os testes

```powershell
cd tests/system
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
behave
```

- `python -m venv .venv` cria uma "caixinha" só para este projeto (faça só na primeira vez).
- Se o PowerShell reclamar de "execução de scripts desabilitada", rode antes:
  `Set-ExecutionPolicy -Scope Process Bypass` e repita o `Activate.ps1`.
- Nas próximas vezes basta: `cd tests/system`, ativar o `.venv` e rodar `behave`.

### O que você deve ver

Ao final, algo como:

```
1 feature passed, 0 failed, 0 skipped
8 scenarios passed, 0 failed, 1 skipped
```

O **1 skipped** é o CT-39, de propósito (veja "Cenário pendente" abaixo). Não é erro.

## Comandos úteis

| Quero... | Comando (PowerShell) |
| --- | --- |
| Ver o Chrome abrindo e clicando | `$env:HEADLESS="0"; behave` |
| Rodar só um cenário | `behave --tags=@CT-35` |
| Usar outra porta do site | `$env:TALENTLY_URL="http://localhost:5173"; behave` |
| Rodar também o cenário pendente | `behave -D incluir_pendentes=1` |
| Gerar relatório XML (JUnit) | `behave --junit --junit-directory ../../docs/relatorios` |

(No CMD do Windows, troque `$env:NOME="valor";` por `set NOME=valor&&`.)

## Evidências (capturas de tela)

A cada cenário o próprio teste salva uma imagem em `tests/system/evidencias/`.
O nome termina em `__passed` ou `__failed`. Use essas imagens no plano de teste e nos slides.

## Cenário pendente (CT-39): defeito D2

O site **ainda não está ligado ao modelo**: a tela de resultado mostra "Integração pendente" e
"Não disponível" no lugar da classificação. O CT-39 verifica "Permaneceu"/"Saiu" e a probabilidade
(ex.: 87,3%), então só passa quando o modelo estiver conectado.

- Ele é **pulado por padrão** para o resultado da demonstração não ficar vermelho por um defeito já conhecido.
- Ele **não foi apagado**: `behave -D incluir_pendentes=1` roda o CT-39 e ele **falha com uma mensagem
  explicando o motivo**. Registre essa execução como o defeito D2 no plano.

## Como as peças se encaixam

| Arquivo | Papel |
| --- | --- |
| `features/talently.feature` | os cenários, em português (o "roteiro" do teste) |
| `features/steps/talently_steps.py` | o código Selenium de cada frase do roteiro |
| `features/environment.py` | abre o Chrome antes de cada cenário, tira a foto e fecha depois |
| `../../src/App.tsx` | o site; os elementos têm `data-testid` para o teste achá-los sem erro |
| `../../src/validacao.ts` | as faixas válidas (idade 22 a 41 etc.) |

## Problemas comuns

| Mensagem | O que fazer |
| --- | --- |
| `Não consegui abrir http://localhost:8443` | O site não está no ar. Rode `npm run dev` no Terminal 1. |
| `No module named 'selenium'` ou `'behave'` | O `.venv` não está ativo. Rode `.venv\Scripts\Activate.ps1` e depois `pip install -r requirements.txt`. |
| `No module named 'pkg_resources'` | Rode `pip install setuptools`. |
| `behave` diz que não achou a pasta `features` | Você não está em `tests/system`. Rode `cd tests/system`. |
| Erro baixando o ChromeDriver | Falta internet na 1ª execução, ou o Chrome não está instalado. |
| `Não apareceu na tela: ... (data-testid='...')` | O texto/elemento esperado não está na tela. Veja a captura em `evidencias/` e compare com o site. |

## Se você mudar a faixa de idade

1. Edite só `src/validacao.ts` (objeto `LIMITES`).
2. Atualize os números nos cenários CT-36 e CT-37 em `talently.feature` (22, 41 e 21, 42 viram os novos limites e vizinhos).
3. Atualize o plano de teste (Seções 8.1 e 8.3).
