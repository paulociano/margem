# Margem

[**Abrir a estante**](https://paulociano.github.io/margem/) · [Acervo em JSON](https://github.com/paulociano/margem/blob/acervo/estante.json) · [Pedidos](https://github.com/paulociano/margem/issues) · [Execuções](https://github.com/paulociano/margem/actions/workflows/acervo.yml)

A biblioteca e o histórico são públicos. O aplicativo usa GitHub Pages na raiz de main e lê estante.json da branch acervo. Os dados antigos permanecem no histórico mesmo após remover um livro.

## Atualizar com a conta paulociano

1. Entre em github.com com a conta paulociano no mesmo navegador.
2. Adicione um livro e selecione **Revisar no GitHub**, ou abra um livro e altere o estado de leitura.
3. Confira o pedido e clique em **Continuar no GitHub**. Para alterações grandes, copie o conteúdo indicado e cole na descrição da issue.
4. No GitHub, mantenha o título e a descrição preenchidos e clique em **Create issue**. O pedido ficará público. Fechar a aba antes de confirmar não salva nada.
5. O GitHub Actions atualiza o acervo e fecha a issue em caso de sucesso. Volte ao Margem. A página verifica a atualização por até um minuto com a aba ativa. Se necessário, use **Atualizar**. Se outra mudança tiver sido salva antes, atualize e refaça o pedido. Confira as issues abertas em caso de falha.

O Margem não solicita credenciais. O fluxo usa o login do GitHub para identificar o autor da issue e a autorização temporária do GitHub Actions para atualizar o arquivo. Somente o evento de abertura pelo dono da conta configurada é processado. Edições posteriores em uma issue não executam o fluxo. Não publique informações pessoais, senhas ou segredos nos campos do livro.

## Dados

A opção Exibir capas carrega imagens nos respectivos servidores de origem. Exportar gera JSON com links. A importação prepara inclusões e atualizações de data mais recente. Exclusões locais não apagam dados do acervo compartilhado. O arquivo de estante deve ficar abaixo de 995 mil bytes. Para lotes muito grandes, divida a importação.

## Desenvolvimento

Execute npm install, node test.mjs e npm run build. Os testes simulam a API do GitHub em memória. Versione também app.js e mude o parâmetro de versão no index.html. Não misture a branch acervo com main. A automação é definida em .github/workflows/acervo.yml. Licenças em THIRD-PARTY.txt.
