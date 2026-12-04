// Regras de validação do formulário "Nova previsão".
//
// As faixas abaixo são as mesmas do Plano de Teste (Seção 8.1, A1 a A3) e da função
// validar_entrada() em Python (src/validacao.py): são os valores observados no
// Employee Dataset com que o modelo foi treinado.
// Para mudar uma faixa, altere SÓ este objeto (e o plano de teste).
export const LIMITES = {
  age: { min: 22, max: 41 },
  joiningYear: { min: 2012, max: 2018 },
  experience: { min: 0, max: 7 },
} as const

export const MSG_OBRIGATORIO = 'Este campo é obrigatório.'
export const MSG_INTEIRO = 'Informe um número inteiro, sem casas decimais.'

const MSG_FAIXA = {
  age: `Informe uma idade entre ${LIMITES.age.min} e ${LIMITES.age.max} anos.`,
  joiningYear: `Informe um ano de entrada entre ${LIMITES.joiningYear.min} e ${LIMITES.joiningYear.max}.`,
  experience: `Informe uma experiência entre ${LIMITES.experience.min} e ${LIMITES.experience.max} anos.`,
} as const

// Recebe os valores do formulário (todos como texto) e devolve um objeto
// { campo: mensagem } com os erros. Objeto vazio = tudo válido.
export function validarPrevisao(data: Record<string, string>): Record<string, string> {
  const erros: Record<string, string> = {}

  for (const [campo, valor] of Object.entries(data)) {
    if (!valor) erros[campo] = MSG_OBRIGATORIO
  }

  for (const campo of ['age', 'joiningYear', 'experience'] as const) {
    const valor = data[campo]
    if (!valor) continue // já marcado como obrigatório
    const numero = Number(valor)
    if (!Number.isInteger(numero)) erros[campo] = MSG_INTEIRO
    else if (numero < LIMITES[campo].min || numero > LIMITES[campo].max) erros[campo] = MSG_FAIXA[campo]
  }

  return erros
}
