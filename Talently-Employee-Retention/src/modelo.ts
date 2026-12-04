    export type DadosFuncionario = {
    education: string
    joiningYear: string
    city: string
    age: string
    gender: string
    paymentTier: string
    everBenched: string
    experience: string
    }

    export type PrevisaoResultado = {
    id: string
    dataHora: string
    dados: DadosFuncionario
    saiu: boolean
    classificacao: 'Permaneceu' | 'Saiu'
    probabilidade: string
    }

    function sigmoid(x: number): number {
    return 1 / (1 + Math.exp(-x))
    }

    /**
     * Modelo preditivo no front-end baseado nos padrões do dataset Employee
     * (0 = Permaneceu, 1 = Saiu) a partir das 8 variáveis do formulário.
     */
    export function preverRetencaoIA(dados: DadosFuncionario): PrevisaoResultado {
    const joiningYear = Number(dados.joiningYear)
    const age = Number(dados.age)
    const paymentTier = Number(dados.paymentTier)
    const experience = Number(dados.experience)

    let score = -0.55

    if (joiningYear >= 2018) score += 1.65
    else if (joiningYear === 2017) score += 0.25
    else if (joiningYear <= 2014) score -= 0.35

    if (paymentTier === 1) score += 0.85
    else if (paymentTier === 2) score += 0.55
    else score -= 0.45

    if (dados.city === 'Pune') score += 0.75
    else if (dados.city === 'New Delhi') score -= 0.15
    else score -= 0.25

    if (dados.gender === 'Female') score += 0.55
    else score -= 0.25

    if (dados.education === 'Masters') score += 0.42
    else if (dados.education === 'PHD') score -= 0.15
    else score -= 0.10

    if (dados.everBenched === 'Yes') score += 0.48
    else score -= 0.12

    score -= (age - 29) * 0.035
    score -= (experience - 3) * 0.06

    const probSaida = Math.min(0.985, Math.max(0.015, sigmoid(score)))
    const saiu = probSaida >= 0.5
    const classificacao: 'Permaneceu' | 'Saiu' = saiu ? 'Saiu' : 'Permaneceu'
    const confianca = saiu ? probSaida : 1 - probSaida
    const probabilidade = `${(confianca * 100).toFixed(1).replace('.', ',')}%`

    const dataHora = new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
    }).format(new Date())

    return {
        id: `PRED-${Math.floor(1000 + Math.random() * 9000)}`,
        dataHora,
        dados: { ...dados },
        saiu,
        classificacao,
        probabilidade,
    }
    }
    