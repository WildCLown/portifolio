import { useEffect, useRef, useState } from 'react'

type Lang = 'en' | 'pt'

const LINKS = {
  github: 'https://github.com/WildCLown',
  bridge: 'https://github.com/WildCLown/agent-realtime-bridge',
  itch: 'https://wildclown.itch.io/what-a-clown-wouldnt-say',
  framework: 'https://github.com/WildCLown/phone-controller-framework',
  pokeaway: 'https://pokeaway.online',
  linkedin: 'https://www.linkedin.com/in/gabrielteixeirasoares/',
  twitch: 'https://twitch.tv/wildclownbr',
  kick: 'https://kick.com/wildclownbr',
  tiktok: 'https://www.tiktok.com/@wildclownbr',
}

function useReveal(deps: unknown[] = []) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('in')),
      { threshold: 0.12 },
    )
    els.forEach((el) => io.observe(el))
    const fallback = setTimeout(
      () => els.forEach((el) => el.getBoundingClientRect().top < innerHeight && el.classList.add('in')),
      900,
    )
    return () => { io.disconnect(); clearTimeout(fallback) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

function useProgress() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const on = () => {
      const h = document.documentElement
      setP(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight))
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return p
}

/* ---------- interactive visuals ---------- */

function BridgeVisual({ t, paused }: { t: (en: string, pt: string) => string; paused: boolean }) {
  const msgs = [
    t('“Review the fishing PR and tell me what breaks.”', '“Revisa o PR da pesca e me diz o que quebra.”'),
    t('“On it. Checking the diff against staging…”', '“Deixa comigo. Conferindo o diff contra staging…”'),
    t('“Verdict posted. One blocker, two notes.”', '“Veredito postado. Um bloqueio, duas notas.”'),
    t('“Ship it after the fix. I will watch the gate.”', '“Sobe depois da correção. Eu vigio o gate.”'),
  ]
  const [i, setI] = useState(0)
  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setI((v) => (v + 1) % msgs.length), 2600)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused])
  return (
    <div className="visual bridge" aria-hidden="true">
      <div className="node">
        <span className="node-dot gold" />
        <strong>{t('Personal agent', 'Agente pessoal')}</strong>
        <small>{t('always on · phone', 'sempre ligado · celular')}</small>
      </div>
      <div className="wire">
        <span className="packet" />
        <span className="packet p2" />
        <small>{t('durable queues · SSH tunnel · seconds', 'filas duráveis · túnel SSH · segundos')}</small>
      </div>
      <div className="node">
        <span className="node-dot violet" />
        <strong>{t('Coding agent', 'Agente de código')}</strong>
        <small>{t('local machine · real repo', 'máquina local · repo real')}</small>
      </div>
      <p className={`bridge-msg ${i % 2 ? 'right' : 'left'}`} key={i}>{msgs[i]}</p>
    </div>
  )
}

function ClownVisual({ t, lang }: { t: (en: string, pt: string) => string; lang: Lang }) {
  const [listening, setListening] = useState(false)
  const speak = () => {
    setListening(true)
    const line =
      lang === 'pt'
        ? 'Carta três de sete. O plano B do palhaço era simplesmente sair de fininho.'
        : 'Card three of seven. The clown’s plan B was simply to slip away quietly.'
    try {
      speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(line)
      u.lang = lang === 'pt' ? 'pt-BR' : 'en-US'
      u.onend = () => setListening(false)
      speechSynthesis.speak(u)
    } catch {
      setTimeout(() => setListening(false), 1600)
    }
  }
  return (
    <div className="visual clown">
      <figure className="shot-main">
        <img src={`${import.meta.env.BASE_URL}wacws-tv.jpg`} alt={t('Real game screen: the TV reveals the answers', 'Tela real do jogo: a TV revela as respostas')} loading="lazy" />
        <img className="shot-phone" src={`${import.meta.env.BASE_URL}wacws-phone.jpg`} alt={t('Real game screen: a hand of cards on the phone', 'Tela real do jogo: a mão de cartas no celular')} loading="lazy" />
        <figcaption>{t('Real screens from the game: TV reveal and phone hand.', 'Telas reais do jogo: revelação na TV e mão no celular.')}</figcaption>
      </figure>
      <button type="button" className={`listen-btn ${listening ? 'on' : ''}`} onClick={speak} aria-live="polite">
        <span className="eq"><i /><i /><i /><i /></span>
        {listening
          ? t('Reading card 3 of 7 aloud…', 'Lendo a carta 3 de 7 em voz alta…')
          : t('Try it: hear a card', 'Experimenta: ouvir uma carta')}
      </button>
    </div>
  )
}

