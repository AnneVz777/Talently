# language: pt
Funcionalidade: Previsão de retenção no Talently
  Para apoiar a análise de retenção de funcionários
  Como pessoa da gestão de pessoas
  Quero preencher o formulário de nova previsão e consultar o resultado

  Contexto:
    Dado que o Talently está em execução

  @CT-33
  Cenário: CT-33 Página inicial com título e objetivo
    Quando abro a página inicial
    Então vejo o título "Talently"
    E vejo a descrição do objetivo da plataforma

  @CT-34
  Cenário: CT-34 Caminho feliz com entrada válida
    Dado que estou na página "Nova previsão"
    Quando preencho o formulário com o funcionário de exemplo
    E solicito a previsão
    Então vejo a tela de resultado da análise
    E vejo os dados do funcionário de exemplo entre os dados enviados
    E não vejo mensagem de erro

  @CT-35
  Cenário: CT-35 Campo obrigatório em branco
    Dado que estou na página "Nova previsão"
    Quando preencho o formulário e deixo a idade em branco
    E solicito a previsão
    Então vejo a mensagem de campos obrigatórios
    E não vejo nenhuma previsão
    E o formulário continua disponível

  @CT-36
  Esquema do Cenário: CT-36 Idade fora da faixa
    Dado que estou na página "Nova previsão"
    Quando preencho o formulário com a idade <idade>
    E solicito a previsão
    Então vejo a mensagem sobre a faixa de 22 a 41 anos
    E não vejo nenhuma previsão

    Exemplos:
      | idade |
      | 21    |
      | 42    |

  @CT-37
  Esquema do Cenário: CT-37 Idade no limite da faixa
    Dado que estou na página "Nova previsão"
    Quando preencho o formulário com a idade <idade>
    E solicito a previsão
    Então vejo a tela de resultado da análise
    E vejo a idade <idade> entre os dados enviados

    Exemplos:
      | idade |
      | 22    |
      | 41    |

  @CT-38
  Cenário: CT-38 Aviso de uso responsável
    Dado que fiz uma previsão válida
    Então vejo o aviso de que o resultado apoia a decisão humana

  # Este cenário só passa quando o modelo estiver conectado ao site (defeito D2).
  # Por isso ele é PULADO por padrão. Para rodá-lo: behave -D incluir_pendentes=1
  @CT-39 @pendente
  Cenário: CT-39 Resultado com classificação e probabilidade
    Dado que fiz uma previsão válida
    Então vejo a classificação "Permaneceu" ou "Saiu"
    E vejo a probabilidade no formato "NN,N%"
