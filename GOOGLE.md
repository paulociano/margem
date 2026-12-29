# Margem no Google Sheets

Versão separada do Pages. Use um projeto privado do Apps Script e uma planilha vazia com a aba de ID zero. O acesso ao app da Web deve ficar em **Somente eu**, executando como proprietário. Não publique o script para terceiros.

Com Node e npm install, use uma cópia atual de estante.json da branch acervo e execute:

    node test.cjs
    node build-sheets.mjs ID_DA_PLANILHA estante.json

Cole Margem.gs no projeto e execute importar_ uma única vez. Confira a contagem e os dados antes de implantar. Gere novamente sem o argumento estante.json para remover o importador e a cópia dos dados antes da implantação. Nunca envie Margem.gs ao repositório.

A aba é exclusiva do app. Não altere colunas, IDs ou cabeçalhos. O bloqueio protege operações entre instâncias do app, sem cobrir edições manuais simultâneas. O Pages antigo não sincroniza as alterações da planilha. Exporte JSON no app para fazer uma cópia.
