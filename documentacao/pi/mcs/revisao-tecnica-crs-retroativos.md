# Evidências técnicas para revisão das CRs retroativas

Conferência documental de 03/12/2026 no repositório EstoQ, com referência em `d2145ec`. O Git registra autoria de commits e alterações. A reunião do CCB é o momento de confirmar solicitantes, decisões e os demais campos da ata.

Pedro Henrique Silva Feitosa informou que implementou o código, Ítalo Schimitel atuou como *product owner* e Ítalo e Lucas Mendes Lima trabalharam na documentação.

| CR | Implementação confirmada no histórico | Evidência complementar |
| --- | --- | --- |
| CR-001 | `a42805a` introduziu o módulo de autenticação e o serviço de tentativas. `7581ce9` separou as respostas 403 de CSRF e de autorização. | `SecurityIntegrationTest`, `LoginAttemptIntegrationTest` e [revisão de segurança](../../REVISAO_SEGURANCA_2026_10_18.md). |
| CR-002 | `a42805a` recebeu e-mail e senha na API. `2045577` introduziu a tela de login. | [Evolução dos protótipos](../ihc/03-prototipacao.md) e `LoginAttemptIntegrationTest`. O limite padrão de cinco tentativas em 15 minutos se aplica ao par e-mail e origem. |
| CR-003 | `bbd48f5` acrescentou o provisionamento e a preparação do Supabase. | `SupabasePreparacaoIntegrationTest`, [procedimento de deploy](../../DEPLOY_SUPABASE.md) e [registro de consumo do Neon](../../NEON_E_CONSUMO.md). |
| CR-004 | `5ac7435` alterou a configuração do Render, da Vercel e do keepalive para a região da Virgínia. | [Registro da migração](../../MIGRACAO_REGIAO_VIRGINIA.md) e [evidência de homologação](../../evidencias/homologacao-2026-10-21-sequencial.json). |
| CR-005 | `077fc84` e `38659d7` introduziram as migrações V14 e V17 e as regras de estoque por unidade. | `MigracaoProdValidacaoTest`, `NotaFiscalIntegrationTest` e `scripts/AuditarEmbalagens.java`. |
| CR-006 | `a63efdb` acrescentou login e cadastro Google, a migração V13 e as integrações com o frontend. | `GoogleOAuthIntegrationTest`, `GoogleLoginIntegrationTest`, `login-google.spec.ts` e [documentação da integração](../../../apis/google/login.md). |
| CR-007 | `db057a5` retirou o botão Planilha da tela Estoque e atualizou o teste para verificar sua ausência. | `melhorias-estoque-impressao.spec.ts` e [histórico de mudanças](../../HISTORICO_DE_MUDANCAS.md) de 27/11, que registra a centralização da exportação em Relatórios. |

O registro original pede os nomes dos solicitantes das CR-005 e CR-006. Para a CR-007, o histórico registra apenas “conforme solicitação”. A autoria dos commits foi conferida separadamente dessa identificação. As confirmações e decisões da reunião ficam em [solicitações de mudança](02-solicitacoes-de-mudanca.md) e na [ata do CCB](ata-ccb-2026-12.md).
