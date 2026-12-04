import { FormEvent, ReactNode, useEffect, useState } from 'react'
import { LIMITES, validarPrevisao } from './validacao'
import { preverRetencaoIA, PrevisaoResultado } from './modelo'
type Page =
  | 'home'
  | 'login'
  | 'signup'
  | 'forgot'
  | 'dashboard'
  | 'new'
  | 'result'
  | 'history'
  | 'database'
  | 'about'
  | 'profile'
  | 'settings'
  | 'privacy'

type IconName =
  | 'grid'
  | 'plus'
  | 'history'
  | 'database'
  | 'info'
  | 'user'
  | 'settings'
  | 'logout'
  | 'arrow'
  | 'shield'
  | 'chart'
  | 'search'
  | 'calendar'
  | 'chevron'
  | 'menu'
  | 'close'
  | 'eye'
  | 'eyeOff'
  | 'check'
  | 'alert'
  | 'lock'
  | 'mail'
  | 'spark'
  | 'users'
  | 'clock'
  | 'edit'

const paths: Record<IconName, ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></>,
  database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7h.01" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H3v-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6V3h4v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" /></>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" /></>,
  arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
  shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  chevron: <><path d="m9 18 6-6-6-6" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  eyeOff: <><path d="m3 3 18 18M10.6 6.2A9.8 9.8 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-2.1 2.7M6.3 6.3C3.5 8.1 2 12 2 12s3.5 6 10 6a9.7 9.7 0 0 0 4-.8M9.8 9.8a3 3 0 0 0 4.4 4.4" /></>,
  check: <><path d="m5 12 4 4L19 6" /></>,
  alert: <><path d="M12 3 2.5 20h19L12 3Z" /><path d="M12 9v4M12 17h.01" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  spark: <><path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></>,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3 19a6 6 0 0 1 12 0M16 5.5a3 3 0 0 1 0 5.5M17 14a5 5 0 0 1 4 5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  edit: <><path d="m14 5 5 5M4 20l3.5-.7L20 6.8 17.2 4 4.7 16.5 4 20Z" /></>,
}

