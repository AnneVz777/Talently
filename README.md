# Talently — Employee Retention Prediction

**Análise inteligente para apoiar a retenção de talentos.**

O Talently é uma plataforma de análise de retenção de funcionários. A partir de oito características
profissionais, um modelo de Machine Learning classifica um registro como **0 — permaneceu** ou
**1 — saiu** da empresa, para apoiar a análise de gestão de pessoas.

Projeto integrado das disciplinas **IA e Data Science** e **Testes de Software**
(Análise e Desenvolvimento de Sistemas, 4º período): a mesma base de dados, a mesma equipe e a mesma
aplicação são usadas para construir o modelo e para testá-lo.

> **Uso responsável.** O Talently apoia decisões, não as substitui. Ele não deve ser usado para decidir
> automaticamente quem será demitido, promovido ou rotulado como "problemático". O modelo só conhece as
> variáveis da base, padrões históricos não garantem comportamentos futuros, a previsão pode errar e uma
> associação estatística não é uma relação de causa e efeito. A supervisão humana é indispensável.

## Sumário

- [Como funciona](#como-funciona)
- [Dados](#dados)
- [Modelo](#modelo)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Como rodar](#como-rodar)
- [Faixas válidas do formulário](#faixas-válidas-do-formulário)
- [Estratégia de testes](#estratégia-de-testes)
- [Defeitos conhecidos](#defeitos-conhecidos)
- [Limitações](#limitações)
- [Equipe](#equipe)
- [Créditos](#créditos)

## Como funciona

```
Formulário (site)  →  validação  →  pré-processamento  →  modelo MLP  →  classe + probabilidade
```

1. A pessoa preenche as **oito características** no formulário "Nova previsão".
2. A entrada é validada (faixas, tipos e campos obrigatórios).
3. O pré-processamento aplica a mesma codificação e padronização usadas no treinamento.
4. O modelo treinado devolve a classe (0 ou 1) e a probabilidade.

> **Estado atual:** o site (front-end) e o modelo funcionam, mas **ainda não estão conectados**: a tela de
> resultado mostra "Integração pendente". Veja [Defeitos conhecidos](#defeitos-conhecidos) (D2).

## Dados

Employee Dataset, do Kaggle (Tawfik Elmetwally).

| Item | Valor |
| --- | --- |
| Registros originais | 4.653 |
| Duplicatas exatas removidas | 1.889 |
| Registros após a limpeza | 2.764 (1.676 permaneceram e 1.088 saíram) |
| Valores ausentes | 0 |

| Variável | Significado | Tipo |
| --- | --- | --- |
| `Education` | Nível de escolaridade | Categórica |
| `JoiningYear` | Ano de entrada na empresa | Numérica |
| `City` | Cidade associada ao funcionário | Categórica |
| `PaymentTier` | Categoria de pagamento (1 a 3), não é o salário | Categórica/ordinal |
| `Age` | Idade | Numérica |
| `Gender` | Gênero registrado na base | Categórica |
| `EverBenched` | Se já ficou sem alocação em projetos | Categórica |
| `ExperienceInCurrentDomain` | Experiência no domínio atual | Numérica |
| `LeaveOrNot` | **Variável-alvo**: 0 permaneceu, 1 saiu | Alvo |

`LeaveOrNot` nunca é informada pelo usuário: é a resposta que o modelo aprende a prever.

## Modelo

- Seis algoritmos comparados: Regressão Logística, Árvore de Decisão, Random Forest, MLP, Naive Bayes e SVM.
- Divisão 80/20 estratificada (`random_state=42`) e pré-processamento dentro de um `Pipeline`.
- Métricas: accuracy, precision, recall e F1-score. Como o interesse é identificar quem saiu, recall e F1 pesam tanto quanto a acurácia.
- Os dados têm mais exemplos de permanência que de saída, então foi testado balanceamento de classes.

Resultados do modelo escolhido (MLP) no conjunto de teste:

| Configuração | Accuracy | Precision | Recall | F1 |
| --- | --- | --- | --- | --- |
| MLP original | 81,92% | 86,88% | 63,76% | 73,54% |
| MLP balanceada | 78,66% | 75,00% | 68,81% | 71,77% |

O balanceamento aumenta o recall e reduz a precisão: é um *trade-off*, não uma melhora geral.
A comparação completa dos seis modelos está nos notebooks.

> Os números acima vêm do registro do projeto. Confira-os com a versão final do notebook antes de citar.

## Estrutura do repositório

```
projeto-equipe/
├── app/                      # site em React + Vite (front-end)
│   └── src/
│       ├── App.tsx           # telas e formulário
│       └── validacao.ts      # faixas válidas (única fonte da regra no site)
├── src/                      # código Python testável
│   ├── preprocessamento.py   # limpeza, codificação, padronização
│   ├── validacao.py          # validar_entrada
│   └── predicao.py           # carrega o modelo e devolve a predição formatada
├── modelos/                  # modelo treinado (modelo.pkl)
├── notebooks/                # EDA, pré-processamento e treinamento
├── tests/
│   ├── conftest.py
│   ├── unit/                 # pytest: funções isoladas
│   ├── integration/          # pytest: pipeline com o modelo real
│   └── system/               # behave + Selenium: o site no navegador
├── docs/                     # plano de teste, registro de execução, evidências
├── requirements.txt
└── README.md
```

> Ajuste esta árvore para o que existe de fato no repositório da equipe.

## Como rodar

### Pré-requisitos

| Programa | Para quê |
| --- | --- |
| Node.js 20.19+ ou 22.12+ | site |
| Python 3.9+ | testes |
| Google Chrome | testes de sistema |

### Site

```bash
cd app
npm install
npm run dev
```

Abra **http://localhost:8443**. A porta padrão está em `vite.config.ts`; se estiver ocupada, o servidor não inicia.

### Testes unitários e de integração (pytest)

```bash
pip install -r requirements.txt
pytest tests/unit -v --cov=src --cov-report=term-missing
pytest tests/integration -v
```

### Testes de sistema (behave + Selenium)

Com o site rodando em outro terminal:

```bash
cd tests/system
pip install -r requirements.txt
behave
```

O resultado esperado é **8 cenários passando e 1 pulado** (o CT-39, de propósito: veja D2). As capturas de tela
ficam em `tests/system/evidencias/`. Passo a passo detalhado, comandos úteis e solução de problemas estão em
[`tests/system/LEIA-ME.md`](tests/system/LEIA-ME.md).

| Quero... | Comando (PowerShell) |
| --- | --- |
| Ver o Chrome abrindo e clicando | `$env:HEADLESS="0"; behave` |
| Rodar um cenário | `behave --tags=@CT-35` |
| Rodar também o cenário pendente | `behave -D incluir_pendentes=1` |
| Usar outra porta do site | `$env:TALENTLY_URL="http://localhost:5173"; behave` |

## Faixas válidas do formulário

O formulário aceita somente **números inteiros** nestas faixas, as mesmas de `validar_entrada()` em Python e as
observadas no dataset de treinamento. Fora delas o modelo estaria extrapolando.

| Campo | Faixa |
| --- | --- |
| `Age` | 22 a 41 |
| `JoiningYear` | 2012 a 2018 |
| `ExperienceInCurrentDomain` | 0 a 7 |
| `PaymentTier` | 1, 2 ou 3 |
| `Education` | Bachelors, Masters, PHD |
| `City` | Bangalore, Pune, New Delhi |
| `Gender` | Male, Female |
| `EverBenched` | Yes, No |

Para mudar uma faixa no site, edite só `LIMITES` em `app/src/validacao.ts` e atualize o plano de teste.

## Estratégia de testes

O plano completo está em [`docs/`](docs/) (Plano de Teste, v1.2).

| Nível | Ferramenta | Casos | Situação |
| --- | --- | --- | --- |
| Unitário | pytest, pytest-cov, `unittest.mock` | CT-01 a CT-27 | Executados |
| Integração | pytest com o modelo real | CT-28 a CT-32 | Executados |
| Sistema | behave + Selenium (Chrome) | CT-33 a CT-39 (8 execuções + 1 pendente) | Escritos; execução no Chrome da equipe pendente |

- **Unitário e integração:** 44 testes passaram (os 32 casos, com parametrização), cobertura de `src/` de 100%
  na execução de 03/12/2026. Cobertura é um radar, não uma meta: o que vale são asserts fortes.
- **Integração com o modelo:** como a predição não tem valor "exato", os testes verificam propriedades:
  classe válida, probabilidades entre 0 e 1 somando 1, formato da saída e determinismo.
- **Sistema:** cenários em Gherkin (português) para página inicial, caminho feliz, campo obrigatório vazio,
  idade fora da faixa (21 e 42), idade no limite (22 e 41) e aviso de uso responsável.
- **Técnicas:** partições de equivalência e valores-limite com passo definido (idade inteira, passo 1).
- **Risco principal do domínio:** o falso negativo (alguém que sairia, mas o modelo diz que ficaria) e o falso
  positivo (rotular injustamente alguém), por isso a resposta mostra a probabilidade e não só a classe.

## Defeitos conhecidos

| ID | O que acontece | Situação |
| --- | --- | --- |
| D1 | `limpar_dados` transformava números em NaN quando uma coluna misturava números e texto | Corrigido (coberto por CT-20) |
| D2 | O site não gera classificação nem probabilidade ("Integração pendente") | **Aberto**. Depende de conectar o site ao modelo (back-end). Coberto por CT-39 |
| D3 | O site aceitava idade 18–80, ano 1900–hoje, experiência 0–60 e idade decimal; a validação nativa do navegador escondia a mensagem do Talently | Corrigido (cobertos por CT-36 e CT-37) |

Um teste que falha é um defeito encontrado, e não algo a esconder: por isso o CT-39 é **pulado por padrão, mas
não apagado**.

## Limitações

- O modelo conhece só as variáveis da base; não explica por que alguém sai.
- O dataset tem um recorte limitado de idade, ano de entrada e experiência.
- Possíveis vieses da base (por exemplo em `Gender` e `City`) podem ser reproduzidos pelo modelo.
- O site ainda não tem back-end: cadastro, login, histórico, perfil e configurações são só visuais.
- O site não tem endereço por página (tudo é estado do React); os testes chegam ao formulário clicando.
- Os testes de sistema rodam apenas no Google Chrome e não verificam o visual (layout, cores).


Disciplinas: IA e Data Science (Prof. Flávio) e Testes de Software (Profª Rafaella Matos).

## Créditos

- Dataset: [Employee Dataset](https://www.kaggle.com/datasets/tawfikelmetwally/employee-dataset), Kaggle, por Tawfik Elmetwally.
