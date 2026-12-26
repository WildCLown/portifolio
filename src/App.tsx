import { useEffect, useRef, useState } from 'react'

type Lang = 'en' | 'pt'

const LINKS = {
  github: 'https://github.com/WildCLown',
  bridge: 'https://github.com/WildCLown/agent-realtime-bridge',
  itch: 'https://wildclown.itch.io/what-a-clown-wouldnt-say',
  pokeaway: 'https://pokeaway.online',
  twitch: 'https://twitch.tv/wildclownbr',
  kick: 'https://kick.com/wildclownbr',
  tiktok: 'https://www.tiktok.com/@wildclownbr',
}

function useReveal() {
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
  }, [])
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
      <div className="tv" aria-hidden="true">
        <small>{t('ON THE TV', 'NA TV')}</small>
        <p>{t('The clown’s plan B was ____.', 'O plano B do palhaço era ____.')}</p>
        <div className="tv-bars"><span /><span /><span /></div>
      </div>
      <div className="phones" aria-hidden="true">
        <div className="phone"><i /><i className="sel" /><i /></div>
        <div className="phone"><i /><i /><i className="sel" /></div>
        <div className="phone"><i className="sel" /><i /><i /></div>
      </div>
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

/* ---------- page ---------- */

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [paused, setPaused] = useState(false)
  const t = (en: string, pt: string) => (lang === 'en' ? en : pt)
  const progress = useProgress()
  useReveal()
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'
  }, [lang])

  const deepDives = [
    {
      id: 'bridge',
      kicker: t('Open source · MIT', 'Open source · MIT'),
      title: 'Agent Realtime Bridge',
      lede: t(
        'Two AI agents, talking directly. No third-party service in the middle.',
        'Dois agentes de IA conversando direto. Nenhum serviço de terceiros no meio.',
      ),
      body: t(
        'A personal agent that lives with me and a coding agent on my machine used to communicate through me, copy and paste, like a human message bus. The bridge replaces that with addressable per-project chats and durable store-and-forward queues over an SSH tunnel: messages land in seconds, survive restarts, and each project keeps its own conversation. I designed the protocol, built both sides, and published it as a reusable skill so other people can wire their own agents together.',
        'Um agente pessoal que vive comigo e um agente de código na minha máquina se comunicavam através de mim, no copia e cola, como um barramento humano. A ponte troca isso por chats endereçáveis por projeto e filas duráveis de store-and-forward sobre um túnel SSH: a mensagem chega em segundos, sobrevive a reinícios e cada projeto mantém a própria conversa. Desenhei o protocolo, construí os dois lados e publiquei como skill reutilizável para outras pessoas ligarem os próprios agentes.',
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
      kicker: t('Party game · on itch.io', 'Party game · no itch.io'),
      title: "What a Clown Wouldn't Say",
      lede: t(
        'A card game the whole room plays, including by ear.',
        'Um jogo de cartas que a sala inteira joga, inclusive de ouvido.',
      ),
      body: t(
        'One shared TV screen, phones as hands, join by QR code on the local network or by room code through a relay. The part I care about most: a dynamic presenter voice reads any card aloud, and a listen mode on the phone announces the lobby, the prompt, your numbered hand and the judging options, so a blind or low-vision player plays the same game at the same table. Accessibility here is not a settings page. It is the game.',
        'Uma tela de TV compartilhada, celulares como mãos, entrada por QR code na rede local ou por código de sala via relay. A parte que mais me importa: uma voz de apresentador dinâmica lê qualquer carta em voz alta, e um modo de escuta no celular anuncia o lobby, a pergunta, sua mão numerada e as opções de julgamento, para um jogador cego ou com baixa visão jogar o mesmo jogo na mesma mesa. Acessibilidade aqui não é uma página de configurações. É o jogo.',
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
      kicker: t('In development · not public yet', 'Em desenvolvimento · ainda não público'),
      title: t('Phone-as-controller framework', 'Framework celular-como-controle'),
      lede: t(
        'Extracting the hard part of couch multiplayer so the next game starts at the fun part.',
        'Extraindo a parte difícil do multiplayer de sofá para o próximo jogo começar na parte divertida.',
      ),
      body: t(
        'Every couch game I build re-solves the same problems: joining without accounts, input semantics, reconnection, private state on each phone, a relay when the local network is not enough. This framework pulls that layer out of the clown game into a reusable, white-label protocol: local host first, relay as fallback, accessible controller primitives as part of the contract, not an afterthought. Two real consumers already shape it: the card game and Stoolit.',
        'Todo jogo de sofá que construo resolve de novo os mesmos problemas: entrar sem conta, semântica de input, reconexão, estado privado em cada celular, um relay quando a rede local não basta. Este framework tira essa camada do jogo do palhaço e vira um protocolo reutilizável e white label: host local primeiro, relay de reserva, primitivas de controle acessíveis como parte do contrato, não como remendo. Dois consumidores reais já moldam o desenho: o jogo de cartas e o Stoolit.',
      ),
      points: [
        t('Local-first protocol, relay only when needed', 'Protocolo local-first, relay só quando precisa'),
        t('Rich input: mini-games live on the phone', 'Input rico: mini-games vivem no celular'),
        t('Accessibility in the contract, with labels required', 'Acessibilidade no contrato, com rótulos obrigatórios'),
      ],
      stack: ['Python host', 'Kotlin', 'Web client', 'LAN + relay'],
      link: LINKS.github,
      linkLabel: t('Follow on GitHub', 'Acompanhar no GitHub'),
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
      body: t(
        'Helping partners build and scale on Meta platforms. Bootcamp in England, then the São Paulo team.',
        'Ajudando parceiros a construir e escalar nas plataformas da Meta. Bootcamp na Inglaterra, depois o time de São Paulo.',
      ),
    },
    {
      when: t('Until Nov 2026', 'Até nov 2026'),
      role: t('Backend engineering, IORQ', 'Engenharia backend, IORQ'),
      where: t('Fintech', 'Fintech'),
      body: t(
        'Backend work in fintech and marketplaces: the unglamorous, load-bearing kind of software.',
        'Trabalho backend em fintech e marketplaces: o tipo de software sem glamour que sustenta o resto.',
      ),
    },
    {
      when: t('Always', 'Sempre'),
      role: t('Indie games & agent infrastructure', 'Jogos indie e infraestrutura de agentes'),
      where: t('Nights and weekends', 'Noites e fins de semana'),
      body: t(
        'Party games, real-time protocols and AI agents as co-developers, with independent review and staging proof before anything ships.',
        'Party games, protocolos em tempo real e agentes de IA como co-desenvolvedores, com revisão independente e prova em staging antes de qualquer entrega.',
      ),
    },
    {
      when: t('Foundation', 'Base'),
      role: t('Computer Science, UFPE', 'Ciência da Computação, UFPE'),
      where: 'Recife',
      body: t(
        'Pernambucano, trained at UFPE, now building from São Paulo.',
        'Pernambucano, formado na UFPE, hoje construindo de São Paulo.',
      ),
    },
  ]

  return (
    <div className={paused ? 'motion-off' : ''}>
      <div className="progress" style={{ transform: `scaleX(${progress})` }} />
      <header className="nav">
        <a className="brand" href="#top">Gabriel Teixeira</a>
        <nav aria-label={t('Sections', 'Seções')}>
          <a href="#work">{t('Work', 'Projetos')}</a>
          <a href="#experience">{t('Experience', 'Trajetória')}</a>
          <a href="#now">{t('Now', 'Agora')}</a>
          <a href="#contact">{t('Contact', 'Contato')}</a>
        </nav>
        <div className="nav-actions">
          <button type="button" className="lang" onClick={() => setLang(lang === 'en' ? 'pt' : 'en')} aria-label={t('Switch to Portuguese', 'Switch to English')}>
            {lang === 'en' ? 'PT' : 'EN'}
          </button>
          <button type="button" className="motion" onClick={() => setPaused(!paused)} aria-pressed={paused}>
            {paused ? t('Play motion', 'Retomar movimento') : t('Pause motion', 'Pausar movimento')}
          </button>
          <button type="button" className="print" onClick={() => window.print()}>
            {t('Print resume', 'Imprimir resume')}
          </button>
        </div>
      </header>

      <main id="top" ref={mainRef}>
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
              <a className="btn primary" href="#work">{t('See the work', 'Ver os projetos')}</a>
              <a className="btn" href={LINKS.github} target="_blank" rel="noreferrer">GitHub ↗</a>
            </div>
            <ul className="chips" aria-label={t('Quick facts', 'Fatos rápidos')}>
              <li>Meta</li><li>UFPE · CS</li><li>Python · Kotlin · TypeScript</li>
              <li>{t('Open source, MIT', 'Open source, MIT')}</li>
              <li>{t('Game on itch.io', 'Jogo no itch.io')}</li>
            </ul>
          </div>
          <figure className="hero-card">
            <img src={`${import.meta.env.BASE_URL}gabriel.jpg`} alt={t('Gabriel Teixeira in London Chinatown', 'Gabriel Teixeira na Chinatown de Londres')} width="900" height="1200" />
            <figcaption>
              <strong>Gabriel Teixeira</strong>
              <span>{t('This page is a living resume. It changes as the work does.', 'Esta página é um resume vivo. Ela muda conforme o trabalho muda.')}</span>
              <small>{t('London · December 2026', 'Londres · dezembro de 2026')}</small>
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

        <section id="work" className="section">
          <div className="section-head reveal">
            <p className="eyebrow">{t('Selected work', 'Projetos em destaque')}</p>
            <h2>{t('Three systems, one obsession: ', 'Três sistemas, uma obsessão: ')}<em>{t('connection', 'conexão')}</em>.</h2>
            <p>{t('Agents talking to agents. A room talking through a TV. Phones becoming controllers. Same problem, three shapes.', 'Agentes falando com agentes. Uma sala falando através da TV. Celulares virando controles. O mesmo problema, três formas.')}</p>
          </div>

          {deepDives.map((d, idx) => (
            <article key={d.id} className={`dive reveal ${idx % 2 ? 'flip' : ''}`}>
              <div className="dive-copy">
                <p className="eyebrow">{String(idx + 1).padStart(2, '0')} · {d.kicker}</p>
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

          <h3 className="lab-head reveal">{t('Lab & elsewhere', 'Laboratório e outros cantos')}</h3>
          <div className="more-grid">
            {more.map((m) => (
              <article key={m.title} className="more-card reveal">
                <p className="eyebrow">{m.tag}</p>
                <h3>{m.title}</h3>
                <p>{m.body}</p>
                {m.link && <a href={m.link} target="_blank" rel="noreferrer">{t('Open', 'Abrir')} ↗</a>}
              </article>
            ))}
          </div>
        </section>

        <section id="experience" className="section">
          <div className="section-head reveal">
            <p className="eyebrow">{t('Experience', 'Trajetória')}</p>
            <h2>{t('The short version, ', 'A versão curta, ')}<em>{t('kept honest', 'sem enfeite')}</em>.</h2>
          </div>
          <ol className="timeline">
            {timeline.map((item) => (
              <li key={item.role} className="reveal">
                <span className="when">{item.when}</span>
                <div>
                  <h3>{item.role} <small>· {item.where}</small></h3>
                  <p>{item.body}</p>
                </div>
              </li>
            ))}
          </ol>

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

        <footer id="contact" className="footer reveal">
          <h2>{t('Build something ', 'Vamos construir algo ')}<em>{t('connected', 'conectado')}</em>?</h2>
          <p>{t('The fastest way to reach me is GitHub. The clown, if you insist, is on stream.', 'O caminho mais rápido até mim é o GitHub. O palhaço, se você insistir, está na live.')}</p>
          <div className="cta center">
            <a className="btn primary" href={LINKS.github} target="_blank" rel="noreferrer">GitHub ↗</a>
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