function Icon({ name, size = 18, className = '' }: { name: IconName; size?: number; className?: string }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Logo({ compact = false }: { compact?: boolean }) {
  return <div className="logo"><span className="logo-mark"><span /></span>{!compact && <span>talently</span>}</div>
}

const publicPages: Page[] = ['home', 'login', 'signup', 'forgot']

const pageTitles: Partial<Record<Page, [string, string]>> = {
  dashboard: ['Visão geral', 'Bem-vindo ao Talently. Gerencie suas análises de retenção em um só lugar.'],
  new: ['Nova previsão', 'Preencha as informações abaixo para realizar uma análise de retenção.'],
  result: ['Resultado da análise', 'Consulte o retorno e os dados utilizados na solicitação.'],
  history: ['Histórico de previsões', 'Consulte e acompanhe as análises realizadas na plataforma.'],
  database: ['Banco de dados', 'Conheça as informações profissionais consideradas pelo Talently.'],
  about: ['Sobre o Talently', 'Tecnologia para apoiar uma gestão de pessoas mais consciente.'],
  profile: ['Meu perfil', 'Gerencie as informações disponíveis na sua conta.'],
  settings: ['Configurações', 'Ajuste as preferências da sua experiência no Talently.'],
  privacy: ['Privacidade e uso responsável', 'Entenda como utilizar as análises com segurança e responsabilidade.'],
}

function Button({ children, variant = 'primary', icon, type = 'button', onClick, disabled, className = '', testId }: {
  children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; icon?: IconName; type?: 'button' | 'submit'; onClick?: () => void; disabled?: boolean; className?: string; testId?: string
}) {
  return <button type={type} disabled={disabled} onClick={onClick} data-testid={testId} className={`btn btn-${variant} ${className}`}>{icon && <Icon name={icon} />}{children}</button>
}

function Field({ label, hint, error, children, required, name }: { label: string; hint?: string; error?: string; children: ReactNode; required?: boolean; name?: string }) {
  return <label className="field"><span className="field-label">{label}{required && <b>*</b>}</span>{children}{error ? <span className="field-error" role="alert" data-testid={name ? `erro-${name}` : undefined}>{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}</label>
}

function Alert({ type = 'info', children, testId }: { type?: 'info' | 'success' | 'error' | 'warning'; children: ReactNode; testId?: string }) {
  return <div className={`alert alert-${type}`} data-testid={testId}><Icon name={type === 'success' ? 'check' : type === 'error' || type === 'warning' ? 'alert' : 'info'} /><div>{children}</div></div>
}

function PublicNav({ go }: { go: (page: Page) => void }) {
  const scroll = (id: string) => { go('home'); setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 20) }
  return <header className="public-nav">
    <button className="logo-button" onClick={() => go('home')}><Logo /></button>
    <nav>
      <button onClick={() => scroll('inicio')}>Início</button>
      <button onClick={() => scroll('como-funciona')}>Como funciona</button>
      <button onClick={() => go('database')}>Banco de dados</button>
      <button onClick={() => go('about')}>Sobre</button>
    </nav>
    <div className="nav-actions"><Button variant="ghost" testId="entrar" onClick={() => go('login')}>Entrar</Button><Button testId="criar-conta" onClick={() => go('signup')}>Criar conta</Button></div>
  </header>
}

function Landing({ go }: { go: (page: Page) => void }) {
  const features: [IconName, string, string][] = [
    ['spark', 'Previsão de retenção', 'Solicite análises a partir das características profissionais disponíveis.'],
    ['history', 'Histórico de análises', 'Acompanhe solicitações anteriores em um só lugar.'],
    ['chart', 'Resultados claros', 'Consulte classificações com contexto e avisos de uso responsável.'],
    ['database', 'Base transparente', 'Entenda quais informações são consideradas na análise.'],
    ['grid', 'Gestão centralizada', 'Organize seu fluxo de análises em uma interface simples.'],
    ['shield', 'Privacidade e segurança', 'Colete somente os dados necessários para cada solicitação.'],
  ]
  return <div className="public-shell" data-testid="pagina-inicial">
    <PublicNav go={go} />
    <main>
      <section className="hero" id="inicio">
        <div className="hero-copy">
          <span className="eyebrow"><i /> People Analytics, com responsabilidade</span>
          <h1 data-testid="titulo-principal">Entenda padrões.<br />Valorize talentos.<br /><em>Antecipe possibilidades.</em></h1>
          <p data-testid="descricao-objetivo">Utilize dados profissionais para identificar padrões associados à retenção de funcionários e apoiar decisões mais conscientes na gestão de pessoas.</p>
          <div className="hero-actions"><Button onClick={() => go('signup')} icon="arrow">Começar agora</Button><Button variant="secondary" onClick={() => document.getElementById('sobre')?.scrollIntoView({ behavior: 'smooth' })}>Conhecer a plataforma</Button></div>
          <div className="trust-row"><span><Icon name="shield" /> Uso responsável</span><span><Icon name="lock" /> Dados essenciais</span><span><Icon name="chart" /> Análises claras</span></div>
        </div>
        <DataVisual />
      </section>

      <section className="section split-section" id="sobre">
        <div><span className="section-kicker">Inteligência para pessoas</span><h2>O que é o Talently?</h2></div>
        <div><p className="large-copy">O Talently utiliza informações profissionais para identificar padrões associados à permanência ou ao desligamento de funcionários.</p><p>A plataforma transforma dados em informações que podem apoiar estratégias de retenção e planejamento organizacional.</p></div>
      </section>

      <section className="section" id="como-funciona">
        <div className="section-heading"><span className="section-kicker">Fluxo simples</span><h2>Da informação ao insight<br />em três etapas.</h2></div>
        <div className="steps">
          {[
            ['01', 'Informe os dados', 'Preencha as informações profissionais necessárias para a análise.'],
            ['02', 'Análise inteligente', 'O sistema processa as informações por meio do serviço preditivo conectado.'],
            ['03', 'Consulte os resultados', 'Visualize a classificação e utilize-a como apoio à tomada de decisão.'],
          ].map(([n, t, d], i) => <div className="step" key={n}><span>{n}</span><div className="step-icon"><Icon name={i === 0 ? 'edit' : i === 1 ? 'spark' : 'chart'} size={22} /></div><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </section>

      <section className="section features-section">
        <div className="section-heading centered"><span className="section-kicker">Tudo em um só lugar</span><h2>Recursos para decisões<br />mais bem informadas.</h2><p>Uma experiência completa, criada para tornar análises de retenção mais acessíveis e transparentes.</p></div>
        <div className="feature-grid">{features.map(([icon, title, desc]) => <article className="feature-card" key={title}><div className="feature-icon"><Icon name={icon} /></div><h3>{title}</h3><p>{desc}</p><span className="learn-link">Saiba mais <Icon name="arrow" size={15} /></span></article>)}</div>
      </section>

      <section className="section responsibility">
        <div className="responsibility-icon"><Icon name="shield" size={30} /></div>
        <div><span className="section-kicker">Uso responsável</span><h2>Dados apoiam. Pessoas decidem.</h2><p>O Talently oferece estimativas baseadas em padrões identificados nos dados. Seus resultados não devem ser utilizados isoladamente para decisões de contratação, demissão, promoção ou avaliação de funcionários.</p></div>
        <Button variant="secondary" onClick={() => go('privacy')}>Ler diretrizes</Button>
      </section>
    </main>
    <footer><div className="footer-top"><div><Logo /><p>People Analytics para decisões<br />mais conscientes.</p></div><div><b>Plataforma</b><button onClick={() => go('database')}>Banco de dados</button><button onClick={() => go('about')}>Sobre o Talently</button></div><div><b>Legal</b><button onClick={() => go('privacy')}>Privacidade</button><button onClick={() => go('privacy')}>Termos de uso</button></div><div><b>Acesso</b><button onClick={() => go('login')}>Entrar</button><button onClick={() => go('signup')}>Criar conta</button></div></div><div className="footer-bottom">© {new Date().getFullYear()} Talently. Todos os direitos reservados.<span>Feito para valorizar talentos.</span></div></footer>
  </div>
}

function DataVisual() {
  return <div className="visual-wrap" aria-label="Visualização de painel analítico">
    <div className="visual-glow" />
    <div className="dashboard-preview">
      <div className="preview-top"><Logo compact /><div className="preview-title"><i /><i /><i /></div><span /></div>
      <div className="preview-body">
        <div className="preview-side"><b /><i /><i /><i /><i /></div>
        <div className="preview-content">
          <div className="preview-heading"><div><b /><i /></div><span>+ Nova análise</span></div>
          <div className="preview-stats"><div><small>Análises</small><strong>—</strong><i /></div><div><small>Permanência</small><strong>—</strong><i /></div><div><small>Desligamento</small><strong>—</strong><i /></div></div>
          <div className="preview-chart"><div><small>Visão de retenção</small><b>Atividade analítica</b></div><svg viewBox="0 0 400 130" preserveAspectRatio="none"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9b6dda" stopOpacity=".32" /><stop offset="1" stopColor="#9b6dda" stopOpacity="0" /></linearGradient></defs><path d="M0 108 C45 100 58 75 93 82 S144 96 177 60 S230 67 262 38 S327 68 400 17 V130 H0Z" fill="url(#area)" /><path d="M0 108 C45 100 58 75 93 82 S144 96 177 60 S230 67 262 38 S327 68 400 17" fill="none" stroke="#a977e0" strokeWidth="3" /></svg></div>
        </div>
      </div>
    </div>
    <div className="floating-card float-one"><span className="float-icon green"><Icon name="users" /></span><div><small>Gestão de talentos</small><b>Visão centralizada</b></div><span className="status-dot" /></div>
    <div className="floating-card float-two"><span className="float-icon purple"><Icon name="spark" /></span><div><small>Análise inteligente</small><b>Pronta para integrar</b></div></div>
  </div>
}

function AuthLayout({ children, title, subtitle, go }: { children: ReactNode; title: string; subtitle: string; go: (p: Page) => void }) {
  return <div className="auth-page"><button className="auth-logo" onClick={() => go('home')}><Logo /></button><div className="auth-aside"><div><span className="eyebrow"><i /> Decisões mais conscientes</span><h2>Transforme dados em<br /><em>melhores conversas.</em></h2><p>Uma plataforma de People Analytics feita para apoiar — nunca substituir — a avaliação humana.</p></div><div className="auth-quote"><Icon name="shield" /><p>“O Talently apoia decisões. A responsabilidade continua sendo humana.”</p></div></div><div className="auth-main"><div className="auth-card"><div className="auth-heading"><h1>{title}</h1><p>{subtitle}</p></div>{children}</div><p className="auth-legal">Ao continuar, você concorda com nossos <button onClick={() => go('privacy')}>Termos</button> e nossa <button onClick={() => go('privacy')}>Política de Privacidade</button>.</p></div></div>
}

function Login({ go }: { go: (p: Page) => void }) {
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const form = new FormData(e.currentTarget); if (!String(form.get('email')).includes('@') || !form.get('password')) setError('Informe um e-mail válido e sua senha.'); else go('dashboard') }
  return <AuthLayout title="Bem-vindo de volta" subtitle="Entre para acessar suas análises e continuar de onde parou." go={go}>
    {error && <Alert type="error" testId="erro-login">{error}</Alert>}
    <form className="auth-form" onSubmit={submit} noValidate data-testid="form-login">
      <Field label="E-mail" required><div className="input-icon"><Icon name="mail" /><input name="email" type="email" data-testid="campo-email" placeholder="voce@empresa.com" /></div></Field>
      <Field label="Senha" required><div className="input-icon"><Icon name="lock" /><input name="password" type={show ? 'text' : 'password'} data-testid="campo-senha" placeholder="Sua senha" /><button type="button" onClick={() => setShow(!show)} aria-label="Mostrar ou ocultar senha"><Icon name={show ? 'eyeOff' : 'eye'} /></button></div></Field>
      <div className="form-row"><label className="check-label"><input type="checkbox" /><span />Lembrar de mim</label><button type="button" className="text-link" onClick={() => go('forgot')}>Esqueci minha senha</button></div>
      <Button type="submit" testId="botao-entrar" className="full">Entrar <Icon name="arrow" /></Button>
    </form>
    <div className="auth-switch">Ainda não tem uma conta? <button onClick={() => go('signup')}>Criar conta</button></div>
    <Alert>Ambiente visual preparado para integração. O acesso atual não valida credenciais em um servidor.</Alert>
  </AuthLayout>
}

function Signup({ go }: { go: (p: Page) => void }) {
  const [error, setError] = useState('')
  const [show, setShow] = useState(false)
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const data = new FormData(e.currentTarget)
    const email = String(data.get('email')), pass = String(data.get('password')), confirm = String(data.get('confirm'))
    if (!data.get('name') || !email.includes('@')) return setError('Preencha seu nome e um e-mail válido.')
    if (pass.length < 8) return setError('A senha deve ter pelo menos 8 caracteres.')
    if (pass !== confirm) return setError('As senhas informadas não correspondem.')
    if (!data.get('terms')) return setError('Aceite os termos e a política de privacidade para continuar.')
    go('dashboard')
  }
  return <AuthLayout title="Crie sua conta" subtitle="Comece a organizar suas análises de retenção em um só lugar." go={go}>
    {error && <Alert type="error">{error}</Alert>}
    <form className="auth-form compact-form" onSubmit={submit}>
      <Field label="Nome" required><input name="name" placeholder="Como devemos chamar você?" /></Field>
      <Field label="E-mail" required><input name="email" type="email" placeholder="voce@empresa.com" /></Field>
      <div className="two-col"><Field label="Senha" hint="Mínimo de 8 caracteres" required><div className="input-action"><input name="password" type={show ? 'text' : 'password'} placeholder="Crie uma senha" /><button type="button" onClick={() => setShow(!show)}><Icon name={show ? 'eyeOff' : 'eye'} /></button></div></Field><Field label="Confirmar senha" required><input name="confirm" type={show ? 'text' : 'password'} placeholder="Repita a senha" /></Field></div>
      <label className="check-label terms"><input name="terms" type="checkbox" /><span />Li e aceito os <button type="button" onClick={() => go('privacy')}>Termos de Uso</button> e a <button type="button" onClick={() => go('privacy')}>Política de Privacidade</button>.</label>
      <Button type="submit" className="full">Criar conta <Icon name="arrow" /></Button>
    </form>
    <div className="auth-switch">Já possui uma conta? <button onClick={() => go('login')}>Entrar</button></div>
  </AuthLayout>
}

function Forgot({ go }: { go: (p: Page) => void }) {
  const [state, setState] = useState<'idle' | 'error' | 'success'>('idle')
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const email = String(new FormData(e.currentTarget).get('email')); setState(email.includes('@') ? 'success' : 'error') }
  return <AuthLayout title="Recupere seu acesso" subtitle="Informe seu e-mail para solicitar as instruções de recuperação." go={go}>
    {state === 'success' ? <div className="success-state"><span><Icon name="mail" size={28} /></span><h3>Solicitação registrada</h3><p>O fluxo está pronto, mas o envio de e-mail depende da futura integração com o serviço de autenticação.</p><Button variant="secondary" onClick={() => go('login')}>Voltar para o login</Button></div> : <form className="auth-form" onSubmit={submit}>{state === 'error' && <Alert type="error">Digite um endereço de e-mail válido.</Alert>}<Field label="E-mail da conta" required><div className="input-icon"><Icon name="mail" /><input name="email" type="email" placeholder="voce@empresa.com" /></div></Field><Button type="submit" className="full">Solicitar recuperação</Button><button type="button" className="back-link" onClick={() => go('login')}>← Voltar para o login</button></form>}
  </AuthLayout>
}

