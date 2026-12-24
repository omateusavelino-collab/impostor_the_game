# Impostor

Jogo de festa em português para passar o celular de mão em mão. Todo mundo recebe a mesma palavra, menos o impostor. Dê dicas, discuta, vote.

Funciona 100% offline, sem conta, sem anúncios e sem coleta de dados. Tudo fica salvo só no aparelho.

**Jogar no navegador:** `https://SEU-USUARIO.github.io/NOME-DO-REPO/` (depois de ativar o GitHub Pages)
**Baixar o APK (Android):** aba [Releases](../../releases)

## Modos

| Modo | O que muda |
|---|---|
| Clássico | O impostor não recebe a palavra. Dificuldade Fácil, Normal ou Difícil define a dica e as opções da chance final |
| Palavra parecida | O impostor recebe uma palavra próxima e acha que é civil |
| Perguntas | Todos respondem à mesma pergunta; o impostor recebeu uma quase igual (110 pares) |
| Caos | Sorteia impostores, palavras e uma regra maluca a cada rodada |
| Líder | Um jogador escolhe a palavra e modera (mínimo de 4) |

534 palavras em 17 categorias, mais categorias próprias criadas dentro do app.

## Estrutura

```
src/             O jogo (HTML, CSS, JS, dados e fontes). É aqui que se edita.
android/base/    Manifesto, classes.dex e resources.arsc do casco Android (WebView)
android/icons/   Ícones do app
tools/           Scripts de build, assinatura e ícones
version.json     Nome e código da versão
index.html       Jogo em arquivo único (gerado; usado pelo GitHub Pages)
```

## Rodar localmente

Abra `src/index.html` no navegador. Não precisa de servidor nem de instalação.

## Gerar o jogo em arquivo único

```bash
python tools/build_html.py
```

Isso reescreve o `index.html` da raiz, com as fontes embutidas.

## Gerar o APK

Requisitos: Python 3 com o pacote `cryptography`, e um JDK (para o `jarsigner`). Não precisa do Android SDK.

```bash
pip install cryptography

# 1. crie a chave uma única vez (e guarde o arquivo e a senha em lugar privado)
IMPOSTOR_KS_PASS='uma-senha-forte' python tools/make_keystore.py

# 2. gere o APK assinado em dist/
IMPOSTOR_KS_PASS='uma-senha-forte' python tools/build_apk.py
```

Para lançar uma versão nova, edite `version.json` (o nome precisa ter 5 caracteres, como `1.2.0`, e o `code` deve subir a cada versão) e rode o passo 2.

**Sobre a chave:** o Android só aceita uma atualização se o APK novo for assinado com a mesma chave do instalado. Se você perder o `keystore/impostor.p12`, terá de pedir que as pessoas desinstalem o app antes de instalar uma versão nova. A pasta `keystore/` e os arquivos `*.p12` estão no `.gitignore`. Não os publique.

## Como o APK funciona

É uma casca Android mínima (pacote `com.impostor.jogo`) que abre `assets/index.html` dentro de uma WebView, vibra pelo aparelho e bloqueia capturas de tela para proteger as palavras. O `build_apk.py` troca os arquivos do jogo, os ícones e a versão, e assina o resultado nos esquemas v1 e v2.

## Licenças

- Código: [MIT](LICENSE).
- Fontes **Big Shoulders** e **Instrument Sans**: SIL Open Font License 1.1. As licenças estão em `src/fonts/` e devem acompanhar as fontes em qualquer redistribuição. As fontes embutidas são subconjuntos (só caracteres latinos usados no app).