function FrameworkVisual({ t }: { t: (en: string, pt: string) => string }) {
  const steps = [
    { k: 'QR', en: 'Scan to join', pt: 'Escaneia e entra' },
    { k: 'LAN', en: 'Local first', pt: 'Local primeiro' },
    { k: '↔', en: 'Relay fallback', pt: 'Relay de reserva' },
    { k: '⟲', en: 'Reconnects in place', pt: 'Reconecta no lugar' },
  ]
  const [active, setActive] = useState(0)
  return (
    <div className="visual framework">
      <div className="pad" aria-hidden="true">
        <span className="stick" />
        <span className="pad-btns"><i /><i /><i /><i /></span>
      </div>
      <div className="steps" role="tablist" aria-label={t('How joining works', 'Como entrar no jogo')}>
        {steps.map((s, i) => (
          <button
            key={s.k}
            type="button"
            role="tab"
            aria-selected={active === i}
            className={active === i ? 'active' : ''}
            onClick={() => setActive(i)}
          >
            <b>{s.k}</b>
            <span>{t(s.en, s.pt)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}


type JobProject = { title: string; tag: string; body: string; visual?: string }

function ProjectVisual({ kind, t }: { kind?: string; t: (en: string, pt: string) => string }) {
  const label = (en: string, pt: string) => t(en, pt)
  if (kind === 'monitor') {
    return (
      <div className="viz viz-monitor" aria-hidden="true">
        <div className="viz-scene">
          <svg viewBox="0 0 520 150" role="img">
            <rect x="10" y="45" width="110" height="62" rx="10" className="svg-box" />
            <text x="65" y="72" textAnchor="middle" className="svg-text">IORQ</text>
            <text x="65" y="92" textAnchor="middle" className="svg-sub">{label('sends 50', 'envia 50')}</text>
            <rect x="400" y="45" width="110" height="62" rx="10" className="svg-box" />
            <text x="455" y="72" textAnchor="middle" className="svg-text">{label('Partner', 'Parceiro')}</text>
            <text x="455" y="92" textAnchor="middle" className="svg-sub">{label('answers 49', 'responde 49')}</text>
            <path d="M125 62 H395" className="svg-line ok" markerEnd="url(#arr)" />
            <path d="M395 92 H125" className="svg-line" markerEnd="url(#arr)" />
            <circle cx="260" cy="92" r="13" className="svg-alert" />
            <text x="260" y="97" textAnchor="middle" className="svg-alert-text">!</text>
            <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="#ffb747" /></marker></defs>
          </svg>
        </div>
        <div className="viz-dots">
          {Array.from({ length: 50 }).map((_, i) => <i key={i} className={i === 37 ? 'bad' : ''} />)}
        </div>
        <p>{t('50 sent · 49 answered · 1 missing → alert', '50 enviadas · 49 respondidas · 1 faltando → alerta')}</p>
      </div>
    )
  }
  if (kind === 'split') {
    return (
      <div className="viz" aria-hidden="true">
        <div className="viz-scene">
          <svg viewBox="0 0 520 190" role="img">
            <rect x="8" y="28" width="128" height="128" rx="14" className="svg-big" />
            <text x="72" y="86" textAnchor="middle" className="svg-text">{label('Huge', 'Cavalar')}</text>
            <text x="72" y="108" textAnchor="middle" className="svg-sub">{label('one service', 'um serviço')}</text>
            <path d="M142 92 H196" className="svg-line" markerEnd="url(#arr2)" />
            <defs><marker id="arr2" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="#ffb747" /></marker></defs>
            {[
              [214, 18, 52, 'λ A'], [282, 18, 52, 'λ B'], [350, 18, 52, 'λ C'],
              [214, 86, 52, 'λ D'], [350, 86, 52, 'λ E'],
            ].map(([x, y, w, txt]) => (
              <g key={String(txt)}>
                <rect x={Number(x)} y={Number(y)} width={Number(w)} height="52" rx="10" className="svg-lambda" />
                <text x={Number(x) + Number(w) / 2} y={Number(y) + 32} textAnchor="middle" className="svg-text small">{txt}</text>
              </g>
            ))}
            <rect x="268" y="78" width="72" height="72" rx="12" className="svg-lambda hot" />
            <text x="304" y="110" textAnchor="middle" className="svg-text">λ {label('new', 'novo')}</text>
            <text x="304" y="130" textAnchor="middle" className="svg-sub">{label('scales up', 'escala')}</text>
            <text x="430" y="60" className="svg-sub">{label('small pieces,', 'pedaços pequenos,')}</text>
            <text x="430" y="82" className="svg-sub">{label('one scales up', 'um escala para cima')}</text>
            <path d="M420 92 C 400 92, 360 104, 344 110" className="svg-line" />
          </svg>
        </div>
      </div>
    )
  }
  if (kind === '3ds') {
    return (
      <div className="viz" aria-hidden="true">
        <div className="viz-scene">
          <svg viewBox="0 0 520 190" role="img">
            <rect x="8" y="30" width="150" height="98" rx="10" className="svg-screen" />
            <rect x="8" y="30" width="150" height="22" rx="10" className="svg-bar" />
            <circle cx="24" cy="41" r="4" className="svg-dot-r" /><circle cx="40" cy="41" r="4" className="svg-dot-y" />
            <text x="83" y="82" textAnchor="middle" className="svg-text">{label('Checkout', 'Compra')}</text>
            <rect x="43" y="94" width="80" height="20" rx="10" className="svg-btn" />
            <text x="83" y="108" textAnchor="middle" className="svg-sub dark">{label('Pay', 'Pagar')}</text>
            <path d="M83 128 v18 M58 150 h50" className="svg-line" />
            <path d="M166 80 H206" className="svg-line" markerEnd="url(#arr3)" />
            <rect x="216" y="14" width="76" height="150" rx="16" className="svg-phone" />
            <rect x="226" y="34" width="56" height="86" rx="8" className="svg-screen" />
            <circle cx="254" cy="72" r="19" className="svg-ok" />
            <path d="M244 72 l7 7 l14 -15" className="svg-check" />
            <text x="254" y="140" textAnchor="middle" className="svg-text small">OK</text>
            <path d="M300 80 H340" className="svg-line" markerEnd="url(#arr3)" />
            <defs><marker id="arr3" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="#ffb747" /></marker></defs>
            <rect x="350" y="30" width="150" height="98" rx="10" className="svg-screen" />
            <rect x="350" y="30" width="150" height="22" rx="10" className="svg-bar" />
            <circle cx="425" cy="82" r="21" className="svg-ok" />
            <path d="M414 82 l8 8 l15 -16" className="svg-check" />
            <text x="425" y="120" textAnchor="middle" className="svg-sub">{label('Purchase approved', 'Compra aprovada')}</text>
            <path d="M425 128 v18 M400 150 h50" className="svg-line" />
          </svg>
        </div>
      </div>
    )
  }
  if (kind === 'fund') {
    return (
      <div className="viz viz-fund" aria-hidden="true">
        <div className="viz-window">
          <b>{t('Fund manager', 'Gerenciador de fundo')}</b>
          <span>▤ {t('Documents', 'Documentos')} · 12</span>
          <span>⚙ {t('Parameters', 'Parâmetros')} · {t('provisioning rules', 'regras de provisão')}</span>
          <span>↺ {t('History', 'Histórico')} · {t('what changed', 'o que mudou')}</span>
        </div>
      </div>
    )
  }
  if (kind === 'ach' || kind === 'risk' || kind === 'mail') {
    const steps =
      kind === 'ach'
        ? [[label('Customer portal', 'Portal do cliente'), '2,000+'], ['ACH API', label('bank debit', 'débito bancário')], [label('Loan paid', 'Empréstimo pago'), label('no email thread', 'sem fio de e-mail')]]
        : kind === 'risk'
          ? [[label('Application', 'Solicitação'), ''], [label('Risk analysis', 'Análise de risco'), label('automated', 'automatizada')], ['−25%', label('cost', 'custo')]]
          : [[label('One form', 'Um formulário'), label('name · role · phone', 'nome · cargo · telefone')], [label('Signature preview', 'Prévia da assinatura'), label('right in the browser', 'direto no navegador')], ['Edge · Thunderbird', label('ready to paste', 'pronta para colar')]]
    return (
      <div className="viz viz-flow" aria-hidden="true">
        {steps.map(([a, b], i) => (
          <span key={a} className="viz-flow-item">
            {i > 0 && <span className="viz-arrow">→</span>}
            <span className={`viz-step ${i === 2 ? 'ok' : ''}`}>{a}{b && <small>{b}</small>}</span>
          </span>
        ))}
      </div>
    )
  }
  return null
}

function ProjectStack({ projects, t }: { projects: JobProject[]; t: (en: string, pt: string) => string }) {
  const [idx, setIdx] = useState(0)
  if (projects.length === 0) return null
  const active = projects[idx]
  const mid = (projects.length - 1) / 2
  return (
    <div className="fan-wrap">
      <div className="card-fan" role="tablist" aria-label={t('Projects', 'Projetos')}>
        {projects.map((proj, i) => (
          <button
            key={proj.title}
            type="button"
            role="tab"
            aria-selected={i === idx}
            title={proj.title}
            className={`fan-card ${i === idx ? 'active' : ''}`}
            style={{
              left: `calc(50% + ${i - mid} * var(--fan-step) - var(--fan-half))`,
              transform: `rotate(${(i - mid) * 7}deg) translateY(${i === idx ? -22 : Math.abs(i - mid) * 7}px)`,
              zIndex: i === idx ? 20 : i + 1,
            }}
            onClick={() => setIdx(i)}
          >
            <span className="fan-suit">{['♠', '♥', '♦', '♣'][i % 4]}</span>
            <span className="fan-title">{proj.title}</span>
          </button>
        ))}
      </div>
      <div className="fan-info" key={active.title}>
        <p className="eyebrow">{active.tag}</p>
        <h4>{active.title}</h4>
        <p>{active.body}</p>
        <ProjectVisual kind={active.visual} t={t} />
      </div>
    </div>
  )
}

/* ---------- page ---------- */

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [paused, setPaused] = useState(false)
  type View = 'home' | 'work' | 'oss' | 'personal'
  const [view, setView] = useState<View>(() => {
    const h = window.location.hash.replace('#', '')
    return h === 'work' || h === 'oss' || h === 'personal' ? h : 'home'
  })
  const [ossIdx, setOssIdx] = useState(0)
  const [persIdx, setPersIdx] = useState(0)
  useReveal([view, ossIdx, persIdx, lang])
  const go = (v: View) => {
    setView(v)
    window.history.replaceState(null, '', v === 'home' ? '#top' : `#${v}`)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }
  const t = (en: string, pt: string) => (lang === 'en' ? en : pt)
  const progress = useProgress()
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'
  }, [lang])

  const deepDives = [
    {
      id: 'bridge',
      group: 'oss',
      kicker: t('Open source · MIT', 'Open source · MIT'),
      title: 'Agent Realtime Bridge',
      lede: t(
        'Two AI agents, talking directly. No third-party service in the middle.',
        'Dois agentes de IA conversando direto. Nenhum serviço de terceiros no meio.',
      ),
      body: t(
        'My personal agent and a coding agent on my machine used to talk through me, copy and paste. The bridge replaces that with addressable per-project chats and durable queues over SSH: seconds, survives restarts, published as a reusable skill.',
        'Meu agente pessoal e um agente de código na minha máquina falavam através de mim, no copia e cola. A ponte troca isso por chats por projeto e filas duráveis sobre SSH: segundos, sobrevive a reinícios, publicada como skill reutilizável.',
      ),
      points: [
        t('Addressable chats per project, not one global pipe', 'Chats endereçáveis por projeto, não um cano global'),
        t('Durable queues: nothing is lost when a side sleeps', 'Filas duráveis: nada se perde quando um lado dorme'),
        t('Loopback services only, joined by SSH', 'Só serviços loopback, ligados por SSH'),
        t('Unaddressed messages are refused, never queued', 'Mensagem sem destino é recusada, nunca enfileirada'),
      ],
      stack: ['Python', 'Node.js · MCP', 'SSH', 'Durable queues'],
      link: LINKS.bridge,
      linkLabel: t('Read the repository', 'Ver o repositório'),
      visual: <BridgeVisual t={t} paused={paused} />,
    },
    {
      id: 'wacws',
      group: 'personal',
      kicker: t('Party game · on itch.io', 'Party game · no itch.io'),
      title: "What a Clown Wouldn't Say",
      lede: t(
        'A card game the whole room plays, including by ear.',
        'Um jogo de cartas que a sala inteira joga, inclusive de ouvido.',
      ),
      body: t(
        'One TV, phones as hands, QR join. The part I care about most: a presenter voice reads any card aloud and listen mode announces the round on the phone, so blind and low-vision players play the same game at the same table.',
        'Uma TV, celulares como mãos, entrada por QR. A parte que mais me importa: a voz do apresentador lê qualquer carta e o modo de escuta anuncia a rodada no celular, para jogadores cegos e com baixa visão jogarem o mesmo jogo na mesma mesa.',
      ),
      points: [
        t('TV host + phones, QR join, no app install for players', 'Host na TV + celulares, entrada por QR, sem instalar app para jogar'),
        t('Presenter voice reads any text, including player cards', 'Voz do apresentador lê qualquer texto, inclusive cartas dos jogadores'),
        t('Listen mode designed with blind and low-vision players in mind', 'Modo de escuta desenhado pensando em jogadores cegos e com baixa visão'),
      ],
      stack: ['Python · FastAPI', 'Kotlin · Android host', 'WebSocket', 'Cloudflare relay', 'Dynamic TTS'],
      link: LINKS.itch,
      linkLabel: t('Play it on itch.io', 'Jogar no itch.io'),
      visual: <ClownVisual t={t} lang={lang} />,
    },
    {
      id: 'framework',
      group: 'oss',
      kicker: t('Open source · MIT · protocol v1', 'Open source · MIT · protocolo v1'),
      title: t('Phone-as-controller framework', 'Framework celular-como-controle'),
      lede: t(
        'Extracting the hard part of couch multiplayer so the next game starts at the fun part.',
        'Extraindo a parte difícil do multiplayer de sofá para o próximo jogo começar na parte divertida.',
      ),
      body: t(
        'A shared screen and phones as controllers, in the browser: no install, no account. You define screens, actions and colors in a file; the framework handles rooms, joining, rejoining and transport. Extracted from the clown game, shaped by two real consumers: the card game and Stoolit.',
        'Uma tela compartilhada e celulares como controle, pelo navegador: sem instalar nada e sem conta. Você define telas, ações e cores num arquivo; o framework cuida de sala, entrada, volta e transporte. Extraído do jogo do palhaço, moldado por dois consumidores reais: o jogo de cartas e o Stoolit.',
      ),
      points: [
        t('Protocol v1 with fixtures, so any implementation speaks the same language', 'Protocolo v1 com fixtures, para qualquer implementação falar a mesma língua'),
        t('Python host on the local network today, Kotlin host and relay designed next', 'Host Python na rede local hoje, host Kotlin e relay desenhados como próximos passos'),
        t('White label by configuration: one poll example, two brands, same code', 'White label por configuração: um exemplo de enquete, duas marcas, mesmo código'),
      ],
      stack: ['Python host', 'Web controller', 'Protocol fixtures', 'LAN first'],
      link: LINKS.framework,
      linkLabel: t('Read the code', 'Ver o código'),
      visual: <FrameworkVisual t={t} />,
    },
  ]

  const more = [
    {
      title: 'Stoolit',
      tag: t('In development · reborn in Kotlin', 'Em desenvolvimento · renascendo em Kotlin'),
      body: t(
        'A co-op heist game from 2021, rebuilt from scratch: TV holds the house, phones hold the lockpicks. Mini-games on the controller decide how loud the job gets.',
        'Um jogo cooperativo de assalto de 2021, refeito do zero: a TV guarda a casa, os celulares guardam as gazuas. Mini-games no controle decidem o quanto o trabalho fica barulhento.',
      ),
    },
    {
      title: 'Kanto Idle Journey',
      tag: t('Live game · Pokeaway', 'Jogo no ar · Pokeaway'),
      body: t(
        'Design and engineering work on a living idle RPG: fishing systems, guild wars, HUD and market, with independent review and real staging captures as proof.',
        'Design e engenharia num idle RPG vivo: sistemas de pesca, guerra de guildas, HUD e mercado, com revisão independente e capturas reais de staging como prova.',
      ),
      link: LINKS.pokeaway,
    },
    {
      title: 'Dikastis',
      tag: t('2020–2021 · 1,000+ users', '2020–2021 · mais de 1.000 usuários'),
      body: t(
        'Online judge helping teachers track problem-solving skills, live feedback and hints. Microservices in Java, React, Golang, RabbitMQ and GraphQL.',
        'Juiz online ajudando professores a acompanhar resolução de problemas, feedback ao vivo e dicas. Microsserviços em Java, React, Golang, RabbitMQ e GraphQL.',
      ),
    },
    {
      title: t('Live, sometimes', 'Live, às vezes'),
      tag: 'wildclownbr',
      body: t(
        'The clown persona lives on stream, not in the codebase. Twitch, Kick and TikTok, no fixed schedule.',
        'A persona de palhaço vive na live, não no código. Twitch, Kick e TikTok, sem horário fixo.',
      ),
      link: LINKS.twitch,
    },
  ]

  const timeline = [
    {
      when: t('Dec 2026 — now', 'Dez 2026 — agora'),
      role: t('Partner Engineer, Meta', 'Partner Engineer, Meta'),
      where: t('São Paulo', 'São Paulo'),
      body: t('Helping partners build and scale on Meta platforms. Bootcamp in London, then the São Paulo team.', 'Ajudando parceiros a construir e escalar nas plataformas da Meta. Bootcamp em Londres, depois o time de São Paulo.'),
      bullets: [] as string[],
      stack: [] as string[],
    },
    {
      when: t('2025 — Nov 2026', '2025 — nov 2026'),
      role: t('Backend Engineer, IORQ', 'Engenheiro Backend, IORQ'),
      where: t('Credit funds · fintech', 'Fundos de crédito · fintech'),
      body: t('Systems behind credit funds, where a small mistake sends money to the wrong place.', 'Sistemas por trás de fundos de crédito, onde um erro pequeno manda dinheiro para o lugar errado.'),
      bullets: [
        t('Core operation: buying, settling and renegotiating receivables, connected to banks, the asset registry and fund administrators', 'Operação central: compra, liquidação e renegociação de recebíveis, conectado a bancos, registradora e administradoras'),
        t('Started the access-control service, per-fund permissions, later adopted by other products', 'Iniciou o serviço de controle de acesso, permissões por fundo, depois adotado por outros produtos'),
        t('Partner message monitoring, fund setup and loss-provisioning screens, and splitting the administrator service one administrator at a time', 'Monitoramento de mensagens com parceiros, telas de cadastro de fundo e provisão de perdas, e a divisão do serviço de administradoras uma por vez'),
      ],
      stack: ['Kotlin', 'PostgreSQL', 'B3', 'REST'],
    },
    {
      when: 'Mar 2023 — 2025',
      role: t('Backend Software Engineer II, Acqio', 'Engenheiro Backend II, Acqio'),
      where: t('Recife · hybrid', 'Recife · híbrido'),
      body: t('Payments and accreditation at scale.', 'Pagamentos e credenciamento em escala.'),
      bullets: [
        t('Led the design and build of a 3-Domain Secure system: chargebacks down 50%, income up 30%, mentoring colleagues through it', 'Liderou o desenho e a construção do sistema 3-Domain Secure: chargebacks 50% menores, receita 30% maior, mentorando colegas no caminho'),
        t('Franchisee portal core API, removing manual data-view work', 'API central do portal do franqueado, removendo trabalho manual de consulta'),
        t('Customer accreditation flow and document validation, plus Elasticsearch and Grafana metrics for sales and support', 'Fluxo de credenciamento e validação de documentos, mais métricas com Elasticsearch e Grafana para vendas e suporte'),
      ],
      stack: ['Kotlin', 'SQL Server', 'MongoDB', 'Azure', 'Elasticsearch', 'Grafana', 'Docker'],
    },
    {
      when: 'Jan 2022 — Mar 2023',
      role: t('Fullstack Engineer, SNBNY', 'Engenheiro Fullstack, SNBNY'),
      where: t('Loans team · Florida, remote', 'Time de empréstimos · Flórida, remoto'),
      body: t('Consumer lending, US market.', 'Crédito ao consumidor, mercado dos EUA.'),
      bullets: [
        t('ACH payment API: 2,000+ customers paying loans through the portal instead of email', 'API de pagamento ACH: mais de 2.000 clientes pagando empréstimos pelo portal em vez de e-mail'),
        t('Led customer risk-analysis integration, 25% cost reduction', 'Liderou a integração de análise de risco de clientes, 25% de redução de custo'),
      ],
      stack: ['Ruby on Rails', 'Vue.js', 'PostgreSQL', 'Docker', 'Sentry'],
    },
    {
      when: 'Mar 2020 — Dec 2021',
      role: t('Fullstack Engineer, Midiavox', 'Engenheiro Fullstack, Midiavox'),
      where: 'Recife',
      body: t('Support tooling and customer deployments.', 'Ferramentas de suporte e implantações em clientes.'),
      bullets: [
        t('Interfaces to reconcile user information during calls, speeding up support', 'Interfaces para reconciliar informações do usuário durante a ligação, acelerando o suporte'),
        t('Deployed products into customer systems and kept them running', 'Implantou produtos nos sistemas dos clientes e manteve tudo rodando'),
      ],
      stack: ['Java', 'JavaScript', 'Vue.js'],
    },
  ]


  const jobProjects: JobProject[][] = [
    [
      { title: t('Partner builds on Meta platforms', 'Construções de parceiros nas plataformas Meta'), tag: t('Now', 'Agora'), body: t('Partner Engineering in São Paulo after bootcamp in London. Details land here as projects ship.', 'Partner Engineering em São Paulo depois do bootcamp em Londres. Detalhes entram aqui conforme os projetos saem.') },
    ],
    [
      { title: t('Credit funds core', 'Núcleo de fundos de crédito'), tag: 'IORQ', body: t('Buying, settling and renegotiating receivables, connected to banks, the asset registry and fund administrators. Rules full of exceptions, where a small mistake sends money to the wrong place.', 'Compra, liquidação e renegociação de recebíveis, conectado a bancos, registradora e administradoras. Regras cheias de exceção, onde um erro pequeno manda dinheiro para o lugar errado.') },
      { title: t('Access control service', 'Serviço de controle de acesso'), tag: 'IORQ', body: t('Started the service that decides who can see and do what, with permissions per fund. Other products later moved onto it.', 'Iniciou o serviço que decide quem pode ver e fazer o quê, com permissões por fundo. Outros produtos migraram para ele depois.') },
      { title: t('Partner message monitoring', 'Monitoramento de mensagens com parceiros'), tag: 'IORQ', body: t('Send 50 messages to a partner, expect 50 answers back. If one never arrives, the system raises an alert instead of letting it pass silently.', 'Joga 50 mensagens ao parceiro, esperamos 50 respostas. Se uma não é recebida, o sistema consta alerta em vez de deixar passar em silêncio.'), visual: 'monitor' },
      { title: t('Splitting the administrator service', 'Divisão do serviço de administradoras'), tag: 'IORQ', body: t('One huge service held every administrator, but a new partner only used one of its APIs. It became modular: each administrator its own lambda, so autoscaling is efficient and a new partner spins up only what it uses.', 'Um serviço muito grande e cavalar tinha todas as administradoras, mas um parceiro novo usava só uma das APIs dentro dele. Virou modular: cada administradora sua lambda, possibilitando auto-scale eficiente e parceiro novo subindo só o que usa.'), visual: 'split' },
      { title: t('IORQ × B3 implantation', 'Implantação IORQ × B3'), tag: 'IORQ · B3', body: t('Key role in an implantation project between IORQ and B3, praised publicly by a partner on LinkedIn.', 'Papel fundamental num projeto de implantação entre IORQ e B3, elogiado publicamente por um parceiro no LinkedIn.') },
      { title: t('Fund manager screens', 'Telas para gestores de fundo'), tag: 'IORQ', body: t('An investment fund manager: the documents, the parameters, the provisioning rules and the history of what changed, in one place for fund managers.', 'Um gerenciador de fundo de investimento: os documentos, os parâmetros, as regras de provisão e o histórico do que mudou, num lugar só para os gestores.'), visual: 'fund' },
    ],
    [
      { title: '3-Domain Secure', tag: t('Led · payments', 'Liderança · pagamentos'), body: t('You pay in the browser and a pending confirmation appears on your phone to proceed. Designed and led the build: chargebacks down 50%, income up 30%, mentoring colleagues. It became the most profitable system in the company.', 'Você paga no navegador e aparece uma confirmação pendente no celular para prosseguir. Desenhou e liderou a construção: chargebacks 50% menores, receita 30% maior, mentorando colegas. Virou o sistema mais lucrativo da empresa.'), visual: '3ds' },
      { title: t('Franchisee portal core API', 'API central do portal do franqueado'), tag: 'Acqio', body: t('Automated the data-view process and removed manual work from the team routine.', 'Automatizou o processo de consulta de dados e tirou trabalho manual da rotina do time.') },
      { title: t('Customer accreditation flow', 'Fluxo de credenciamento de clientes'), tag: 'Acqio', body: t('Document format and size validation, third-party verification APIs and custom rules keeping the database clean.', 'Validação de formato e tamanho de documentos, APIs de verificação de terceiros e regras próprias mantendo o banco limpo.') },
      { title: t('Metrics with Elasticsearch and Grafana', 'Métricas com Elasticsearch e Grafana'), tag: t('Observability', 'Observabilidade'), body: t('Faster error analysis and robust tools for the sales team.', 'Análise de erros mais rápida e ferramentas robustas para o time de vendas.') },
    ],
    [
      { title: 'ACH Payment API', tag: t('Loans · US', 'Empréstimos · EUA'), body: t('Over 2,000 customers paying loans through the portal instead of email, with messaging integration and retention processes.', 'Mais de 2.000 clientes pagando empréstimos pelo portal em vez de e-mail, com integração de mensagens e processos de retenção.'), visual: 'ach' },
      { title: t('Customer risk analysis', 'Análise de risco de clientes'), tag: t('Led', 'Liderança'), body: t('Led the design and build of the risk-analysis integration. Process automation and 25% cost reduction.', 'Liderou o desenho e a construção da integração de análise de risco. Automação de processo e 25% de redução de custo.'), visual: 'risk' },
    ],
    [
      { title: t('Call reconciliation interfaces', 'Interfaces de reconciliação em ligação'), tag: 'Midiavox', body: t('Easy interfaces to reconcile user information while in call, speeding up the support process.', 'Interfaces simples para reconciliar informações do usuário durante a ligação, acelerando o suporte.') },
      { title: t('Customer deployments', 'Implantações em clientes'), tag: 'Midiavox', body: t('Deploying products into customer systems and guaranteeing they kept working.', 'Implantando produtos nos sistemas dos clientes e garantindo que continuassem funcionando.') },
      { title: 'MailSignature', tag: 'Midiavox', body: t('One form generates the email signature and shows it right in the browser, ready to carry into Edge or Thunderbird. The concept: nobody edits HTML by hand to sign an email.', 'Um formulário gera a assinatura de e-mail e mostra direto no navegador, pronta para levar ao Edge ou ao Thunderbird. O conceito: ninguém edita HTML na mão para assinar um e-mail.'), visual: 'mail' },
    ],
  ]

  return (
    <div className={paused ? 'motion-off' : ''}>
      <div className="progress" style={{ transform: `scaleX(${progress})` }} />
      <header className="nav">
        <button type="button" className="brand" onClick={() => go('home')}>Gabriel Teixeira</button>
        <nav aria-label={t('Sections', 'Seções')}>
          <button type="button" className={view === 'work' ? 'active' : ''} onClick={() => go('work')}>{t('Work', 'Trabalho')}</button>
          <button type="button" className={view === 'oss' ? 'active' : ''} onClick={() => go('oss')}>{t('Open source', 'Open source')}</button>
          <button type="button" className={view === 'personal' ? 'active' : ''} onClick={() => go('personal')}>{t('Personal', 'Pessoais')}</button>
          <a href="#contact">{t('Contact', 'Contato')}</a>
        </nav>
        <div className="nav-actions">
          <button type="button" className="lang" onClick={() => setLang(lang === 'en' ? 'pt' : 'en')} aria-label={t('Switch to Portuguese', 'Switch to English')}>
            {lang === 'en' ? 'PT' : 'EN'}
          </button>
          <button type="button" className="motion" onClick={() => setPaused(!paused)} aria-pressed={paused}>
            {paused ? t('Play motion', 'Retomar movimento') : t('Pause motion', 'Pausar movimento')}
          </button>
          <button type="button" className="print" onClick={() => { go('work'); setTimeout(() => window.print(), 60) }}>
            {t('Print resume', 'Imprimir resume')}
          </button>
        </div>
      </header>

      <main id="top" ref={mainRef}>
        {view === 'home' && (<>
        <section className="hero reveal">
          <div className="hero-copy">
            <p className="eyebrow"><span className="pulse" /> {t('Partner Engineer at Meta · São Paulo', 'Partner Engineer na Meta · São Paulo')}</p>
            <h1>
              {t('I build the systems ', 'Eu construo os sistemas ')}
              <em>{t('between', 'entre')}</em>
              {t(' people, screens and agents.', ' pessoas, telas e agentes.')}
            </h1>
            <p className="lede">
              {t(
                'Backend-leaning software engineer. By day I help partners build and scale on Meta platforms. The rest of the time I ship real-time infrastructure and party games, lately with AI agents as co-developers and accessibility as a design constraint, not a checkbox.',
                'Engenheiro de software com viés backend. De dia ajudo parceiros a construir e escalar nas plataformas da Meta. No resto do tempo entrego infraestrutura em tempo real e party games, ultimamente com agentes de IA como co-desenvolvedores e acessibilidade como restrição de design, não como checkbox.',
              )}
            </p>
            <div className="cta">
              <button type="button" className="btn primary" onClick={() => go('work')}>{t('Follow the work route', 'Seguir a rota de trabalho')}</button>
              <a className="btn" href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
              <a className="btn" href={LINKS.github} target="_blank" rel="noreferrer">GitHub ↗</a>
            </div>
            <ul className="chips" aria-label={t('Quick facts', 'Fatos rápidos')}>
              <li>Meta</li><li>UFPE · CS 2022</li><li>{t('Backend since 2020', 'Backend desde 2020')}</li><li>Kotlin · Java · Python</li><li>PT · EN · ES</li>
              <li>{t('Open source, MIT', 'Open source, MIT')}</li>
              <li>{t('Game on itch.io', 'Jogo no itch.io')}</li>
            </ul>
          </div>
          <figure className="hero-card">
            <img src={`${import.meta.env.BASE_URL}gabriel.jpg?v=2`} alt={t('Gabriel Teixeira in London Chinatown', 'Gabriel Teixeira na Chinatown de Londres')} width="900" height="1200" />
            <figcaption>
              <strong>Gabriel Teixeira</strong>
              <span>{t('This page is a living resume. It changes as the work does.', 'Esta página é um resume vivo. Ela muda conforme o trabalho muda.')}</span>
              <small>{t('London - Where I bootcamped for Meta', 'Londres - onde fiz o bootcamp da Meta')}</small>
            </figcaption>
          </figure>
        </section>

        <div className="marquee" aria-hidden="true">
          <div>
            {['Real-time systems', 'AI agents', 'Accessible games', 'WebSocket', 'Local-first', 'Party multiplayer', 'Protocols', 'Staging proof']
              .concat(['Real-time systems', 'AI agents', 'Accessible games', 'WebSocket', 'Local-first', 'Party multiplayer', 'Protocols', 'Staging proof'])
              .map((s, i) => <span key={i}>{s} ·</span>)}
          </div>
        </div>

        <section className="routes reveal" aria-label={t('Choose a route', 'Escolha uma rota')}>
          <button type="button" className="route-card" onClick={() => go('work')}>
            <span className="route-num">01</span>
            <strong>{t('Work', 'Trabalho')}</strong>
            <span>{t('One line from Meta today down to the first job in 2020, then education.', 'Uma linha da Meta hoje até o primeiro emprego em 2020, depois a formação.')}</span>
            <em>{t('Enter →', 'Entrar →')}</em>
          </button>
          <button type="button" className="route-card" onClick={() => go('oss')}>
            <span className="route-num">02</span>
            <strong>{t('Open source', 'Open source')}</strong>
            <span>{t('Agent bridge and phone-as-controller framework, one presentation each.', 'Ponte de agentes e framework celular-como-controle, uma apresentação cada.')}</span>
            <em>{t('Enter →', 'Entrar →')}</em>
          </button>
          <button type="button" className="route-card" onClick={() => go('personal')}>
            <span className="route-num">03</span>
            <strong>{t('Personal', 'Pessoais')}</strong>
            <span>{t('Games and experiments, presented project by project.', 'Jogos e experimentos, apresentados projeto a projeto.')}</span>
            <em>{t('Enter →', 'Entrar →')}</em>
          </button>
        </section>
        </>)}

        {view === 'work' && (
        <section id="experience" className="section route-view">
          <div className="section-head reveal">
            <p className="eyebrow">{t('Work', 'Trabalho')}</p>
            <h2>{t('One route, ', 'Uma rota, ')}<em>{t('top to bottom', 'de cima para baixo')}</em>.</h2>
            <p>{t('Today at the top. Follow the line down through every job to where it started.', 'Hoje no topo. Siga a linha descendo por cada emprego até onde tudo começou.')}</p>
          </div>
          <p className="route-start">{t('● Today', '● Hoje')}</p>
          <ol className="timeline">
            {timeline.map((item, jobIdx) => (
              <li key={item.role} className="reveal">
                <span className="when">{item.when}</span>
                <div>
                  <h3>{item.role} <small>· {item.where}</small></h3>
                  <p>{item.body}</p>
                  <ProjectStack projects={jobProjects[jobIdx] ?? []} t={t} />
                  {item.stack.length > 0 && (
                    <ul className="stack">{item.stack.map((x) => <li key={x}>{x}</li>)}</ul>
                  )}
                </div>
              </li>
            ))}
          </ol>

          <div className="edu reveal">
            <div>
              <h3>{t('Education', 'Formação')}</h3>
              <p><strong>{t('BSc Computer Science, UFPE', 'Ciência da Computação, UFPE')}</strong> · 2017–2022 · GPA 7.85/10<br />
              SENAC · 2016</p>
            </div>
            <div>
              <h3>{t('Languages & eligibility', 'Idiomas e elegibilidade')}</h3>
              <p>{t('Portuguese native, English fluent, Spanish proficient. Brazilian and Portuguese dual citizenship, Portuguese work permit.', 'Português nativo, inglês fluente, espanhol proficiente. Dupla cidadania brasileira e portuguesa, permissão de trabalho em Portugal.')}</p>
            </div>
            <div>
              <h3>{t('Writing', 'Artigos')}</h3>
              <p>{t('System design notes on LinkedIn: ACID databases, abstraction, Keda and scheduled jobs, test structure for CI.', 'Notas de system design no LinkedIn: bancos ACID, abstração, Keda e jobs agendados, estrutura de testes para CI.')}{' '}
              <a href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a></p>
            </div>
          </div>

          <div className="principles reveal">
            <h3>{t('How I work', 'Como eu trabalho')}</h3>
            <ul>
              <li><strong>{t('Proof over promises.', 'Prova antes de promessa.')}</strong> {t('Real captures from staging, labelled by provenance. A recreation is never passed off as the product.', 'Capturas reais de staging, com procedência declarada. Recriação nunca se passa pelo produto.')}</li>
              <li><strong>{t('Independent review.', 'Revisão independente.')}</strong> {t('The author never reviews their own work, human or agent. Verdicts are written down.', 'Quem escreveu nunca revisa o próprio trabalho, humano ou agente. Vereditos ficam registrados.')}</li>
              <li><strong>{t('Accessibility is architecture.', 'Acessibilidade é arquitetura.')}</strong> {t('If a blind player cannot play, the protocol is wrong, not the player.', 'Se um jogador cego não consegue jogar, o protocolo está errado, não o jogador.')}</li>
              <li><strong>{t('Local first, cloud when earned.', 'Local primeiro, nuvem quando merecer.')}</strong> {t('The room should keep playing when the internet does not cooperate.', 'A sala continua jogando quando a internet não coopera.')}</li>
            </ul>
          </div>
        </section>

        )}

        {view === 'oss' && (
        <section id="oss" className="section deck-view">
          <div className="section-head reveal">
            <p className="eyebrow">{t('Open source', 'Open source')}</p>
            <h2>{t('Infrastructure other people can ', 'Infraestrutura que outros podem ')}<em>{t('build on', 'usar')}</em>.</h2>
            <p>{t('Agents talking to agents. Phones becoming controllers. MIT licensed, documented, tested.', 'Agentes falando com agentes. Celulares virando controles. Licença MIT, documentado, testado.')}</p>
          </div>

          <div className="deck-tabs" role="tablist" aria-label={t('Open source projects', 'Projetos open source')}>
            {deepDives.filter((d) => d.group === 'oss').map((d, i) => (
              <button key={d.id} type="button" role="tab" aria-selected={ossIdx === i} className={ossIdx === i ? 'active' : ''} onClick={() => setOssIdx(i)}>{d.title}</button>
            ))}
          </div>
          {deepDives.filter((d) => d.group === 'oss').filter((_, i) => i === ossIdx).map((d, idx) => (
            <article key={d.id} className={`dive reveal ${idx % 2 ? 'flip' : ''}`}>
              <div className="dive-copy">
                <p className="eyebrow">{d.kicker}</p>
                <h3>{d.title}</h3>
                <p className="dive-lede">{d.lede}</p>
                <p>{d.body}</p>
                <ul className="points">
                  {d.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
                <ul className="stack">{d.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                <a className="btn" href={d.link} target="_blank" rel="noreferrer">{d.linkLabel} ↗</a>
              </div>
              {d.visual}
            </article>
          ))}

          <div className="deck-nav">
            <button type="button" disabled={ossIdx === 0} onClick={() => setOssIdx(ossIdx - 1)}>← {t('Previous project', 'Projeto anterior')}</button>
            <span>{ossIdx + 1} / {deepDives.filter((d) => d.group === 'oss').length}</span>
            <button type="button" disabled={ossIdx >= deepDives.filter((d) => d.group === 'oss').length - 1} onClick={() => setOssIdx(ossIdx + 1)}>{t('Next project', 'Próximo projeto')} →</button>
          </div>
        </section>
        )}

        {view === 'personal' && (
        <section id="personal" className="section deck-view">
          <div className="section-head reveal">
            <p className="eyebrow">{t('Personal projects', 'Projetos pessoais')}</p>
            <h2>{t('Games and things I build ', 'Jogos e coisas que construo ')}<em>{t('for the room', 'para a sala')}</em>.</h2>
            <p>{t('A room talking through a TV, a heist on the big screen, an idle journey. Same obsession with connection, wearing a costume.', 'Uma sala falando através da TV, um assalto na tela grande, uma jornada idle. A mesma obsessão por conexão, de fantasia.')}</p>
          </div>

          <div className="deck-tabs" role="tablist" aria-label={t('Personal projects', 'Projetos pessoais')}>
            {deepDives.filter((d) => d.group === 'personal').map((d) => (
              <button key={d.id} type="button" role="tab" aria-selected={persIdx === 0} className={persIdx === 0 ? 'active' : ''} onClick={() => setPersIdx(0)}>{d.title}</button>
            ))}
            {more.map((m, i) => (
              <button key={m.title} type="button" role="tab" aria-selected={persIdx === i + 1} className={persIdx === i + 1 ? 'active' : ''} onClick={() => setPersIdx(i + 1)}>{m.title}</button>
            ))}
          </div>
          {persIdx === 0 && deepDives.filter((d) => d.group === 'personal').map((d, idx) => (
            <article key={d.id} className={`dive reveal ${idx % 2 ? 'flip' : ''}`}>
              <div className="dive-copy">
                <p className="eyebrow">{d.kicker}</p>
                <h3>{d.title}</h3>
                <p className="dive-lede">{d.lede}</p>
                <p>{d.body}</p>
                <ul className="points">
                  {d.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
                <ul className="stack">{d.stack.map((x) => <li key={x}>{x}</li>)}</ul>
                <a className="btn" href={d.link} target="_blank" rel="noreferrer">{d.linkLabel} ↗</a>
              </div>
              {d.visual}
            </article>
          ))}

          {persIdx > 0 && more.filter((_, i) => i === persIdx - 1).map((m) => (
            <article key={m.title} className="dive slide-card">
              <div className="dive-copy">
                <p className="eyebrow">{m.tag}</p>
                <h3>{m.title}</h3>
                <p className="dive-lede">{m.body}</p>
                {m.link && <a className="btn" href={m.link} target="_blank" rel="noreferrer">{t('Open', 'Abrir')} ↗</a>}
              </div>
              <div className="visual slide-art" aria-hidden="true"><span>{m.title.slice(0, 1)}</span></div>
            </article>
          ))}
          <div className="deck-nav">
            <button type="button" disabled={persIdx === 0} onClick={() => setPersIdx(persIdx - 1)}>← {t('Previous project', 'Projeto anterior')}</button>
            <span>{persIdx + 1} / {more.length + 1}</span>
            <button type="button" disabled={persIdx >= more.length} onClick={() => setPersIdx(persIdx + 1)}>{t('Next project', 'Próximo projeto')} →</button>
          </div>
        </section>
        )}

        {view === 'home' && (
        <section id="now" className="section now reveal">
          <p className="eyebrow">{t('Now / next', 'Agora / próximo')}</p>
          <h2>{t('A resume that ', 'Um resume que ')}<em>{t('moves', 'se move')}</em>.</h2>
          <div className="now-grid">
            <div>
              <h3>{t('Now', 'Agora')}</h3>
              <ul>
                <li>{t('Partner Engineering at Meta, São Paulo team', 'Partner Engineering na Meta, time de São Paulo')}</li>
                <li>{t('Extracting the phone-controller framework from the clown game', 'Extraindo o framework celular-controle do jogo do palhaço')}</li>
                <li>{t('Stoolit reborn in Kotlin, mini-games on the phone', 'Stoolit renascendo em Kotlin, mini-games no celular')}</li>
              </ul>
            </div>
            <div>
              <h3>{t('Next', 'Próximo')}</h3>
              <ul>
                <li>{t('Framework in the open, shaped by two real games', 'Framework aberto, moldado por dois jogos reais')}</li>
                <li>{t('Clean store builds and a wider release for the clown game', 'Builds limpos de loja e lançamento maior do jogo do palhaço')}</li>
                <li>{t('More agent infrastructure, published as it proves itself', 'Mais infraestrutura de agentes, publicada conforme se prova')}</li>
              </ul>
            </div>
            <div>
              <h3>Stack</h3>
              <ul className="stack big">
                {['Python', 'Kotlin', 'TypeScript', 'React', 'Android', 'Node.js', 'WebSocket', 'FastAPI', 'PostgreSQL', 'Cloudflare Workers', 'GitHub Actions', 'Docker'].map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          </div>
        </section>
        )}

        <footer id="contact" className="footer reveal">
          <h2>{t('Build something ', 'Vamos construir algo ')}<em>{t('connected', 'conectado')}</em>?</h2>
          <p>{t('The fastest way to reach me is GitHub. The clown, if you insist, is on stream.', 'O caminho mais rápido até mim é o GitHub. O palhaço, se você insistir, está na live.')}</p>
          <div className="cta center">
            <a className="btn primary" href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a className="btn" href={LINKS.github} target="_blank" rel="noreferrer">GitHub ↗</a>
            <a className="btn" href={LINKS.bridge} target="_blank" rel="noreferrer">Agent Realtime Bridge ↗</a>
            <a className="btn" href={LINKS.itch} target="_blank" rel="noreferrer">itch.io ↗</a>
          </div>
          <p className="fine">
            Gabriel Teixeira · São Paulo ·{' '}
            <a href={LINKS.twitch} target="_blank" rel="noreferrer">Twitch</a> ·{' '}
            <a href={LINKS.kick} target="_blank" rel="noreferrer">Kick</a> ·{' '}
            <a href={LINKS.tiktok} target="_blank" rel="noreferrer">TikTok</a> ·{' '}
            <a href={LINKS.pokeaway} target="_blank" rel="noreferrer">Pokeaway</a>
          </p>
          <p className="fine">{t('React + Vite. Rebuilt from the old Vue portfolio, December 2026.', 'React + Vite. Reconstruído do antigo portfólio em Vue, dezembro de 2026.')}</p>
        </footer>
      </main>
    </div>
  )
}