const navItems: [Page, IconName, string][] = [
  ['dashboard', 'grid', 'Visão geral'], ['new', 'plus', 'Nova previsão'], ['history', 'history', 'Histórico'], ['database', 'database', 'Banco de dados'], ['about', 'info', 'Sobre o Talently'], ['profile', 'user', 'Meu perfil'], ['settings', 'settings', 'Configurações'],
]

function AppShell({ page, go, children }: { page: Page; go: (p: Page) => void; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const title = pageTitles[page] || ['', '']
  return <div className="app-shell">
    <aside className={open ? 'sidebar open' : 'sidebar'}>
      <div className="sidebar-head"><Logo /><button className="mobile-close" onClick={() => setOpen(false)}><Icon name="close" /></button></div>
      <span className="nav-label">PLATAFORMA</span>
      <nav className="side-nav">{navItems.map(([target, icon, label], i) => <button key={target} data-testid={`menu-${target}`} className={page === target ? `active ${i === 5 ? 'profile-gap' : ''}` : i === 5 ? 'profile-gap' : ''} onClick={() => { go(target); setOpen(false) }}><Icon name={icon} />{label}</button>)}</nav>
      <div className="sidebar-user"><div className="avatar">MC</div><div><b>Marina Costa</b><span>Conta de avaliação</span></div><button title="Sair" onClick={() => go('home')}><Icon name="logout" /></button></div>
    </aside>
    {open && <button className="sidebar-overlay" onClick={() => setOpen(false)} aria-label="Fechar menu" />}
    <div className="app-main">
      <header className="app-header"><button className="mobile-menu" onClick={() => setOpen(true)}><Icon name="menu" /></button><div><h1>{title[0]}</h1><p>{title[1]}</p></div>{page === 'dashboard' && <Button icon="plus" onClick={() => go('new')}>Nova previsão</Button>}</header>
      <main className="content">{children}</main>
    </div>
  </div>
}

function EmptyState({ go, compact = false }: { go: (p: Page) => void; compact?: boolean }) {
  return <div className={`empty-state ${compact ? 'compact' : ''}`}><span><Icon name="chart" size={24} /></span><h3>Você ainda não realizou nenhuma previsão.</h3><p>Quando uma análise for concluída por um serviço conectado, ela aparecerá aqui.</p><Button onClick={() => go('new')}>Realizar primeira previsão</Button></div>
}

function Dashboard({ go }: { go: (p: Page) => void }) {
  const stats: [IconName, string, string, string][] = [['chart', 'Total de previsões', '0', 'Nenhuma análise registrada'], ['check', 'Permanência', '0', 'Classificações recebidas'], ['alert', 'Possível desligamento', '0', 'Classificações recebidas'], ['clock', 'Última análise', '—', 'Sem atividade recente']]
  return <div className="page-stack" data-testid="pagina-dashboard">
    <div className="stat-grid">{stats.map(([icon, label, value, sub], i) => <article className="stat-card" key={label}><div className={`stat-icon tone-${i}`}><Icon name={icon} /></div><span>{label}</span><strong>{value}</strong><small>{sub}</small></article>)}</div>
    <section className="panel"><div className="panel-head"><div><h2>Atividade recente</h2><p>Suas últimas solicitações de análise.</p></div><button className="text-link" onClick={() => go('history')}>Ver histórico <Icon name="arrow" size={14} /></button></div><EmptyState go={go} compact /></section>
    <section><div className="section-title"><h2>Acesso rápido</h2><p>Continue de onde parou.</p></div><div className="quick-grid">
      {[['new', 'plus', 'Nova previsão', 'Informe características profissionais para solicitar uma nova análise.'], ['history', 'history', 'Consultar histórico', 'Acompanhe o status e os resultados das análises realizadas.'], ['database', 'database', 'Conhecer o banco de dados', 'Entenda os campos e informações considerados pelo sistema.']].map(([target, icon, title, desc]) => <button className="quick-card" key={target} onClick={() => go(target as Page)}><span><Icon name={icon as IconName} /></span><div><h3>{title}</h3><p>{desc}</p></div><Icon name="chevron" /></button>)}
    </div></section>
    <Alert><b>Estrutura pronta para integração.</b> Indicadores e atividades serão preenchidos somente quando o backend registrar análises reais.</Alert>
  </div>
}

type PredictionData = { education: string; joiningYear: string; city: string; age: string; gender: string; paymentTier: string; everBenched: string; experience: string }
const emptyPrediction: PredictionData = { education: '', joiningYear: '', city: '', age: '', gender: '', paymentTier: '', everBenched: '', experience: '' }

function NewPrediction({
  go,
  onResult,
}: {
  go: (p: Page) => void
  onResult: (res: PrevisaoResultado) => void
}) {
  const [data, setData] = useState<PredictionData>(emptyPrediction)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const update = (key: keyof PredictionData, value: string) => {
    setData({ ...data, [key]: value })
    setErrors({ ...errors, [key]: '' })
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = validarPrevisao(data)
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }
    setLoading(true)
    setTimeout(() => {
      onResult(preverRetencaoIA(data))
      setLoading(false)
      go('result')
    }, 300)
  }
    const select = (key: keyof PredictionData, options: string[], placeholder: string) => <select name={key} data-testid={`campo-${key}`} value={data[key]} onChange={e => update(key, e.target.value)}><option value="">{placeholder}</option>{options.map(v => <option key={v}>{v}</option>)}</select>
  return <div className="page-stack form-page" data-testid="pagina-nova-previsao">
    <Alert><b>Como funciona:</b> as informações serão preparadas para envio ao serviço preditivo. Nenhum resultado será simulado enquanto esse serviço não estiver conectado.</Alert>
    <form onSubmit={submit} noValidate data-testid="form-previsao">
      <FormSection number="01" title="Informações profissionais" subtitle="Dados sobre formação, localização e vínculo com a empresa.">
        <Field name="education" label="Education" hint="Nível de escolaridade presente na base." error={errors.education} required>{select('education', ['Bachelors', 'Masters', 'PHD'], 'Selecione a escolaridade')}</Field>
        <Field name="joiningYear" label="JoiningYear" hint="Ano em que entrou na empresa." error={errors.joiningYear} required><input name="joiningYear" data-testid="campo-joiningYear" type="number" step="1" min={LIMITES.joiningYear.min} max={LIMITES.joiningYear.max} value={data.joiningYear} onChange={e => update('joiningYear', e.target.value)} placeholder="Ex.: 2017" /></Field>
        <Field name="city" label="City" hint="Cidade associada ao funcionário." error={errors.city} required>{select('city', ['Bangalore', 'Pune', 'New Delhi'], 'Selecione a cidade')}</Field>
      </FormSection>
      <FormSection number="02" title="Características pessoais" subtitle="Somente os dados categóricos utilizados pela base de referência.">
        <Field name="age" label="Age" hint="Idade em anos completos." error={errors.age} required><input name="age" data-testid="campo-age" type="number" step="1" min={LIMITES.age.min} max={LIMITES.age.max} value={data.age} onChange={e => update('age', e.target.value)} placeholder="Ex.: 29" /></Field>
        <Field name="gender" label="Gender" hint="Categoria de gênero presente na base." error={errors.gender} required>{select('gender', ['Male', 'Female'], 'Selecione a categoria')}</Field>
      </FormSection>
      <FormSection number="03" title="Experiência profissional" subtitle="Informações de pagamento, alocação e domínio atual.">
        <Field name="paymentTier" label="PaymentTier" hint="Categoria de pagamento codificada de 1 a 3." error={errors.paymentTier} required>{select('paymentTier', ['1', '2', '3'], 'Selecione a categoria')}</Field>
        <Field name="everBenched" label="EverBenched" hint="Indica se já ficou sem alocação em projetos." error={errors.everBenched} required>{select('everBenched', ['Yes', 'No'], 'Selecione uma opção')}</Field>
        <Field name="experience" label="ExperienceInCurrentDomain" hint="Anos de experiência no domínio atual." error={errors.experience} required><input name="experience" data-testid="campo-experience" type="number" step="1" min={LIMITES.experience.min} max={LIMITES.experience.max} value={data.experience} onChange={e => update('experience', e.target.value)} placeholder="Ex.: 4" /></Field>
      </FormSection>
      <div className="form-actions"><Button variant="secondary" testId="limpar-campos" onClick={() => { setData(emptyPrediction); setErrors({}) }}>Limpar campos</Button><Button type="submit" testId="gerar-previsao" disabled={loading}>{loading ? <><span className="spinner" /> Preparando análise...</> : <><Icon name="spark" /> Gerar previsão</>}</Button></div>
    </form>
  </div>
}


