# Margem

[**Abrir a estante**](https://paulociano.github.io/margem/) · [JSON público](https://github.com/paulociano/margem/blob/acervo/estante.json) · [Histórico](https://github.com/paulociano/margem/commits/acervo/estante.json)

O app é publicado pelo GitHub Pages na raiz de `main`. A fonte de dados é **estante.json na branch acervo**. Não mescle essa branch em main. Livros, links de capas, observações e alterações anteriores ficam públicos. Remover um livro da tela não apaga o histórico de commits.

## Ler

Abra o app em qualquer navegador conectado. A estante é buscada ao abrir, ao voltar à aba sem uma janela de edição aberta ou ao clicar em **Atualizar**. A cópia de contingência do GitHub pode demorar alguns minutos para refletir mudanças. **Exibir capas** é uma preferência local. Quando ativada, as imagens são solicitadas a servidores externos.

## Editar

1. Na conta do GitHub com escrita no repositório, crie um [token de acesso refinado](https://github.com/settings/personal-access-tokens/new?name=Margem&target_name=paulociano&contents=write). Escolha uma validade curta e **Only select repositories**, selecionando apenas **paulociano/margem**. Em **Repository permissions**, conceda **Contents → Read and write**. O GitHub também concede a leitura de metadados.
2. Abra o Margem no endereço oficial acima, selecione **Habilitar edição** e cole o token apenas no campo de autorização. Não o envie pelo chat nem o salve no código, nas observações ou no JSON. Essa permissão permite alterar os arquivos do repositório, incluindo o código. O app usa o token em memória até desconectar ou recarregar.
3. Salve as alterações. O app confirma a gravação após o GitHub aceitar o commit. Em caso de conflito, preserve seu texto, atualize a estante e reaplique a mudança. Não há fila de gravação offline.

## Biblioteca anterior

Se houver dados da versão local no navegador, **Incluir no GitHub** oferece enviar registros novos e atualizações com data mais recente, após confirmação. Abra o app em cada navegador no qual você fez alterações antigas. Exclusões locais não removem itens do GitHub. Importar um JSON segue a mesma regra. Exportar baixa o acervo atual com links de capas.

O formato é `{"format":"margem-v1","books":[]}`. Cada item tem identificador único `id`, título `t`, autoria `a`, estado `s` e endereço HTTPS da capa `img`. Os campos opcionais são `n` (observação), `source` (edição) e `date` (alteração em milissegundos desde a época Unix). O app usa a API Contents do GitHub e limita o arquivo a aproximadamente 1 MB.

## Desenvolvimento

Use Node.js 22 e npm. Execute `npm install` e `npm run build`. Versione app.js e atualize o parâmetro de versão de index.html. Teste localmente com `python3 -m http.server 8080 --bind 127.0.0.1`. A configuração aponta para o acervo real. Use um repositório próprio para testar gravações. Licenças em THIRD-PARTY.txt.
