import { Link } from 'react-router-dom';
import { TiLockClosed, TiMediaPlay, TiTick } from 'react-icons/ti';
import type { Module } from '../../api/types';
import './index.css';

export type TrailNodeProps = {
  module: Module;
  /** Destino do nó liberado; o nó bloqueado não navega. */
  href: string;
  /** Motivo do bloqueio, exibido em texto e no nome acessível. */
  lockedReason?: string;
  /** Falso para quem pediu menos movimento: o nó atual não pulsa. */
  pulse?: boolean;
};

/**
 * Uma única frase descreve o estado, e dela saem as duas versões: a visível
 * (caixa alta) e o `aria-label`. Manter as duas na mesma fonte evita que
 * divirjam — a WCAG 2.5.3 exige que o texto visível apareça no nome acessível,
 * e o axe reprova o nó quando os dois contam histórias diferentes.
 */
const describeMeta = (module: Module, locked: boolean, lockedReason?: string): string => {
  if (locked) return lockedReason ?? 'Conclua o módulo anterior';

  if (module.status === 'completed') {
    return `Concluído · ${module.stars} de ${module.maxStars} estrelas`;
  }
  if (module.status === 'current') {
    return `Você está aqui · ${module.requiredCompleted} de ${module.requiredTotal} atividades concluídas · ${module.stars} de ${module.maxStars} estrelas`;
  }
  return 'Disponível';
};

/**
 * Nó de módulo da trilha. O estado é identificado primeiro pela cor e pelo
 * ícone, para a criança que ainda não lê saber onde está; o texto curto e o
 * `aria-label` completo são o complemento de quem lê e do leitor de tela.
 */
const TrailNode = ({
  module,
  href,
  lockedReason,
  pulse = false,
}: TrailNodeProps) => {
  const locked = !module.isUnlocked || module.status === 'locked';
  const meta = describeMeta(module, locked, lockedReason);
  // Front e API sobem separados: uma API anterior a estes campos mandaria
  // `undefined` e o `trim()` derrubaria a trilha inteira.
  const concept = (module.concept ?? '').trim();
  const description = (module.description ?? '').trim();

  // O assunto do módulo é o que diz do que a trilha trata: `concept` nomeia a
  // habilidade e `description` a explica. Sem isso o nó só repetia o título.
  const label = [
    `Módulo ${module.order}: ${module.title}.`,
    concept && `${concept}.`,
    description && (/[.!?]$/.test(description) ? description : `${description}.`),
    `${meta}.`,
    locked ? 'Bloqueado.' : 'Abrir módulo.',
  ]
    .filter(Boolean)
    .join(' ');

  const className = [
    'trail-node',
    `trail-node--${locked ? 'locked' : module.status}`,
    // Só o módulo atual pulsa: nos outros estados a animação seria ruído.
    pulse && !locked && module.status === 'current' ? 'trail-node--pulse' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <span className="trail-node__icon" aria-hidden="true">
        {locked && <TiLockClosed />}
        {!locked && module.status === 'completed' && <TiTick />}
        {!locked && module.status === 'current' && <TiMediaPlay />}
      </span>

      <span className="trail-node__body">
        <span className="trail-node__title">
          {module.order}. {module.title.toUpperCase()}
        </span>{' '}

        {concept && (
          <>
            <span className="trail-node__concept">{concept.toUpperCase()}</span>{' '}
          </>
        )}

        {description && (
          <>
            <span className="trail-node__description">{description}</span>{' '}
          </>
        )}

        <span className="trail-node__meta" aria-hidden="true">
          {meta.toUpperCase()}
        </span>
      </span>
    </>
  );

  // Módulo bloqueado não vira link: o servidor recusaria o progresso com 403 e
  // a criança chegaria a uma tela que ela não pode concluir.
  if (locked) {
    return (
      <div
        className={className}
        role="group"
        aria-label={label}
        aria-disabled="true"
        data-trail-node="module"
        data-trail-module={module.slug}
        data-state={module.status}
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      className={className}
      to={href}
      aria-label={label}
      data-trail-node="module"
      data-trail-module={module.slug}
      data-state={module.status}
    >
      {content}
    </Link>
  );
};

export default TrailNode;
