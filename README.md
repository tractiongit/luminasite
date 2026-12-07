# Lúmina — landing page

Site estático da Lúmina Odontologia e Bem-estar.

- Site: https://luminaodonto.com.br/
- Repositório: https://github.com/tractiongit/luminasite
- Checkout: `D:\Antigravity\LuminaSite`
- Materiais: `C:\Users\User\Documents\TRT - Lumina`

## Estrutura

`index.html` na raiz é a página atual, com CSS inline. `assets/` contém imagens e fontes; `script.js` contém o comportamento. `tailwind.css` e `styles.css` são auxiliares e não devem substituir cegamente o CSS inline. Consulte AGENTS.md antes de editar.

Scripts de download/localização, original_index.html e clone_backup são históricos. Não é necessário refazer o clone para atualizar textos ou fotos.

## Visualização

Execute nesta pasta:

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

Abra http://127.0.0.1:8080/ e confira a seção alterada em desktop e celular.

## Publicação

Confirmado por prints do Cloudflare em 2026-09-18: projeto Cloudflare Pages `luminasite`, conectado a `tractiongit/luminasite`, com branch de produção `main` e deploys automáticos habilitados. O domínio `luminaodonto.com.br` aponta para `luminasite.pages.dev`.

Push na branch `main` dispara a publicação automática. Edição local não publica; após push, conferir o sucesso do deploy e validar o conteúdo em https://luminaodonto.com.br/.

## Outra versão

`D:\Antigravity\Lumina` está ligado a iankokubun-to/lumina-odonto e contém alterações locais. Não usar como destino desta atualização.