function FormSection({ number, title, subtitle, children }: { number: string; title: string; subtitle: string; children: ReactNode }) {
  return <section className="form-section"><div className="form-section-head"><span>{number}</span><div><h2>{title}</h2><p>{subtitle}</p></div></div><div className="form-grid">{children}</div></section>
}

const predictionLabels: Record<keyof PredictionData, string> = { education: 'Education', joiningYear: 'JoiningYear', city: 'City', age: 'Age', gender: 'Gender', paymentTier: 'PaymentTier', everBenched: 'EverBenched', experience: 'ExperienceInCurrentDomain' }


function History({ go }: { go: (p: Page) => void }) {
  return <div className="page-stack">
    <section className="filter-bar"><div className="input-icon search-input"><Icon name="search" /><input placeholder="Buscar por identificação" /></div><select><option>Todas as classificações</option><option>Permanece na empresa</option><option>Possível desligamento</option></select><button className="date-filter"><Icon name="calendar" /> Todo o período</button><select><option>Mais recentes</option><option>Mais antigas</option></select></section>
    <section className="panel table-panel"><div className="desktop-table"><table><thead><tr><th>ID da análise</th><th>Data</th><th>Classificação</th><th>Status</th><th>Ações</th></tr></thead><tbody><tr><td colSpan={5}><EmptyState go={go} /></td></tr></tbody></table></div></section>
  </div>
}

