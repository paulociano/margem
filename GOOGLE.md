# Estante e curadoria do Margem

A versão Sheets é independente da hospedagem Pages. A aba de ID zero contém o acervo. Mantenha o cabeçalho, IDs e colunas. Não faça alterações manuais enquanto o app salva. A exportação JSON inclui a reserva já registrada e os descartes.

## Implantação

Execute npm install, depois node test.cjs e node test-rounds.cjs com um estante.json de teste no formato da migração original. Gere o código com node build-sheets.mjs ID_DA_PLANILHA e cole Margem.gs no projeto privado. Não publique o arquivo gerado. O código do repositório usa a propriedade privada MARGEM_EMAILS com os e-mails autorizados separados por vírgula, em lugar da lista fixa da implantação inicial. Configure antes de atualizar. Implante executando como usuário que acessa, exija login Google e restrinja a edição da planilha às mesmas contas.

## Rodadas

A fonte pública curadoria.json nesta branch guarda apenas fichas editoriais e ofertas com data e valores em centavos. Preserve os registros existentes e acrescente novos ao fim. O app consulta o catálogo ao sincronizar e inclui uma cópia de segurança embarcada. Ao mover ou dispensar a última sugestão, salva o próximo trio na mesma operação, se há três opções. A quarta sugestão original passa à reserva. O estado Dispensado mantém o título fora das próximas rodadas. Os preços são referências da pesquisa, sem frete. Use os links de comparação para atualizar valores.
