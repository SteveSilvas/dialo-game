import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Trava o contraste WCAG AA da paleta. O tema é a fonte da verdade: se alguém
 * trocar uma cor ou voltar a usar texto claro sobre fundo pastel, este teste
 * aponta exatamente qual par quebrou.
 *
 * A paleta tem duas camadas (primitiva -> semântica), então a leitura resolve
 * a cadeia de `var()`. Ler só o hex literal deixaria os tokens semânticos
 * (`--surface-page`, `--action-game`) sem cobertura.
 */
const THEME_CSS = readFileSync(join(__dirname, '../index.css'), 'utf8');

const RAW_VAR = new Map<string, string>();
for (const match of THEME_CSS.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) {
  const [, name, value] = match;
  if (name && value) RAW_VAR.set(name, value.trim());
}

const resolve = (name: string, seen = new Set<string>()): string => {
  if (seen.has(name)) throw new Error(`Referência circular em ${name}`);
  seen.add(name);

  const value = RAW_VAR.get(name);
  if (!value) throw new Error(`Cor não encontrada no tema: ${name}`);

  const reference = value.match(/^var\((--[a-z0-9-]+)\)$/);
  return reference?.[1] ? resolve(reference[1], seen) : value;
};

const hexOf = (name: string): string => {
  const value = resolve(name);
  const hex = value.match(/#[0-9a-fA-F]{6}/)?.[0];
  if (!hex) throw new Error(`${name} não resolve para hex (valor: ${value})`);
  return hex;
};

const relativeLuminance = (hex: string): number => {
  const value = hex.replace('#', '');
  const linearize = (channel: number) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  const channels = [0, 2, 4].map((i) => linearize(parseInt(value.slice(i, i + 2), 16) / 255));
  const [r = 0, g = 0, b = 0] = channels;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (foreground: string, background: string): number => {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const [light, dark] = a > b ? [a, b] : [b, a];
  return (light + 0.05) / (dark + 0.05);
};

const MIN_TEXT_CONTRAST = 4.5;
const MIN_GRAPHIC_CONTRAST = 3;

describe('contraste da paleta', () => {
  it('usa texto legível sobre cada fundo pastel', () => {
    const backgrounds = [
      '--infantil-1',
      '--infantil-2',
      '--infantil-3',
      '--infantil-4',
      '--infantil-5',
      '--infantil-6',
    ];

    for (const name of backgrounds) {
      const ratio = contrast(hexOf('--text-strong'), hexOf(name));
      // Mensagem explícita para identificar o par que quebrou.
      expect({ pair: `texto sobre ${name}`, ok: ratio >= MIN_TEXT_CONTRAST }).toEqual({
        pair: `texto sobre ${name}`,
        ok: true,
      });
    }
  });

  it('mantém o texto legível nos preenchimentos do sistema de botões', () => {
    const fills = [
      '--action-game',
      '--action-game-hover',
      '--action-primary',
      '--action-primary-hover',
      '--feedback-correct',
    ];

    for (const name of fills) {
      const ratio = contrast(hexOf('--text-strong'), hexOf(name));
      expect({ pair: `texto sobre ${name}`, ok: ratio >= MIN_TEXT_CONTRAST }).toEqual({
        pair: `texto sobre ${name}`,
        ok: true,
      });
    }
  });

  it('mantém legível o texto do botão desabilitado', () => {
    const ratio = contrast(hexOf('--text-strong'), hexOf('--surface-muted'));
    expect(ratio).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });

  it('mantém as etiquetas de acerto e erro legíveis com texto branco', () => {
    // Etiqueta pequena não comporta o texto escuro com bom tamanho, então usa
    // tom escuro de fundo — o inverso do resto da paleta.
    for (const badge of ['--feedback-correct-badge', '--feedback-wrong-badge']) {
      const ratio = contrast(hexOf('--text-on-badge'), hexOf(badge));
      expect({ pair: `texto sobre ${badge}`, ok: ratio >= MIN_TEXT_CONTRAST }).toEqual({
        pair: `texto sobre ${badge}`,
        ok: true,
      });
    }
  });

  it('dá à borda de controle o mínimo gráfico sobre a página', () => {
    expect(contrast(hexOf('--action-control-edge'), hexOf('--surface-page'))).toBeGreaterThanOrEqual(
      MIN_GRAPHIC_CONTRAST,
    );
  });

  it('mantém o vermelho de erro legível sobre as duas superfícies', () => {
    for (const surface of ['--surface-card', '--surface-page']) {
      expect(
        contrast(hexOf('--feedback-wrong'), hexOf(surface)),
      ).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
    }
  });

  it('mantém o anel de foco visível sobre página e cartão', () => {
    for (const surface of ['--surface-card', '--surface-page']) {
      expect(contrast(hexOf('--focus-ring'), hexOf(surface))).toBeGreaterThanOrEqual(
        MIN_GRAPHIC_CONTRAST,
      );
    }
  });
});