const variables = [
  ['Education', 'Nível de escolaridade'],
  ['JoiningYear', 'Ano em que o funcionário entrou na empresa'],
  ['City', 'Cidade associada ao funcionário'],
  ['PaymentTier', 'Categoria de pagamento'],
  ['Age', 'Idade'],
  ['Gender', 'Categoria de gênero'],
  ['EverBenched', 'Indica se o funcionário já ficou sem alocação em projetos'],
  ['ExperienceInCurrentDomain', 'Experiência no domínio atual'],
  ['LeaveOrNot', 'Indica se o funcionário permaneceu ou saiu da empresa'],
]

function DatabasePage() {
  return <div className="page-stack">
    <section className="intro-card"><div className="feature-icon"><Icon name="database" size={22} /></div><div><span className="section-kicker">Informações de referência</span><h2>Conheça os dados utilizados</h2><p>O Talently utiliza um conjunto estruturado de informações profissionais para identificar padrões relacionados à permanência e ao desligamento de funcionários.</p></div></section>
    <section className="panel table-panel"><div className="panel-head"><div><h2>Dicionário de variáveis</h2><p>Campos considerados pelo sistema e seus significados.</p></div><span className="badge">{variables.length} campos</span></div><div className="responsive-table"><table><thead><tr><th>Campo</th><th>Descrição</th><th>Uso</th></tr></thead><tbody>{variables.map(([field, desc], i) => <tr key={field}><td><code>{field}</code></td><td>{desc}</td><td><span className={`badge ${i === 8 ? 'badge-target' : 'badge-input'}`}>{i === 8 ? 'Variável-alvo' : 'Entrada'}</span></td></tr>)}</tbody></table></div></section>
    <section className="target-card"><div><span className="target-label">VARIÁVEL-ALVO</span><h2>LeaveOrNot</h2><p>Representa a classificação usada como referência pelo modelo. Este campo nunca é solicitado ao realizar uma nova previsão.</p></div><div className="target-values"><div><b>0</b><span>Permaneceu<br />na empresa</span></div><div><b>1</b><span>Saiu<br />da empresa</span></div></div></section>
    <Alert><b>Sobre as informações:</b> as análises são limitadas às características disponíveis na base de dados. O sistema não possui acesso automático a informações pessoais, bancárias ou internas das empresas.</Alert>
  </div>
}

