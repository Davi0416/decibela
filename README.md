# Decibela

O volume certo para cada site. O Decibela lembra o volume de cada site, mesmo depois de fechar a aba ou o navegador, e aplica sozinho quando o site é aberto de novo. Vai do mudo a 200%.

<div align="center">

![O volume certo para cada site](store/screenshot-1.png)

![Do mudo a 200%](store/screenshot-2.png)

![Funciona até em chamadas](store/screenshot-3.png)

</div>

## Como usar

- **Popup:** slider, botões rápidos (Mudo, 50, 100, 150, 200) ou rolando o mouse em cima dele.
- **Na página:** `Alt+Shift` + rolar o mouse.
- **Teclado:** `Alt+Shift+↑` e `Alt+Shift+↓`. Dá para trocar em `chrome://extensions/shortcuts`.

O volume de cada aba aparece no ícone da extensão quando não está em 100.

## Como funciona

Os níveis de volume são exponenciais: 50 é um ganho de 0,25, 100 é um ganho de 1 e 200 é um ganho de 4. A extensão passa os players de áudio e vídeo da página, e o som feito com a Web Audio API, por um filtro de ganho.

Alguns áudios não podem passar por esse filtro, como as chamadas do Google Meet ou áudio carregado de outro domínio sem CORS. Esses só podem ser abaixados pelo volume do próprio player, então nesses sites o limite é 100%, e o popup avisa. Até o navegador permitir que a página toque áudio, normalmente depois do primeiro clique ou tecla na página, o volume fica no normal.

## Compatibilidade

Usa o Manifest V3 e funciona em navegadores baseados no Chromium, como Google Chrome, Microsoft Edge e Brave.

## Instalar

1. **[Baixe o `decibela.zip`](https://github.com/Davi0416/decibela/releases/latest/download/decibela.zip)**.
2. Abra a página de extensões do navegador, `chrome://extensions` (no Edge, `edge://extensions`; no Brave, `brave://extensions`), e ligue o **Modo do desenvolvedor**.
3. Arraste o `decibela.zip` para cima da página.

Pronto. Depois de instalado, o `.zip` pode ser apagado. O navegador pode mostrar um aviso sobre extensões no modo do desenvolvedor ao abrir, é só fechar.

Se arrastar o `.zip` não funcionar no seu navegador, extraia o `.zip` numa pasta que você não vá apagar, como `Documentos\Decibela`, clique em **Carregar sem compactação** e escolha essa pasta. Nesse caso a pasta precisa continuar lá.

Para atualizar, arraste o `decibela.zip` novo para a página de extensões, sem remover a versão antiga. Os volumes salvos continuam. Remover a extensão apaga os volumes salvos.

### Pelo código

```
git clone https://github.com/Davi0416/decibela.git
```

Na página de extensões, com o modo do desenvolvedor ligado, clique em **Carregar sem compactação** e escolha a pasta `src`.

## Privacidade

O Decibela não coleta, não envia e não vende nenhum dado. Veja a [política de privacidade](PRIVACY.md).

## Créditos e licença

Baseado no [Tab Volume](https://github.com/RedKenrok/Browser-TabVolume), de Ron Dekker. O ícone de alto-falante é baseado no [Material Icons](https://github.com/google/material-design-icons), do Google, sob a licença Apache 2.0.

[Licença ISC](LICENSE)
