# Paleta e botões

Documento de referência do sistema visual do Dialo Game. Os valores vivem em
`src/index.css`; aqui está o porquê de cada um e os números que sustentam as
escolhas.

## Como a paleta é organizada

Duas camadas, e a regra é simples: **componente usa a camada semântica, nunca a
primitiva.**

```
primitiva            semântica                 uso
--c-blue        →    --action-game             preenchimento do botão de jogo
--c-blue-deep   →    --action-game-edge        borda/sombra do botão de jogo
--c-orange      →    --action-primary          ação de destaque da tela
--c-mint        →    --surface-page            fundo das páginas
--c-white       →    --surface-card            fundo de cartão, botão de controle
--c-ink         →    --text-strong             todo texto e ícone
--c-grey        →    --text-muted              borda do estado desabilitado
--c-grey-soft   →    --surface-muted           preenchimento desabilitado
--c-green       →    --feedback-correct        acerto
--c-red         →    --feedback-wrong          erro
```

Trocar um tom é uma linha na camada primitiva. Nenhum componente precisa saber
que o azul é `#6dbae8`.

## Os tons

| Token | Hex | Papel |
| --- | --- | --- |
| `--c-mint` | `#c1ffa1` | Fundo das páginas. Verde claro, cansa menos que branco puro numa tela usada por criança. |
| `--c-white` | `#ffffff` | Cartões, botões de controle, superfície neutra. |
| `--c-blue` | `#6dbae8` | Preenchimento do botão de jogo. |
| `--c-blue-deep` | `#2f7fb5` | Borda e sombra do botão de jogo. Dá o relevo sem depender de cinza. |
| `--c-orange` | `#ff9500` | Ação primária e estrelas de progresso. |
| `--c-green` | `#52e800` | Acerto e nó concluído na trilha. |
| `--c-green-deep` | `#1a7f37` | Fundo da etiqueta de acertos, que leva texto branco. |
| `--c-pink` | `#ff67fe` | Reserva, hoje só no tema Tailwind. |
| `--c-ink` | `#213547` | Texto, ícones, borda de controle, anel de foco. |
| `--c-red` | `#a4161a` | Erro. |
| `--c-grey` | `#6b7280` | Texto secundário, borda desabilitada. |
| `--c-grey-soft` | `#e7e7e7` | Preenchimento desabilitado e nó bloqueado. |

Os nomes `--infantil-1` a `--infantil-6` continuam existindo como **alias** para
os tons acima. Código antigo segue funcionando; código novo usa o nome
semântico.

## Contraste (WCAG AA)

Medido, não estimado. O teste `src/utils/contrast.test.ts` recalcula tudo a cada
`npm test` e falha se algum par cair abaixo do mínimo — inclusive resolvendo a
cadeia de `var()` entre as duas camadas.

### Texto sobre preenchimento (mínimo 4.5:1)

| Fundo | `--text-strong` | Situação |
| --- | --- | --- |
| `#6dbae8` azul | 5.91 | passa |
| `#ff9500` laranja | 5.74 | passa |
| `#c1ffa1` verde claro | 10.86 | passa |
| `#52e800` verde | 7.75 | passa |
| `#ff67fe` rosa | 5.18 | passa |
| `#ffffff` branco | 12.61 | passa |
| `#e7e7e7` desabilitado | 10.20 | passa |

### Por que o texto nunca é branco

Branco sobre qualquer pastel da paleta reprova:

| Fundo | Branco | Resultado |
| --- | --- | --- |
| `#6dbae8` | 2.13 | reprova |
| `#ff9500` | 2.20 | reprova |
| `#c1ffa1` | 1.16 | reprova |
| `#52e800` | 1.63 | reprova |
| `#ff67fe` | 2.44 | reprova |

Por isso a regra é absoluta: **texto sobre superfície colorida é sempre
`--text-strong`**. É a decisão que mais economiza retrabalho neste projeto.

A única exceção são as **etiquetas pequenas** de acertos e erros na tela de
conclusão. Numa etiqueta de 12px, texto escuro sobre verde claro fica difícil de
ler no tamanho real, então ela inverte: fundo escuro (`--feedback-correct-badge`,
`--feedback-wrong-badge`) e texto branco (`--text-on-badge`). Por isso existem os
tons `-deep` — branco sobre `--c-green` daria 1.63:1, mas sobre `--c-green-deep`
dá 5.08:1. O teste de contraste cobre esse par também.

### Outros pares verificados

| Par | Razão | Mínimo |
| --- | --- | --- |
| Erro `#a4161a` sobre cartão | 7.75 | 4.5 |
| Erro `#a4161a` sobre página | 6.68 | 4.5 |
| Etiqueta de acerto `#1a7f37` com branco | 5.08 | 4.5 |
| Etiqueta de erro `#a4161a` com branco | 6.22 | 4.5 |
| Foco `#213547` sobre cartão | 12.61 | 3.0 |
| Foco `#213547` sobre página | 10.86 | 3.0 |
| Borda de controle sobre página | 10.86 | 3.0 |

## Os dois estilos de botão

O app tem duas intenções diferentes, e misturá-las era o que deixava a interface
inconsistente: botões de resposta e botões de navegação tinham a mesma cara.

### `.btn-game` — a criança responde

Cor cheia, canto arredondado de 1rem, relevo de 0.3rem na cor da borda. O
relevo é a affordance: o botão parece apertável, e ao clicar ele afunda 2px com
a sombra encurtando junto.

Usado em: grade de símbolos, opções de figura, sílabas (montar e completar).

### `.btn-control` — a criança navega

Pastilha, fundo branco, borda forte de 2px na cor do texto, sombra suave. Não
compete com o conteúdo da atividade.

Usado em: voltar, reiniciar, ouvir, início, trilha, login.

### `.btn-primary` — a ação de destaque

Laranja, pastilha. **Uma por tela.** Na capa é "VAMOS APRENDER?"; na home do
módulo é "INICIAR MÓDULO"; no login é o submit. Se todas as ações gritam,
nenhuma chama.

### Modificadores

- `.btn--icon` — círculo de 44px, sem padding horizontal. Para botões que só
  têm ícone.
- `.btn-game--correct` — verde de acerto, mantendo o relevo.

### Estados

| Estado | Jogo | Controle |
| --- | --- | --- |
| Normal | azul, relevo de 0.3rem | branco, borda escura, sombra suave |
| Hover | azul mais claro (7.01:1) | cinza claro, sombra maior |
| Active | afunda 2px | afunda 1px |
| Foco | anel de 3px `--focus-ring` com offset 3px | igual |
| Desabilitado | cinza, borda cinza, sem relevo | igual |
| Acerto | verde, relevo mantido | — |

## Alvos de toque

Mínimo de **44px** (`--target-min`) em todo botão, incluindo os de ícone. O
teste de acessibilidade roda axe nas telas principais; a auditoria manual mediu
altura e contraste de cada botão em 7 telas e não achou violação.

## Ao adicionar um botão

1. Escolha a intenção: resposta → `variant="game"`; navegação →
   `variant="control"`; ação principal da tela → `variant="primary"`.
2. Use o componente `Button` (`src/components/Button`), não um `<button>` solto.
   Ele já aplica o anel de foco, o som de clique e o alvo de toque.
3. Se precisar de uma cor nova, adicione na camada primitiva **e** na semântica,
   e inclua o par no `contrast.test.ts`.
