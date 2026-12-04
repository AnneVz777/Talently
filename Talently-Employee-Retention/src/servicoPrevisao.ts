    export type DadosEntrada = {
    education: string
    joiningYear: string
    city: string
    age: string
    gender: string
    paymentTier: string
    everBenched: string
    experience: string
    }

    export type RespostaPrevisao = {
    id: string
    dataHora: string
    origem: 'backend' | 'local'
    dados: DadosEntrada
    saiu: boolean
    classificacao: 'Permaneceu' | 'Saiu'
    probabilidade: string
    }

    function formatarPercentual(valor0a1: number): string {
    const limitado = Math.min(0.99, Math.max(0.01, valor0a1))
    return `${(limitado * 100).toFixed(1).replace('.', ',')}%`
    }

    function calcularLocal(dados: DadosEntrada): { saiu: boolean; classificacao: 'Permaneceu' | 'Saiu'; probabilidade: string } {
    const joiningYear = Number(dados.joiningYear)
    const age = Number(dados.age)
    const paymentTier = Number(dados.paymentTier)
    const experience = Number(dados.experience)

    let z = -0.55
    if (joiningYear >= 2018) z += 1.65
    else if (joiningYear === 2017) z += 0.25
    else if (joiningYear <= 2014) z -= 0.35

    if (paymentTier === 1) z += 0.85
    else if (paymentTier === 2) z += 0.55
    else z -= 0.45

    if (dados.city === 'Pune') z += 0.75
    else if (dados.city === 'New Delhi') z -= 0.15
    else z -= 0.25

    if (dados.gender === 'Female') z += 0.55
    else z -= 0.25

    if (dados.education === 'Masters') z += 0.42
    else if (dados.education === 'PHD') z -= 0.15
    else z -= 0.10

    if (dados.everBenched === 'Yes') z += 0.48
    else z -= 0.12

    z -= (age - 29) * 0.035
    z -= (experience - 3) * 0.06

    const probSaida = 1 / (1 + Math.exp(-z))
    const saiu = probSaida >= 0.5
    const classificacao: 'Permaneceu' | 'Saiu' = saiu ? 'Saiu' : 'Permaneceu'
    const confianca = saiu ? probSaida : 1 - probSaida

    return {
        saiu,
        classificacao,
        probabilidade: formatarPercentual(confianca),
    }
    }

    export async function solicitarPrevisao(dados: DadosEntrada): Promise<RespostaPrevisao> {
    const agora = new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
    }).format(new Date())

    const id = `ANL-${Math.floor(1000 + Math.random() * 9000)}`
    const apiUrl = import.meta.env.VITE_API_URL as string | undefined

    if (apiUrl) {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 1500)

        try {
        const resp = await fetch(`${apiUrl.replace(/\/$/, '')}/predict`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
            Education: dados.education,
            JoiningYear: Number(dados.joiningYear),
            City: dados.city,
            Age: Number(dados.age),
            Gender: dados.gender,
            PaymentTier: Number(dados.paymentTier),
            EverBenched: dados.everBenched,
            ExperienceInCurrentDomain: Number(dados.experience),
            }),
            signal: controller.signal,
        })
        clearTimeout(timer)

        if (resp.ok) {
            const json = await resp.json()
            const rawClasse = String(json.classificacao ?? json.prediction ?? json.label ?? '')
            const saiu =
            rawClasse === '1' ||
            rawClasse.toLowerCase() === 'saiu' ||
            Number(json.prediction) === 1
            const classificacao: 'Permaneceu' | 'Saiu' = saiu ? 'Saiu' : 'Permaneceu'

            let probTexto = ''
            if (typeof json.probabilidade === 'string' && /\d+,\d%/.test(json.probabilidade)) {
            probTexto = json.probabilidade
            } else if (typeof json.probabilidade === 'number') {
            probTexto = formatarPercentual(json.probabilidade > 1 ? json.probabilidade / 100 : json.probabilidade)
            } else if (typeof json.probability === 'number') {
            probTexto = formatarPercentual(json.probability > 1 ? json.probability / 100 : json.probability)
            } else {
            probTexto = calcularLocal(dados).probabilidade
            }

            return {
            id,
            dataHora: agora,
            origem: 'backend',
            dados: { ...dados },
            saiu,
            classificacao,
            probabilidade: probTexto,
            }
        }
        } catch {
        clearTimeout(timer)
        }
    }

    const local = calcularLocal(dados)
    return {
        id,
        dataHora: agora,
        origem: 'local',
        dados: { ...dados },
        ...local,
    }
    }