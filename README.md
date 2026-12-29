# Margem

Biblioteca pessoal em português, com estante, busca, filtros, capas e curadoria. Funciona como um site estático sem conta no ChatGPT.

## Uso

Abra [Margem](https://paulociano.github.io/margem/), selecione **Importar estante** e escolha o arquivo JSON privado do Margem. Também é possível começar adicionando livros. Em telas pequenas, o ícone de envio importa e o de download exporta.

O acervo fica no IndexedDB deste navegador, no domínio da página. Outras páginas da mesma origem podem ter acesso ao armazenamento. Use um perfil de navegador privado seu, fora do modo anônimo. A biblioteca não é sincronizada entre dispositivos. Para trocar de dispositivo, exporte a versão mais recente e importe no destino. A importação substitui o acervo local após confirmação. Exporte antes de limpar dados do site.

Não publique o arquivo de backup no GitHub. A importação é processada no navegador. Capas adicionadas por URL são carregadas do endereço informado ao exibi-las.

## Desenvolvimento

Use Node.js 22 e npm. Execute `npm install` e `npm run build` após editar app.tsx ou storage.ts. Versione também o app.js gerado. Para testar, rode `python3 -m http.server 8080 --bind 127.0.0.1` no diretório e abra http://127.0.0.1:8080/. O navegador mantém dados locais separados do site publicado.

No GitHub Pages, a origem é a raiz da branch main. As dependências compiladas estão documentadas em THIRD-PARTY.txt.
