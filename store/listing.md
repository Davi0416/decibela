# Listagem na Chrome Web Store

Textos para copiar no painel de desenvolvedor da Chrome Web Store, em cada aba indicada.

## Aba "Pacote"

Envie `dist/decibela-2.0.0.zip`.

## Aba "Detalhes da página"

**Nome:** Decibela (vem do manifest)

**Resumo** (vem do manifest, até 132 caracteres):

> O volume certo para cada site: lembrado e aplicado sozinho, de mudo a 200%.

**Descrição:**

> O Decibela lembra o volume de cada site e aplica sozinho sempre que você volta, mesmo depois de fechar o navegador. Ajuste o YouTube para 60%, deixe aquele site barulhento no mudo ou amplifique um vídeo baixo até 200%, uma vez só.
>
> COMO AJUSTAR
> • Pelo popup: slider, botões rápidos (Mudo, 50, 100, 150, 200) ou rolando o mouse em cima dele
> • Na página: Alt+Shift + rolar o mouse
> • Pelo teclado: Alt+Shift+↑ e Alt+Shift+↓ (dá para trocar em chrome://extensions/shortcuts)
>
> O volume de cada aba aparece no ícone da extensão, e o popup acompanha o tema claro ou escuro do sistema.
>
> FUNCIONA ATÉ EM CHAMADAS
> No Google Meet e em outros sites que tocam áudio ao vivo, dá para abaixar as vozes da chamada sem mexer no volume do computador. Nesses sites o navegador só permite abaixar, então o limite é 100%, e o popup avisa.
>
> PRIVACIDADE
> O Decibela não coleta, não envia e não vende nenhum dado. Os volumes ficam salvos no próprio Chrome. Sem anúncios e sem rastreamento.
>
> Código aberto: https://github.com/Davi0416/decibela

**Categoria:** Ferramentas

**Idioma:** Português (Brasil)

**Imagens:**
- Ícone da loja (128×128): `src/icons/128.png`
- Capturas de tela (1280×800): `store/screenshot-1.png`, `store/screenshot-2.png`, `store/screenshot-3.png`
- Bloco promocional pequeno (440×280): `store/promo-440x280.png`

## Aba "Práticas de privacidade"

**Descrição do propósito único:**

> Controlar e lembrar o volume do áudio de cada site, aplicando o volume salvo automaticamente quando o site é aberto.

**Justificativa da permissão `activeTab`:**

> Lê o endereço da aba atual quando o usuário abre o popup ou usa um atalho de teclado, para saber de qual site é o volume que está sendo ajustado.

**Justificativa da permissão `storage`:**

> Guarda o volume escolhido para cada site (nome do site e número), para aplicá-lo de novo quando o site for aberto.

**Justificativa da permissão de host (script de conteúdo em todos os sites):**

> O volume salvo precisa ser aplicado automaticamente em qualquer site que o usuário abrir, sem clicar na extensão. Para isso, o script de conteúdo roda nas páginas e ajusta o volume dos players de áudio e vídeo. Ele também recebe o atalho Alt+Shift + rolar o mouse na página. O script não lê, guarda nem envia o conteúdo das páginas.

**Você está usando código remoto?** Não.

**Uso de dados:** não marque nenhuma categoria. O Decibela não coleta dados do usuário.

**Certificações:** marque as três (não vende dados a terceiros, não usa nem transfere dados para fins não relacionados ao propósito único, não usa dados para avaliar crédito ou conceder empréstimos).

**URL da política de privacidade:**

> https://github.com/Davi0416/decibela/blob/master/PRIVACY.md
