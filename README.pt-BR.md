# osu! crop

[English](./README.md) · **Português**

Recorte seu avatar ou a capa do perfil no próprio osu! com o Tampermonkey. A versão 4.0.0 mostra o arquivo final antes do envio, inclusive quando ele é um GIF animado.

**[Instalar ou atualizar o osu! crop](https://raw.githubusercontent.com/b9rnardo/osu-crop/main/osu-crop.user.js)** · [Configurações de avatar](https://osu.ppy.sh/home/account/edit#avatar)

| Avatar · 1:1 | Capa do perfil · 4:1 |
| --- | --- |
| ![Editor de avatar em tema escuro](./docs/avatar.png) | ![Editor de capa em tema claro](./docs/cover.png) |

## Instalação

1. Instale o [Tampermonkey](https://www.tampermonkey.net/) no navegador.
2. Abra o [userscript](https://raw.githubusercontent.com/b9rnardo/osu-crop/main/osu-crop.user.js) e confirme a instalação ou atualização na extensão.
3. Recarregue a página do osu! e selecione uma imagem para abrir o editor.

Se o navegador exibir o código, copie o arquivo inteiro para o editor do Tampermonkey e salve. Mantenha uma única instalação ativa. A fonte IBM Plex Mono e as bibliotecas de GIF já estão incluídas.

## Uso

- **Avatar** — abra [configurações da conta](https://osu.ppy.sh/home/account/edit#avatar). Selecione a imagem ou solte-a na área do avatar.
- **Capa** — abra seu perfil, clique no lápis da capa e use o botão de imagem personalizada ou solte o arquivo no painel. O osu! exige osu!supporter ativo para enviar uma capa personalizada. O script respeita campos desabilitados e não interfere nas capas predefinidas.
- **Recorte** — arraste a imagem dentro da moldura fixa. Use a roda ou a barra para o zoom. Com a área em foco, use as setas para mover um pixel de saída ou Shift + seta para mover dez. Os botões giram 90° e espelham nos eixos da tela. Use **reset** para recomeçar.
- **Confirmação** — **preview** gera o arquivo localmente. Confira a animação, dimensões, formato, quantidade de quadros e bytes. **edit** volta ao ajuste. **upload** entrega o resultado ao carregador do site, que controla confirmações adicionais e mensagens do servidor. **cancel** ou Esc descarta a sessão, inclusive durante a codificação.

A interface mantém os rótulos em inglês da versão anterior. O tema segue a preferência inicial do sistema e pode ser alternado no topo. Em telas estreitas, a exibição responsiva do próprio perfil pode ocultar parte das bordas da capa.

## Limites verificados no osu-web

Referência consultada em 20/12/2026, revisão [6775bf1](https://github.com/ppy/osu-web/commit/6775bf17636a5268f0658c67d5908105563d3953). Os valores em **bytes decimais** abaixo são condições para evitar o redesenho pelo servidor.

| Destino | Proporção exata | Dimensões máximas | Maior tamanho sem redesenho | Campo do site |
| --- | --- | --- | --- | --- |
| [Avatar](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Libraries/User/AvatarHelper.php#L27) | 1:1 | 256 × 256 | 99.999 bytes | `avatar_file` |
| [Capa do perfil](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Libraries/User/Cover.php#L15-L16) | 4:1 | 2000 × 500 | 3.999.999 bytes | `cover_file` |

- O [ImageProcessor](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Libraries/ImageProcessor.php) aceita **GIF, JPEG e PNG**. Sua validação inicial admite até 10.000.000 bytes e 5000 × 5000 px por imagem. O editor aplica esses limites também à seleção local e pode converter WebP estático. APNG e WebP animado precisam ser convertidos para GIF antes da edição.
- [O teste de tamanho é estrito](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Libraries/ImageProcessor.php#L100-L126). A igualdade em 100.000 ou 4.000.000 bytes já aciona o processamento. Dimensões menores servem se a proporção for exata. Fora dessas condições, [o caminho de reamostragem](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Libraries/ImageProcessor.php#L128-L183) pode centralizar, redimensionar e gravar em PNG ou JPEG, perdendo a animação. O servidor ainda trata EXIF de JPEG.
- A [wiki do osu!supporter](https://osu.ppy.sh/wiki/en/osu%21supporter#profile-cover) recomenda 2400 × 640. O [texto do editor do site](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/resources/lang/en/users.php#L262) indica 2000 × 500. Usamos 4:1 porque o [modelo de usuário](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Models/User.php#L2170-L2181) passa os limites da classe Cover ao [Uploader](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Libraries/Uploader.php#L32-L45). A [verificação de assinatura](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Http/Controllers/AccountController.php#L78-L103) ocorre no servidor.

## Processamento e integração

O mesmo cálculo geométrico orienta a imagem na tela e a renderização em canvas. O editor evita ampliar imagens pequenas desnecessariamente. Para imagens estáticas, tenta PNG, depois JPEG para imagens opacas. Reduz a resolução se precisar preservar transparência.

Para GIF na proporção e nos limites corretos, sem edição, o arquivo original é reaproveitado byte a byte. Nos demais casos, o editor recompõe os quadros parciais, aplica transparência e descarte, preserva o loop e tenta reduzir as paletas e a resolução antes de agrupar quadros. Em animações opacas pode gravar somente as regiões alteradas. Ao agrupar, soma os tempos e considera a convenção de 100 ms para intervalos de 0 ou 10 ms em navegadores. A reprodução de intervalos muito curtos depende do cliente. GIF tem transparência binária e até 256 cores por paleta. Recortar uma região sem movimento pode deixar a animação visualmente parada.

O limite local de 3000 quadros ajuda a controlar o custo da codificação. Animações grandes podem demorar ou consumir bastante memória. Se o resultado não couber, o editor informa o erro e bloqueia o envio. Não há conversão silenciosa de GIF para imagem estática.

O `@match` cobre o domínio do osu! para suportar a navegação Turbo. A captura de seleção e de arquivos soltos é restrita aos controles de [avatar](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/resources/js/core/account-edit-avatar.ts) e [capa](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/resources/js/profile-page/cover-uploader.tsx). Ao soltar vários arquivos, usa o primeiro. O script devolve um único evento de alteração ao campo original e deixa as [rotas de envio](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/routes/web.php#L228-L236) sob controle do site. Não usa serviços externos para processar imagens.

## Desenvolvimento e testes

Edite [src](./src). O [build](./build.js) gera o arquivo instalável, inclui os avisos de licença e ajusta o leitor omggif fixado no lockfile para rejeitar fluxos de pixels inválidos e limpar os parâmetros de controle entre quadros.

```sh
npm ci
npx playwright install chromium
npm test
npm run build
```

Use Node 22 ou compatível. Se o Chrome já estiver instalado, é possível pular o download do Chromium e executar `CHROME=1 npm test`. O comando de teste recompila o userscript e grava capturas em `test-results/`.

Os [testes de navegador](./tests/browser.test.js) usam Playwright, páginas sintéticas em `crop.invalid`, jQuery e Blueimp File Upload 9.34.0. O teste inspeciona os arquivos multipart e simula as respostas HTTP. Os [testes unitários](./tests/core.test.js) cobrem limites, geometria e tempos. Nenhum teste autentica uma conta, instala a extensão ou valida uma resposta de produção.