function About() {
  return <div className="page-stack">
    <section className="about-hero"><span className="eyebrow"><i /> Nossa visão</span><h2>Dados ajudam a enxergar padrões.<br /><em>Pessoas dão sentido a eles.</em></h2><p>O Talently é uma plataforma de análise de retenção de funcionários que utiliza dados e aprendizado de máquina para identificar padrões associados à permanência ou ao desligamento no ambiente profissional.</p></section>
    <div className="pillar-grid">{[['chart', 'Análise de dados', 'Transformamos características profissionais estruturadas em informações mais fáceis de consultar.'], ['users', 'Apoio à gestão de pessoas', 'Criamos uma base complementar para conversas, planejamento e decisões mais conscientes.'], ['shield', 'Uso responsável', 'Defendemos transparência, privacidade e interpretação humana em todas as análises.']].map(([icon, title, text], i) => <article className="pillar" key={title}><span>0{i + 1}</span><div className="feature-icon"><Icon name={icon as IconName} /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
    <section className="human-section"><div className="human-visual"><div className="orbit one" /><div className="orbit two" /><span><Icon name="user" size={32} /></span></div><div><span className="section-kicker">Tecnologia com contexto</span><h2>O sistema não substitui a avaliação humana.</h2><p>Uma previsão é apenas um sinal entre muitos. Contexto organizacional, conversas transparentes e julgamento responsável continuam essenciais para qualquer decisão que afete pessoas.</p><div className="principles"><span><Icon name="check" /> Sem decisões automatizadas</span><span><Icon name="check" /> Interpretação contextual</span><span><Icon name="check" /> Respeito e não discriminação</span></div></div></section>
  </div>
}

function Profile({ go }: { go: (p: Page) => void }) {
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  return <div className="page-stack narrow-page">
    {saved && <Alert type="success">As alterações locais foram salvas para esta visualização.</Alert>}
    <section className="profile-card"><div className="profile-banner" /><div className="profile-top"><div className="avatar large">MC</div><div><h2>Marina Costa</h2><p>Conta de avaliação</p></div><Button variant="secondary" icon="edit" onClick={() => setEditing(!editing)}>{editing ? 'Cancelar edição' : 'Editar informações'}</Button></div>
      <div className="profile-fields"><Field label="Nome"><input disabled={!editing} defaultValue="Marina Costa" /></Field><Field label="E-mail"><input disabled value="marina@empresa.com" /></Field><Field label="Conta criada em" hint="Disponível após integração com autenticação."><input disabled value="Não disponível" /></Field></div>
      {editing && <div className="inline-actions"><Button onClick={() => { setEditing(false); setSaved(true) }}>Salvar alterações</Button></div>}
    </section>
    <section className="panel account-actions"><div><span className="feature-icon"><Icon name="lock" /></span><div><h3>Senha e segurança</h3><p>A alteração de senha será disponibilizada com o serviço de autenticação.</p></div></div><Button variant="secondary" onClick={() => go('forgot')}>Alterar senha</Button></section>
    <section className="panel account-actions"><div><span className="feature-icon"><Icon name="logout" /></span><div><h3>Encerrar sessão</h3><p>Saia com segurança da sua conta neste dispositivo.</p></div></div><Button variant="danger" onClick={() => go('home')}>Sair da conta</Button></section>
  </div>
}

function Toggle({ defaultOn = false }: { defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn)
  return <button className={`toggle ${on ? 'on' : ''}`} onClick={() => setOn(!on)} aria-label="Alternar preferência"><span /></button>
}

function SettingsPage({ go }: { go: (p: Page) => void }) {
  const [saved, setSaved] = useState(false)
  return <div className="page-stack narrow-page">
    {saved && <Alert type="success">Preferências atualizadas nesta visualização.</Alert>}
    <section className="settings-section panel"><div className="settings-title"><span className="feature-icon"><Icon name="user" /></span><div><h2>Preferências da conta</h2><p>Personalize informações básicas da experiência.</p></div></div><div className="settings-row"><div><b>Idioma da interface</b><span>Idioma usado nos textos e comunicações.</span></div><select><option>Português (Brasil)</option></select></div><div className="settings-row"><div><b>Fuso horário</b><span>Referência para datas e horários.</span></div><select><option>Brasília (UTC−03:00)</option></select></div></section>
    <section className="settings-section panel"><div className="settings-title"><span className="feature-icon"><Icon name="mail" /></span><div><h2>Notificações</h2><p>Escolha quais atualizações deseja receber.</p></div></div><div className="settings-row"><div><b>Conclusão de análises</b><span>Notificar quando uma solicitação for processada.</span></div><Toggle defaultOn /></div><div className="settings-row"><div><b>Novidades do produto</b><span>Receber melhorias e informações do Talently.</span></div><Toggle /></div></section>
    <section className="settings-section panel"><div className="settings-title"><span className="feature-icon"><Icon name="shield" /></span><div><h2>Privacidade</h2><p>Controle sua experiência e consulte as diretrizes.</p></div></div><div className="settings-row"><div><b>Uso responsável e privacidade</b><span>Conheça os princípios aplicados na plataforma.</span></div><Button variant="secondary" onClick={() => go('privacy')}>Consultar</Button></div></section>
    <div className="form-actions spread"><Button variant="danger" onClick={() => go('home')}>Encerrar sessão</Button><Button onClick={() => { setSaved(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Salvar preferências</Button></div>
  </div>
}

function Privacy() {
  return <div className="page-stack privacy-page">
    <section className="privacy-hero"><div className="responsibility-icon"><Icon name="shield" size={32} /></div><span className="section-kicker">Nosso compromisso</span><h2>O Talently apoia decisões.<br /><em>A responsabilidade continua sendo humana.</em></h2><p>Privacidade, transparência e respeito às pessoas orientam a maneira como as análises devem ser utilizadas.</p></section>
    <div className="privacy-grid"><section className="panel"><span className="feature-icon"><Icon name="lock" /></span><h2>Privacidade por princípio</h2><p>Os dados fornecidos devem ser utilizados apenas para a finalidade da análise. Evite incluir informações desnecessárias ou que não façam parte dos campos solicitados.</p><ul><li>Coleta limitada aos dados essenciais</li><li>Sem acesso automático a sistemas internos</li><li>Sem exibição de informações de outros usuários</li></ul></section><section className="panel"><span className="feature-icon"><Icon name="users" /></span><h2>Uso responsável</h2><p>As classificações são estimativas baseadas em padrões. Elas podem apresentar erros e sempre precisam de contexto e interpretação humana.</p><ul><li>Nunca representa certeza sobre o futuro</li><li>Não substitui conversas e avaliação humana</li><li>Não deve justificar discriminação ou punição</li></ul></section></div>
    <section className="guideline-section"><div><span>01</span><h3>Interprete, não automatize</h3><p>Use a previsão como um sinal complementar, nunca como uma ordem ou decisão final.</p></div><div><span>02</span><h3>Considere o contexto</h3><p>Características profissionais não representam toda a trajetória ou realidade de uma pessoa.</p></div><div><span>03</span><h3>Proteja as pessoas</h3><p>Não use uma previsão isolada para demitir, punir, excluir ou discriminar funcionários.</p></div></section>
    <Alert type="warning"><b>Importante:</b> o modelo pode apresentar erros. Toda classificação precisa ser revisada por profissionais responsáveis, considerando contexto, equidade e impacto sobre as pessoas.</Alert>
  </div>
}

export default function App() {
  const [page, setPage] = useState<Page>('home')
  const [resultado, setResultado] = useState<PrevisaoResultado | null>(null)
  const go = (target: Page) => {
    setPage(target)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  useEffect(() => {
    document.title = `${pageTitles[page]?.[0] || 'Talently'} — Employee Retention Prediction`
  }, [page])

  if (page === 'home') return <Landing go={go} />
  if (page === 'login') return <Login go={go} />
  if (page === 'signup') return <Signup go={go} />
  if (page === 'forgot') return <Forgot go={go} />
  const content: Record<Exclude<Page, typeof publicPages[number]>, ReactNode> = {
    dashboard: <Dashboard go={go} />,
    new: <NewPrediction go={go} onResult={setResultado} />,
    result: <Result go={go} resultado={resultado} />,
    history: <History go={go} />,
    database: <DatabasePage />,
    about: <About />,
    profile: <Profile go={go} />,
    settings: <SettingsPage go={go} />,
    privacy: <Privacy />,
  }
  return <AppShell page={page} go={go}>{content[page as keyof typeof content]}</AppShell>
}

function Result({
  go,
  resultado,
}: {
  go: (p: Page) => void
  resultado: PrevisaoResultado | null
}) {
  return (
    <div className="page-stack result-page" data-testid="pagina-resultado">
      <section className="result-status">
        <div className="result-icon">
          <Icon name={resultado?.saiu ? 'alert' : 'check'} size={30} />
        </div>
        <div>
          <span className="badge" data-testid="status-integracao">
            {resultado ? 'Previsão gerada' : 'Aguardando dados'}
          </span>
          <h2>
            {resultado
              ? `Resultado: ${resultado.classificacao} (${resultado.probabilidade})`
              : 'Nenhuma previsão realizada'}
          </h2>
          <p>
            {resultado
              ? 'Estimativa calculada a partir das 8 variáveis informadas para o funcionário.'
              : 'Preencha o formulário de nova previsão para ver o resultado.'}
          </p>
        </div>
      </section>
      <div className="result-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Dados preparados para análise</h2>
              <p>Características informadas na solicitação atual.</p>
            </div>
          </div>
          {resultado ? (
            <div className="data-list">
              {Object.entries(resultado.dados).map(([key, value]) => (
                <div key={key}>
                  <span>{predictionLabels[key as keyof PredictionData]}</span>
                  <b data-testid={`dado-${key}`}>{value}</b>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-mini">Nenhuma solicitação foi preparada nesta sessão.</div>
          )}
        </section>
        <section className="panel summary-panel">
          <h2>Resumo da solicitação</h2>
          <div>
            <span>Identificação</span>
            <b>{resultado?.id || '—'}</b>
          </div>
          <div>
            <span>Data e horário</span>
            <b>{resultado?.dataHora || '—'}</b>
          </div>
          <div>
            <span>Classificação</span>
            <b data-testid="classificacao">{resultado?.classificacao || 'Não disponível'}</b>
          </div>
          <div>
            <span>Probabilidade</span>
            <b data-testid="probabilidade">{resultado?.probabilidade || 'Não disponível'}</b>
          </div>
        </section>
      </div>
      <Alert type="warning" testId="aviso-uso-responsavel">
        <b>Uso responsável:</b> uma classificação representa uma estimativa estatística, não uma certeza sobre o comportamento futuro do funcionário. Utilize qualquer resultado futuro apenas como apoio à análise humana.
      </Alert>
      <div className="form-actions spread">
        <Button variant="secondary" onClick={() => go('dashboard')}>
          Voltar ao dashboard
        </Button>
        <div>
          <Button variant="ghost" onClick={() => go('history')}>
            Ver histórico
          </Button>
          <Button onClick={() => go('new')}>Nova previsão</Button>
        </div>
      </div>
    </div>
  )
}


