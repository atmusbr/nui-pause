# Refinamento visual do pause

## Direção
Preservar a composição atual, navegação inferior, cor dinâmica e cards translúcidos. Refinar proporções, alinhamentos e legibilidade, sem retomar a proposta anterior de menu lateral.

## Convenções aplicadas
- Home: espaçamento de 1rem entre blocos; card de informações com padding de 1.5rem; cards menores com padding de 1rem.
- Cabeçalhos: altura de 4rem, ícones de 1.25rem, título semibold e saldo com números tabulares.
- Navegação: botões quadrados de 2.5rem, alvos iguais e indicação discreta da página ativa.
- Dialogs: mesma margem no cabeçalho e rodapé, título semibold, fechamento com alvo maior e botão de confirmação com altura mínima de 3rem.
- Inputs de Dialog seguem o componente do EMS/painel, com label interna e borda de foco do tema.
- Experiências: cabeçalho, níveis sem compressão e XP mais legível; listas continuam roláveis.
- Imagens de caixas/premium ausentes recebem fallback com ícones existentes. Não substituir por uma imagem de outro produto.
- Preservar o zoom original de abertura/fechamento: escala de 0 a 1 em 0.5s, com a curva elástica existente. Respeitar a preferência de movimento reduzido.

## Escopo preservado
Preços, compras, callbacks, permissões, contratos Lua e dados permanecem os mesmos. O resgate de código continua na home e abre um modal. A personalização de mira fica para outra etapa.
