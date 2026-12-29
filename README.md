# Margem

Biblioteca pessoal em português, com estante, busca, filtros, capas e curadoria. Funciona como um site estático sem conta no ChatGPT.

## Uso

Abra [Margem](https://paulociano.github.io/margem/), selecione **Importar estante** e escolha o arquivo JSON privado do Margem. Também é possível começar adicionando livros. Em telas pequenas, o ícone de envio importa e o de download exporta.

O acervo fica no IndexedDB deste navegador, no domínio da página. Outras páginas da mesma origem podem ter acesso ao armazenamento. Use um perfil de navegador privado seu, fora do modo anônimo. A biblioteca não é sincronizada entre dispositivos. Para trocar de dispositivo, exporte a versão mais recente e importe no destino. A importação substitui o acervo local após confirmação. Exporte antes de limpar dados do site.

Não publique o arquivo de backup no GitHub. A importação é processada no navegador. Capas adicionadas por URL são carregadas do endereço informado ao exibi-las.

## Desenvolvimento

Use Node.js 22 e npm. Execute `npm install` e `npm run build` após editar app.tsx ou storage.ts. Versione também o app.js gerado. Para testar, rode `python3 -m http.server 8080 --bind 127.0.0.1` no diretório e abra http://127.0.0.1:8080/. O navegador mantém dados locais separados do site publicado.

No GitHub Pages, a origem é a raiz da branch main. As dependências compiladas estão documentadas em THIRD-PARTY.txt.

## JSON reutilizável

Cada exportação inclui os registros atuais, inclusive novas adições. O campo `img` contém o endereço HTTPS da capa ou uma string vazia. Não há imagens embutidas. Para acrescentar uma capa, abra o livro, selecione Editar livro, cole o link direto e salve. Use Exportar para baixar o novo JSON. O arquivo baixado anteriormente não é sobrescrito automaticamente.

```json
{"format":"margem-v1","books":[{"id":"livro-1","t":"Título","a":"Autoria","s":"Quero ler","img":"","n":"Observação opcional"}]}
```

Os identificadores precisam ser únicos. Estados válidos para o campo `s` são Na estante, Quero ler, Lendo, Lido, Abandonei e Sugestão. Capas externas são opcionais. Com Exibir capas ligado, o navegador solicita as imagens aos servidores de origem, que podem registrar essas requisições. Links indisponíveis dão lugar a uma capa tipográfica.
