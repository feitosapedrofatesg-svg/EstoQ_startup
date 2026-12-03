# CR-008 · Resultado em homologação

Em 03/12/2026, o teste de sistema foi executado no EstoQ online de homologação, com o backend saudável no commit `d2145ec0f882e0a9faab3d72082e525ad7cfb1fd`.

O servidor aceitou o cadastro do restaurante fictício e redirecionou o navegador para `/verificar-email`. A sequência parou nesse ponto. O teste do professor espera ir direto para `/login` e usa um endereço fictício no domínio `teste.estoq.local`, que não recebe o link de confirmação. As etapas de login, estoque e CMV dessa execução permaneceram pendentes. O relatório HTML de homologação documenta essa interrupção.

Para concluir o percurso online, é preciso usar uma caixa de teste acessível e confirmar o endereço pelo fluxo normal do sistema. O resultado do fluxo completo em servidor e banco locais está no [relatório local](CR-008-RESULTADO-LOCAL.md).
