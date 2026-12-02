package com.estoq;

import com.estoq.business.restaurantes.IRestauranteRepository;
import com.estoq.business.usuarios.IUsuarioRepository;
import com.estoq.business.usuarios.Perfil;
import com.estoq.business.usuarios.UsuarioModel;

import java.util.List;
import java.util.Map;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Dois restaurantes não enxergam os dados um do outro; PLATAFORMA governa os dois.
 * Sem @Transactional: cada requisição tem sua própria transação/sessão, como em produção.
 */
@SpringBootTest(properties="spring.datasource.url=jdbc:h2:mem:estoq_tenant_test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TenantIsolamentoIntegrationTest {

    @Autowired
    MockMvc mvc;
    @Autowired
    IUsuarioRepository usuarios;
    @Autowired
    IRestauranteRepository restaurantes;
    @Autowired
    PasswordEncoder encoder;
    @Autowired ObjectMapper json;
    @Autowired org.springframework.jdbc.core.JdbcTemplate banco;

    /** Estado limpo por teste: o H2 é compartilhado entre classes e o seed cria "EstoQ Padrão" a cada startup. */
    @BeforeEach
    void limparBanco() {
        banco.execute("SET REFERENTIAL_INTEGRITY FALSE");
        try {
            var tabelas = banco.queryForList("SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA='PUBLIC' AND TABLE_TYPE='BASE TABLE'", String.class);
            for (var tabela : tabelas) banco.execute("TRUNCATE TABLE " + tabela + " RESTART IDENTITY");
        } finally { banco.execute("SET REFERENTIAL_INTEGRITY TRUE"); }
    }

    private void registrar(String loja, String email, String senha) throws Exception {
        String body = String.format(
                "{\"aceitouTermos\":true,\"cientePrivacidade\":true,\"versaoTermos\":\"2026-11-27-minuta-1\",\"versaoPrivacidade\":\"2026-10-25\",\"nomeLoja\":\"%s\",\"nomeResponsavel\":\"%s\",\"email\":\"%s\",\"senha\":\"%s\"}",
                loja, "Dono de " + loja, email, senha);
        mvc.perform(post("/api/registro").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated());
    }

    private MockHttpSession login(String email, String senha) throws Exception {
        var res = mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"senha\":\"" + senha + "\"}"))
                .andExpect(status().isOk()).andReturn();
        return (MockHttpSession) res.getRequest().getSession(false);
    }

    private long criarCategoria(MockHttpSession sessao, String nome) throws Exception {
        String body = "{\"nome\":\"" + nome + "\"}";
        var res = mvc.perform(post("/api/categorias").session(sessao).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated()).andReturn();
        return json.readTree(res.getResponse().getContentAsString()).get("id").asLong();
    }

    private JsonNode postarJson(MockHttpSession sessao, String rota, Object corpo, int statusEsperado) throws Exception {
        var resposta = mvc.perform(post(rota).session(sessao).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(corpo)))
                .andExpect(status().is(statusEsperado)).andReturn();
        return json.readTree(resposta.getResponse().getContentAsString());
    }

    @ParameterizedTest
    @ValueSource(ints = {2, 8, 5})
    void ajustesDoBalancoPertencemAoExecutorESaoPreservadosNoReenvio(int quantidadeFisica) throws Exception {
        String senha = "Teste@12345";
        registrar("Autoria", "admin-autoria@teste.com", senha);
        var admin = login("admin-autoria@teste.com", senha);
        var responsavel = json.readTree(mvc.perform(get("/api/auth/me").session(admin))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        long executorId = responsavel.get("id").asLong();
        String executorNome = responsavel.get("nome").asText();
        var operador = postarJson(admin, "/api/usuarios", Map.of("nome", "Operador do balanço",
                "email", "operador-autoria@teste.com", "senha", senha, "perfil", "COZINHA"), 201);
        long criadorId = operador.get("id").asLong();
        var cozinha = login("operador-autoria@teste.com", senha);
        postarJson(admin, "/api/usuarios", Map.of("nome", "Segundo administrador",
                "email", "segundo-autoria@teste.com", "senha", senha, "perfil", "ADMIN"), 201);
        var segundoAdmin = login("segundo-autoria@teste.com", senha);
        long categoria = criarCategoria(admin, "Ingredientes");
        var produto = postarJson(admin, "/api/produtos", Map.of("nome", "Farinha",
                "unidadeMedida", "KG", "categoriaId", categoria), 201);
        long produtoId = produto.get("id").asLong();
        for (int quantidade : List.of(2, 3)) {
            postarJson(admin, "/api/entradas", Map.of("produtoId", produtoId, "quantidade", quantidade,
                    "valorTotalPago", quantidade * 10, "unidadeCompra", "KG"), 201);
        }

        var balanco = postarJson(cozinha, "/api/balancos", Map.of(), 201);
        String rota = "/api/balancos/" + balanco.get("id").asLong();
        balanco = postarJson(cozinha, rota + "/iniciar", Map.of("version", balanco.get("version").asLong()), 200);
        assertThat(balanco.get("itens").size()).isEqualTo(1);
        var item = balanco.get("itens").get(0);
        assertThat(item.get("quantidadeSistema").asInt()).isEqualTo(5);
        mvc.perform(put(rota + "/itens/" + item.get("id").asLong() + "/contagem").session(admin).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of(
                        "quantidadeFisica", quantidadeFisica, "version", item.get("version").asLong()))))
                .andExpect(status().isOk());
        balanco = json.readTree(mvc.perform(get(rota).session(admin)).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());
        item = balanco.get("itens").get(0);
        balanco = postarJson(admin, rota + "/confirmar", Map.of("version", balanco.get("version").asLong(),
                "itens", List.of(Map.of("id", item.get("id").asLong(), "version", item.get("version").asLong()))), 200);

        // O criador operacional continua sem permissão para gerar ajustes.
        mvc.perform(post(rota + "/gerar-ajustes").session(cozinha).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("version", balanco.get("version").asLong()))))
                .andExpect(status().isForbidden());
        assertThat(banco.queryForObject("select count(*) from movimentacoes where tipo='AJUSTE'", Long.class)).isZero();

        balanco = postarJson(admin, rota + "/gerar-ajustes", Map.of("version", balanco.get("version").asLong()), 200);
        int ajustesEsperados = quantidadeFisica < 5 ? 2 : quantidadeFisica > 5 ? 1 : 0;
        String hoje = java.time.LocalDate.now(com.estoq.core.helpers.HorarioOperacao.FUSO).toString();
        String movimentos = "/api/movimentacoes?tipo=AJUSTE&dataInicio=" + hoje + "&dataFim=" + hoje;
        var ajustes = json.readTree(mvc.perform(get(movimentos + "&usuarioId=" + executorId).session(admin))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertThat(ajustes.size()).isEqualTo(ajustesEsperados);
        for (var ajuste : ajustes) {
            assertThat(ajuste.get("usuarioId").asLong()).isEqualTo(executorId);
            assertThat(ajuste.get("usuarioNome").asText()).isEqualTo(executorNome);
        }
        mvc.perform(get(movimentos + "&usuarioId=" + criadorId).session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
        assertThat(banco.queryForList("select usuario_id from movimentacoes where tipo='AJUSTE'", Long.class))
                .hasSize(ajustesEsperados).allMatch(id -> id == executorId);
        assertThat(banco.queryForList("select usuario_id from auditoria where tipo='AJUSTE'", Long.class))
                .hasSize(ajustesEsperados).allMatch(id -> id == executorId);
        assertThat(banco.queryForList("select usuario_nome from auditoria where tipo='AJUSTE'", String.class))
                .hasSize(ajustesEsperados).allMatch(executorNome::equals);
        mvc.perform(get("/api/estoque").session(admin)).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].saldoAtual").value(quantidadeFisica));

        // Reenviar com outro administrador não duplica nem reatribui os registros anteriores.
        postarJson(segundoAdmin, rota + "/gerar-ajustes", Map.of("version", balanco.get("version").asLong()), 200);
        var depoisDoReenvio = json.readTree(mvc.perform(get(movimentos).session(segundoAdmin))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertThat(depoisDoReenvio).isEqualTo(ajustes);
        assertThat(banco.queryForList("select usuario_id from auditoria where tipo='AJUSTE'", Long.class))
                .hasSize(ajustesEsperados).allMatch(id -> id == executorId);
        mvc.perform(get(rota).session(admin)).andExpect(status().isOk())
                .andExpect(jsonPath("$.usuarioId").value(criadorId))
                .andExpect(jsonPath("$.usuarioNome").value("Operador do balanço"))
                .andExpect(jsonPath("$.itens[0].ajusteAplicado").value(true));
    }

    @Test
    void balancoCompartilhadoIdentificaQuemContouCadaItemSeparadoDeQuemAplicou() throws Exception {
        String senha = "Teste@12345";
        registrar("Compartilhado", "pedro@compartilhado.teste", senha);
        var pedro = login("pedro@compartilhado.teste", senha);
        long pedroId = json.readTree(mvc.perform(get("/api/auth/me").session(pedro))
                .andReturn().getResponse().getContentAsString()).get("id").asLong();
        long lucasId = postarJson(pedro, "/api/usuarios", Map.of("nome", "Lucas",
                "email", "lucas@compartilhado.teste", "senha", senha, "perfil", "ADMIN"), 201).get("id").asLong();
        var lucas = login("lucas@compartilhado.teste", senha);
        long categoria = criarCategoria(pedro, "Ingredientes");
        for (String nome : List.of("Farinha", "Arroz", "Feijao")) {
            long produto = postarJson(pedro, "/api/produtos", Map.of("nome", nome,
                    "unidadeMedida", "KG", "categoriaId", categoria), 201).get("id").asLong();
            postarJson(pedro, "/api/entradas", Map.of("produtoId", produto, "quantidade", 5,
                    "valorTotalPago", 50, "unidadeCompra", "KG"), 201);
        }
        var balanco = postarJson(pedro, "/api/balancos", Map.of(), 201);
        String rota = "/api/balancos/" + balanco.get("id").asLong();
        balanco = postarJson(pedro, rota + "/iniciar", Map.of("version", balanco.get("version").asLong()), 200);
        for (int n = 0; n < 2; n++) {
            var item = balanco.get("itens").get(n);
            if (n == 1) {
                // Lucas reconta um item inicialmente preenchido por Pedro.
                var anterior = mvc.perform(put(rota + "/itens/" + item.get("id").asLong() + "/contagem")
                        .session(pedro).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("quantidadeFisica", 7, "version", item.get("version").asLong()))))
                        .andExpect(status().isOk()).andReturn();
                item = json.readTree(anterior.getResponse().getContentAsString());
            }
            var contado = mvc.perform(put(rota + "/itens/" + item.get("id").asLong() + "/contagem")
                    .session(n == 0 ? pedro : lucas).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(Map.of("quantidadeFisica", n == 0 ? 2 : 8,
                            "version", item.get("version").asLong()))))
                    .andExpect(status().isOk()).andReturn();
            assertThat(json.readTree(contado.getResponse().getContentAsString()).path("usuarioContagemId").asLong())
                    .isEqualTo(n == 0 ? pedroId : lucasId);
            // A sessão antiga não pode sobrescrever nem quantidade nem autoria.
            mvc.perform(put(rota + "/itens/" + item.get("id").asLong() + "/contagem")
                    .session(pedro).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(Map.of("quantidadeFisica", 1, "version", item.get("version").asLong()))))
                    .andExpect(status().isConflict());
        }
        // Aceitar os pendentes não transfere para Pedro a contagem já salva por Lucas.
        balanco = postarJson(pedro, rota + "/contagens/sistema", Map.of("version", balanco.get("version").asLong()), 200);
        assertThat(balanco.get("itens").get(1).path("usuarioContagemNome").asText()).isEqualTo("Lucas");
        assertThat(balanco.get("itens").get(2).path("usuarioContagemId").asLong()).isEqualTo(pedroId);
        assertThat(banco.queryForObject("select count(*) from auditoria where tipo='CONTAGEM_BALANCO'", Long.class)).isEqualTo(4);
        assertThat(banco.queryForObject("select count(*) from auditoria where tipo='CONTAGEM_BALANCO' and usuario_id=?", Long.class, lucasId)).isEqualTo(1);
        var versoes = new java.util.ArrayList<Map<String, Long>>();
        for (var item : balanco.get("itens")) versoes.add(Map.of("id", item.get("id").asLong(), "version", item.get("version").asLong()));
        balanco = postarJson(pedro, rota + "/confirmar", Map.of("version", balanco.get("version").asLong(), "itens", versoes), 200);
        balanco = postarJson(pedro, rota + "/gerar-ajustes", Map.of("version", balanco.get("version").asLong()), 200);
        String hoje = java.time.LocalDate.now(com.estoq.core.helpers.HorarioOperacao.FUSO).toString();
        String consulta = "/api/movimentacoes?tipo=AJUSTE&dataInicio=" + hoje + "&dataFim=" + hoje;
        var movimentos = json.readTree(mvc.perform(get(consulta).session(pedro)).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());
        assertThat(movimentos.size()).isEqualTo(2);
        for (var movimento : movimentos) {
            assertThat(movimento.path("usuarioId").asLong()).isEqualTo(pedroId);
            long contador = movimento.get("quantidade").asInt() < 0 ? pedroId : lucasId;
            assertThat(movimento.path("usuarioContagemId").asLong()).isEqualTo(contador);
            assertThat(movimento.path("contagemEm").isTextual()).isTrue();
        }
        var deLucas = json.readTree(mvc.perform(get(consulta + "&usuarioId=" + lucasId).session(pedro))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertThat(deLucas.size()).isEqualTo(1);
        assertThat(deLucas.get(0).path("usuarioContagemNome").asText()).isEqualTo("Lucas");
        var dePedro = json.readTree(mvc.perform(get(consulta + "&usuarioId=" + pedroId).session(pedro))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertThat(dePedro.size()).isEqualTo(1);
        assertThat(dePedro.get(0).path("usuarioContagemId").asLong()).isEqualTo(pedroId);
        // Reaplicar por outro usuário preserva autores, quantidades e datas.
        postarJson(lucas, rota + "/gerar-ajustes", Map.of("version", balanco.get("version").asLong()), 200);
        assertThat(json.readTree(mvc.perform(get(consulta).session(lucas)).andReturn().getResponse().getContentAsString()))
                .isEqualTo(movimentos);
    }

    @Test
    void estoquePaginaVencimentosEPlanilhaRespeitamConfiguracaoELoja() throws Exception {
        registrar("Loja Pagina","pagina@estoque.teste","Teste@12345");
        var sessao=login("pagina@estoque.teste","Teste@12345");
        long categoria=criarCategoria(sessao,"Ingredientes");
        long produto=postarJson(sessao,"/api/produtos",Map.of("nome","Validade mista","unidadeMedida","KG","categoriaId",categoria),201).get("id").asLong();
        var hoje=java.time.LocalDate.now(com.estoq.core.helpers.HorarioOperacao.FUSO);
        postarJson(sessao,"/api/entradas",Map.of("produtoId",produto,"quantidade",2,"valorTotalPago",20,"unidadeCompra","KG","dataValidade",hoje.plusDays(20).toString()),201);
        var antiga=postarJson(sessao,"/api/entradas",Map.of("produtoId",produto,"quantidade",3,"valorTotalPago",30,"unidadeCompra","KG"),201);
        long lote=antiga.get("movimentacoes").get(0).get("loteId").asLong();
        banco.update("update lotes set data_validade=? where id=?",hoje.minusDays(1),lote);
        long semValidade=postarJson(sessao,"/api/produtos",Map.of("nome","Sem validade","unidadeMedida","L","categoriaId",categoria),201).get("id").asLong();
        postarJson(sessao,"/api/entradas",Map.of("produtoId",semValidade,"quantidade",4,"valorTotalPago",8,"unidadeCompra","L"),201);
        mvc.perform(get("/api/estoque/pagina?situacao=PROXIMO").session(sessao)).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(0));
        var parametro=json.readValue(mvc.perform(get("/api/parametros-estoque/por-produto/"+produto).session(sessao)).andReturn().getResponse().getContentAsString(),com.estoq.business.parametrosEstoque.ParametroEstoqueDTO.class);
        parametro.setDiasAlertaVencimento(21);
        mvc.perform(put("/api/parametros-estoque/"+parametro.getId()).session(sessao).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(parametro))).andExpect(status().isOk());
        mvc.perform(get("/api/estoque/pagina?situacao=PROXIMO").session(sessao)).andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(1)).andExpect(jsonPath("$.content[0].proximoVencimento").value(true)).andExpect(jsonPath("$.content[0].possuiLotesVencidos").value(true));
        mvc.perform(get("/api/estoque/pagina?situacao=VENCIDO").session(sessao)).andExpect(jsonPath("$.totalElements").value(1));
        mvc.perform(get("/api/lotes/pagina?page=0&size=1").session(sessao)).andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(3)).andExpect(jsonPath("$.content[0].id").value(lote));
        var segundaPagina=json.readTree(mvc.perform(get("/api/lotes/pagina?page=1&size=1").session(sessao)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertThat(segundaPagina.path("content").get(0).path("id").asLong()).isNotEqualTo(lote);
        for(int i=0;i<3;i++)postarJson(sessao,"/api/balancos",Map.of("tipo","GERAL"),201);
        var paginaBalanco=json.readTree(mvc.perform(get("/api/balancos/pagina?page=0&size=1").session(sessao)).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(3)).andReturn().getResponse().getContentAsString());
        var outroBalanco=json.readTree(mvc.perform(get("/api/balancos/pagina?page=1&size=1").session(sessao)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertThat(paginaBalanco.path("content").get(0).path("id").asLong()).isNotEqualTo(outroBalanco.path("content").get(0).path("id").asLong());
        for(int i=0;i<27;i++)postarJson(sessao,"/api/produtos",Map.of("nome",String.format("Pagina %02d",i),"unidadeMedida","UN","categoriaId",categoria),201);
        mvc.perform(get("/api/estoque/pagina?page=0&size=10").session(sessao)).andExpect(jsonPath("$.content.length()").value(10)).andExpect(jsonPath("$.totalElements").value(29)).andExpect(jsonPath("$.valorTotal").value(58));
        var arquivo=mvc.perform(get("/api/estoque/planilha").session(sessao)).andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray();
        try(var wb=new org.apache.poi.xssf.usermodel.XSSFWorkbook(new java.io.ByteArrayInputStream(arquivo))) {
            var folha=wb.getSheetAt(0);
            assertThat(folha.getPaneInformation().isFreezePane()).isTrue();
            assertThat(folha.getCTWorksheet().isSetAutoFilter()).isTrue();
            assertThat(folha.getRow(1).getCell(0).getStringCellValue()).isEqualTo("Loja Pagina");
            assertThat(org.apache.poi.ss.usermodel.DateUtil.isCellDateFormatted(folha.getRow(2).getCell(1))).isTrue();
            assertThat(folha.getRow(6).getCell(3).getCellType()).isEqualTo(org.apache.poi.ss.usermodel.CellType.NUMERIC);
            assertThat(folha.getRow(35).getCell(5).getNumericCellValue()).isEqualTo(58);
        }
        java.nio.file.Files.write(java.nio.file.Path.of("target/estoq-estoque-validacao.xlsx"),arquivo);
        var ingles=mvc.perform(get("/api/estoque/planilha?idioma=en").session(sessao)).andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray();
        try(var wb=new org.apache.poi.xssf.usermodel.XSSFWorkbook(new java.io.ByteArrayInputStream(ingles))) {
            var folha=wb.getSheetAt(0);
            assertThat(folha.getRow(5).getCell(0).getStringCellValue()).isEqualTo("Product");
            assertThat(folha.getRow(1).getCell(0).getStringCellValue()).isEqualTo("Loja Pagina");
            assertThat(folha.getRow(35).getCell(5).getNumericCellValue()).isEqualTo(58);
            assertThat(folha.getRow(35).getCell(5).getCellStyle().getDataFormatString()).contains("R$");
        }
        var pdf=mvc.perform(get("/api/relatorios/pdf/estoque-atual").header("Accept-Language","en").session(sessao)).andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray();
        try(var documento=org.apache.pdfbox.Loader.loadPDF(pdf)) {
            var texto=new org.apache.pdfbox.text.PDFTextStripper().getText(documento);
            assertThat(texto).contains("Current inventory","Validade mista","R$").doesNotContain("Estoque atual");
        }
        registrar("Outra Loja","outra@estoque.teste","Teste@12345");
        var outra=login("outra@estoque.teste","Teste@12345");
        mvc.perform(get("/api/estoque/pagina").session(outra)).andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(get("/api/lotes/pagina").session(outra)).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(get("/api/balancos/pagina").session(outra)).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(get("/api/lotes/"+lote).session(outra)).andExpect(status().isNotFound());
        var externo=mvc.perform(get("/api/estoque/planilha").session(outra)).andReturn().getResponse().getContentAsByteArray();
        try(var wb=new org.apache.poi.xssf.usermodel.XSSFWorkbook(new java.io.ByteArrayInputStream(externo))) {
            assertThat(wb.getSheetAt(0).getRow(1).getCell(0).getStringCellValue()).isEqualTo("Outra Loja");
            assertThat(wb.getSheetAt(0).getRow(6).getCell(0).getStringCellValue()).isEqualTo("Valor total em estoque");
        }
    }

    @Test
    void operacionalRegistraEntradaRealECozinhaMantemBloqueio() throws Exception {
        registrar("Operacao","admin-operacao@teste.com","Teste@12345");
        var admin=login("admin-operacao@teste.com","Teste@12345");
        long categoria=criarCategoria(admin,"Operacao");
        long produto=postarJson(admin,"/api/produtos",Map.of("nome","Produto operacional","unidadeMedida","UN","categoriaId",categoria),201).get("id").asLong();
        for(var perfil:List.of("OPERACIONAL","COZINHA")) {
            String email=perfil.toLowerCase()+"-entrada@teste.com";
            postarJson(admin,"/api/usuarios",Map.of("nome",perfil,"email",email,"senha","Teste@12345","perfil",perfil),201);
            var session=login(email,"Teste@12345");
            var pedido=Map.of("produtoId",produto,"quantidade",2,"valorTotalPago",10,"unidadeCompra","UN");
            if(perfil.equals("OPERACIONAL")) {
                var resultado=postarJson(session,"/api/entradas",pedido,201);
                long id=resultado.path("movimentacoes").get(0).path("loteId").asLong();
                mvc.perform(get("/api/lotes/"+id).session(session)).andExpect(status().isOk()).andExpect(jsonPath("$.produtoNome").value("Produto operacional"));
            } else postarJson(session,"/api/entradas",pedido,403);
            mvc.perform(get("/api/usuarios").session(session)).andExpect(status().isForbidden());
            mvc.perform(get("/api/estoque/planilha").session(session)).andExpect(status().isForbidden());
            mvc.perform(get("/api/auth/preferencias").session(session)).andExpect(status().isOk());
        }
        mvc.perform(get("/api/estoque/pagina").session(admin)).andExpect(jsonPath("$.content[0].saldoAtual").value(2));
    }

    @Test
    void filtroDeMovimentacoesPorUsuarioPreservaHistoricoEIsolaRestaurantes() throws Exception {
        registrar("Filtro A", "filtro-a@teste.com", "Teste@12345");
        registrar("Filtro B", "filtro-b@teste.com", "Teste@12345");
        var a = login("filtro-a@teste.com", "Teste@12345");
        var b = login("filtro-b@teste.com", "Teste@12345");
        var operador = mvc.perform(post("/api/usuarios").session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\":\"Operador A\",\"email\":\"operador-a@teste.com\",\"senha\":\"Teste@12345\",\"perfil\":\"COZINHA\"}"))
                .andExpect(status().isCreated()).andReturn();
        long operadorId = json.readTree(operador.getResponse().getContentAsString()).get("id").asLong();
        var cozinha = login("operador-a@teste.com", "Teste@12345");
        long categoriaA = criarCategoria(a, "Produtos A");
        long categoriaB = criarCategoria(b, "Produtos B");
        var produtoIds = new java.util.ArrayList<Long>();
        for (int i = 0; i < 3; i++) {
            var sessao = i < 2 ? a : b;
            long categoria = i < 2 ? categoriaA : categoriaB;
            var produto = mvc.perform(post("/api/produtos").session(sessao).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"nome\":\"Produto " + i + "\",\"unidadeMedida\":\"UN\",\"categoriaId\":" + categoria + "}"))
                    .andExpect(status().isCreated()).andReturn();
            long id = json.readTree(produto.getResponse().getContentAsString()).get("id").asLong();
            produtoIds.add(id);
            mvc.perform(post("/api/entradas").session(sessao).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"produtoId\":" + id + ",\"quantidade\":10,\"valorTotalPago\":100,\"unidadeCompra\":\"UN\"}"))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.movimentacoes[0].usuarioNome").value(i < 2 ? "Dono de Filtro A" : "Dono de Filtro B"));
        }
        for (var produtoId : produtoIds.subList(0, 2)) {
            mvc.perform(post("/api/consumos").session(cozinha).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"produtoId\":" + produtoId + ",\"quantidade\":1}"))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.movimentacoes[0].usuarioNome").value("Operador A"));
        }
        mvc.perform(delete("/api/usuarios/" + operadorId).session(a).with(csrf())).andExpect(status().isNoContent());
        String hoje = java.time.LocalDate.now(com.estoq.core.helpers.HorarioOperacao.FUSO).toString();
        String rota = "/api/movimentacoes?dataInicio=" + hoje + "&dataFim=" + hoje;
        mvc.perform(get(rota + "&usuarioId=" + operadorId).session(a))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].usuarioNome").value("Operador A"));
        mvc.perform(get(rota + "&usuarioId=" + operadorId + "&produtoId=" + produtoIds.getFirst() + "&tipo=CONSUMO").session(a))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].usuarioId").value(operadorId))
                .andExpect(jsonPath("$[0].produtoId").value(produtoIds.getFirst()))
                .andExpect(jsonPath("$[0].tipo").value("CONSUMO"))
                .andExpect(jsonPath("$[0].usuarioNome").value("Operador A"));
        mvc.perform(get(rota + "&usuarioId=" + operadorId + "&tipo=ENTRADA").session(a))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(get(rota + "&usuarioId=999999").session(a))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(get(rota + "&usuarioId=" + operadorId).session(b))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(get(rota).session(b))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].usuarioNome").value("Dono de Filtro B"));
        var usuariosA = mvc.perform(get("/api/usuarios?size=100").session(a)).andExpect(status().isOk()).andReturn();
        var inativo = json.readTree(usuariosA.getResponse().getContentAsString()).get("content").valueStream()
                .filter(u -> u.get("id").asLong() == operadorId).findFirst().orElseThrow();
        assertFalse(inativo.get("ativo").asBoolean());
    }

    @Test
    void faturamentoDiarioIsolaLojasEExigeVersaoNaCorrecao() throws Exception {
        registrar("Diário A", "diario-a@teste.com", "Teste@12345");
        registrar("Diário B", "diario-b@teste.com", "Teste@12345");
        var a = login("diario-a@teste.com", "Teste@12345");
        var b = login("diario-b@teste.com", "Teste@12345");
        String rota = "/api/relatorios/faturamento-diario";
        mvc.perform(put(rota).session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"data\":\"2026-10-10\",\"valor\":1500}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.version").value(0));
        mvc.perform(get(rota + "?inicio=2026-10-10&fim=2026-10-11").session(a))
                .andExpect(jsonPath("$.totalInformado").value(1500))
                .andExpect(jsonPath("$.diasPendentes").value(1))
                .andExpect(jsonPath("$.receitaBase").isEmpty());
        mvc.perform(get(rota + "?inicio=2026-10-10&fim=2026-10-10").session(b))
                .andExpect(jsonPath("$.totalInformado").value(0))
                .andExpect(jsonPath("$.diasPendentes").value(1));
        mvc.perform(put(rota).session(b).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"data\":\"2026-10-10\",\"valor\":900}"))
                .andExpect(status().isOk());
        mvc.perform(put(rota).session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"data\":\"2026-10-10\",\"valor\":1600,\"version\":0}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.version").value(1));
        mvc.perform(put(rota).session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"data\":\"2026-10-10\",\"valor\":1700,\"version\":0}"))
                .andExpect(status().isConflict());
        mvc.perform(get(rota + "?inicio=2026-10-10&fim=2026-10-10").session(a))
                .andExpect(jsonPath("$.receitaBase").value(1600))
                .andExpect(jsonPath("$.diasInformados").value(1));
        mvc.perform(get(rota + "?inicio=2026-10-10&fim=2026-10-10").session(b))
                .andExpect(jsonPath("$.receitaBase").value(900));
        String pdfRota = "/api/relatorios/pdf/faturamento?inicio=2026-10-10&fim=2026-10-11";
        for (var sessao : java.util.List.of(a, b)) {
            byte[] bytes = mvc.perform(get(pdfRota).session(sessao)).andExpect(status().isOk())
                    .andExpect(content().contentType(MediaType.APPLICATION_PDF)).andReturn().getResponse().getContentAsByteArray();
            try (var pdf = org.apache.pdfbox.Loader.loadPDF(bytes)) {
                String texto = new org.apache.pdfbox.text.PDFTextStripper().getText(pdf);
                assertTrue(texto.contains(sessao == a ? "R$ 1.600,00" : "R$ 900,00"));
                assertFalse(texto.contains(sessao == a ? "R$ 900,00" : "R$ 1.600,00"));
                assertTrue(texto.contains("(parcial)"));
            }
        }
        mvc.perform(put(rota).session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"data\":null,\"valor\":100}"))
                .andExpect(status().isBadRequest());
        mvc.perform(put(rota).session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"data\":\"2026-10-12\",\"valor\":-1}"))
                .andExpect(status().isBadRequest());
        mvc.perform(put(rota).session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"data\":\"2026-10-12\",\"valor\":1.123}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void lojaBNaoEnxergaNadaDaLojaA() throws Exception {
        registrar("Cantina A", "adm-a@teste.com", "LojaA@12345");
        registrar("Cantina B", "adm-b@teste.com", "LojaB@12345");
        var sessaoA = login("adm-a@teste.com", "LojaA@12345");
        var sessaoB = login("adm-b@teste.com", "LojaB@12345");

        long categoriaA = criarCategoria(sessaoA, "Bebidas exclusivas A");
        mvc.perform(post("/api/produtos").session(sessaoA).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\":\"Refrigerante\",\"unidadeMedida\":\"UN\",\"categoriaId\":" + categoriaA + "}"))
                .andExpect(status().isCreated());

        // A vê os próprios dados; B não.
        mvc.perform(get("/api/produtos?size=100").session(sessaoA))
                .andExpect(jsonPath("$.totalElements").value(1));
        mvc.perform(get("/api/produtos?size=100").session(sessaoB))
                .andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(get("/api/categorias?size=100").session(sessaoB))
                .andExpect(jsonPath("$.totalElements").value(13));
        mvc.perform(get("/api/categorias/"+categoriaA).session(sessaoB)).andExpect(status().isNotFound());
        mvc.perform(get("/api/produtos/1").session(sessaoB)).andExpect(status().isNotFound());
        mvc.perform(get("/api/produtos/1").session(sessaoA)).andExpect(status().isOk());

        // Usuário criado pela loja A nasce no tenant dela (preenchimento automático).
        mvc.perform(post("/api/usuarios").session(sessaoA).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\":\"Cozinha A\",\"email\":\"coz-a@teste.com\",\"senha\":\"Senha@12345\",\"perfil\":\"COZINHA\"}"))
                .andExpect(status().isCreated());
        mvc.perform(get("/api/usuarios?size=100").session(sessaoA))
                .andExpect(jsonPath("$.totalElements").value(2));
        mvc.perform(get("/api/usuarios?size=100").session(sessaoB))
                .andExpect(jsonPath("$.totalElements").value(1));
    }


    @Test
    void pesquisaEPaginacaoAlcancamUltimosRegistrosSemCruzarRestaurantes() throws Exception {
        registrar("Loja com catálogo grande", "grande@teste.com", "LojaA@12345");
        registrar("Outra loja", "outra@teste.com", "LojaB@12345");
        var a = login("grande@teste.com", "LojaA@12345");
        var b = login("outra@teste.com", "LojaB@12345");
        long restauranteId = banco.queryForObject("select restaurante_id from usuarios where email=?", Long.class, "grande@teste.com");
        long categoria = criarCategoria(a, "Categoria de teste");
        var senha = encoder.encode("Teste@12345");
        for (int i = 0; i < 125; i++) {
            banco.update("insert into produtos (nome,unidade_medida,categoria_id,codigo_barras,ativo,version,data_hora_criacao,restaurante_id) values (?, 'UN', ?, ?, true, 0, CURRENT_TIMESTAMP, ?)",
                    "Produto " + i, categoria, "COD" + i, restauranteId);
            banco.update("insert into categorias (nome,ativo,version,data_hora_criacao,restaurante_id) values (?,true,0,CURRENT_TIMESTAMP,?)", "Grupo " + i, restauranteId);
            banco.update("insert into usuarios (nome,email,senha,perfil,ativo,version,data_hora_criacao,restaurante_id) values (?,?,?,'COZINHA',true,0,CURRENT_TIMESTAMP,?)",
                    "Pessoa " + i, "pessoa" + i + "@teste.com", senha, restauranteId);
        }
        for (var rota : List.of("produtos", "categorias", "usuarios")) {
            mvc.perform(get("/api/" + rota + "?size=50&page=2&sort=id,asc").session(a))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.number").value(2))
                    .andExpect(jsonPath("$.content.length()").value(org.hamcrest.Matchers.greaterThan(0)));
            mvc.perform(get("/api/" + rota + "?size=50&q=124").session(a))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(1));
            mvc.perform(get("/api/" + rota + "?q=124").session(b))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(0));
        }
        mvc.perform(get("/api/produtos").param("q", "Categoria de teste").session(a)).andExpect(jsonPath("$.totalElements").value(125));
        mvc.perform(get("/api/produtos?q=COD124").session(a)).andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void posicoesHistoricasEParametrosTambemRespeitamRestaurante() throws Exception {
        registrar("Histórico A", "historico-a@teste.com", "LojaA@12345");
        registrar("Histórico B", "historico-b@teste.com", "LojaB@12345");
        var a = login("historico-a@teste.com", "LojaA@12345");
        var b = login("historico-b@teste.com", "LojaB@12345");
        long categoria = criarCategoria(a, "Alimentos");
        var produto = mvc.perform(post("/api/produtos").session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\":\"Farinha\",\"unidadeMedida\":\"KG\",\"categoriaId\":" + categoria + "}"))
                .andExpect(status().isCreated()).andReturn();
        var id = json.readTree(produto.getResponse().getContentAsString()).get("id").asLong();
        mvc.perform(post("/api/entradas").session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"produtoId\":" + id + ",\"quantidade\":2,\"valorTotalPago\":20,\"unidadeCompra\":\"KG\",\"semCusto\":false}"))
                .andExpect(status().isCreated());
        mvc.perform(get("/api/parametros-estoque/por-produto/" + id).session(a)).andExpect(status().isOk());
        mvc.perform(get("/api/parametros-estoque/por-produto/" + id).session(b)).andExpect(status().isNotFound());
        mvc.perform(get("/api/relatorios/cmv").session(a)).andExpect(status().isOk()).andExpect(jsonPath("$.valorCompras").value(20));
        mvc.perform(get("/api/relatorios/cmv").session(b)).andExpect(status().isOk())
                .andExpect(jsonPath("$.valorCompras").value(0)).andExpect(jsonPath("$.valorEstoqueFinal").value(0));

        var resposta = mvc.perform(post("/api/balancos").session(a).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isCreated()).andReturn();
        var balanco = json.readTree(resposta.getResponse().getContentAsString());
        String rota = "/api/balancos/" + balanco.get("id").asLong();
        resposta = mvc.perform(post(rota + "/iniciar").session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"version\":" + balanco.get("version").asLong() + "}"))
                .andExpect(status().isOk()).andReturn();
        var item = json.readTree(resposta.getResponse().getContentAsString()).get("itens").get(0);
        mvc.perform(put(rota + "/itens/" + item.get("id").asLong() + "/contagem").session(a).with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"quantidadeFisica\":3,\"version\":" + item.get("version").asLong() + "}"))
                .andExpect(status().isOk());
        resposta = mvc.perform(get(rota).session(a)).andExpect(status().isOk()).andReturn();
        balanco = json.readTree(resposta.getResponse().getContentAsString());
        item = balanco.get("itens").get(0);
        resposta = mvc.perform(post(rota + "/confirmar").session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"version\":" + balanco.get("version").asLong() + ",\"itens\":[{\"id\":"
                        + item.get("id").asLong() + ",\"version\":" + item.get("version").asLong() + "}]}"))
                .andExpect(status().isOk()).andReturn();
        balanco = json.readTree(resposta.getResponse().getContentAsString());
        mvc.perform(post(rota + "/gerar-ajustes").session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"version\":" + balanco.get("version").asLong() + "}"))
                .andExpect(status().isOk());
        for (String relatorio : List.of("/api/relatorios/cmv", "/api/dashboard/resumo")) {
            mvc.perform(get(relatorio).session(a)).andExpect(status().isOk())
                    .andExpect(jsonPath("$.valorAjustesPositivosBalancos").value(10));
            mvc.perform(get(relatorio).session(b)).andExpect(status().isOk())
                    .andExpect(jsonPath("$.valorAjustesPositivosBalancos").value(0));
        }
    }

    private com.estoq.business.notasFiscais.NotaFiscalDTO lerNota(MockHttpSession sessao, String xml) throws Exception {
        var arquivo = new org.springframework.mock.web.MockMultipartFile("arquivos", "nota.xml", "application/xml", xml.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        var resposta = mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart("/api/notas-fiscais/analisar")
                .file(arquivo).session(sessao).with(csrf())).andExpect(status().isOk()).andReturn();
        return json.readValue(resposta.getResponse().getContentAsString(), com.estoq.business.notasFiscais.NotaFiscalDTO.class);
    }

    private String confirmarNota(com.estoq.business.notasFiscais.NotaFiscalDTO nota, Long categoriaId) throws Exception {
        var decisoes = nota.itens().stream().map(i -> new com.estoq.business.notasFiscais.ConfirmarNotaDTO.Item(i.id(), true, null,
                i.nomeProduto(), categoriaId, i.unidadeEstoque(), i.quantidadeNota(), java.math.BigDecimal.ONE,
                i.valorEntrada(), null, true, true)).toList();
        return json.writeValueAsString(new com.estoq.business.notasFiscais.ConfirmarNotaDTO(nota.version(), decisoes, true));
    }

    @Test
    void notasEVinculosFicamIsoladosPorCozinha() throws Exception {
        registrar("Importação A", "nota-a@teste.com", "LojaA@12345");
        registrar("Importação B", "nota-b@teste.com", "LojaB@12345");
        var a = login("nota-a@teste.com", "LojaA@12345");
        var b = login("nota-b@teste.com", "LojaB@12345");
        long categoriaA = criarCategoria(a, "Alimentos");
        var documento = NotaFiscalExemplo.xml(NotaFiscalExemplo.CHAVE, "Arroz", "AR1", "KG", "2", "20.00");
        var notaA = lerNota(a, documento);
        mvc.perform(get("/api/notas-fiscais/" + notaA.id() + "/etiquetas").session(a)).andExpect(status().isConflict());
        mvc.perform(post("/api/notas-fiscais/" + notaA.id() + "/confirmar").session(a).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(confirmarNota(notaA,categoriaA)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.confirmada").value(true));
        mvc.perform(get("/api/notas-fiscais/" + notaA.id()).session(b)).andExpect(status().isNotFound());
        mvc.perform(get("/api/notas-fiscais/" + notaA.id() + "/etiquetas").session(b)).andExpect(status().isNotFound());
        var movimentosAntes = banco.queryForObject("select count(*) from movimentacoes", Long.class);
        mvc.perform(get("/api/notas-fiscais/" + notaA.id() + "/etiquetas").session(a))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].itemId").value(notaA.itens().getFirst().id()))
                .andExpect(jsonPath("$[0].quantidadeRecebida").value(2))
                .andExpect(jsonPath("$[0].lote.produtoNome").value("Arroz"))
                .andExpect(jsonPath("$[0].lote.codigo").isNotEmpty());
        org.junit.jupiter.api.Assertions.assertEquals(movimentosAntes, banco.queryForObject("select count(*) from movimentacoes", Long.class));
        var notaB = lerNota(b, documento);
        org.junit.jupiter.api.Assertions.assertNotEquals(notaA.id(),notaB.id());
        org.junit.jupiter.api.Assertions.assertNull(notaB.itens().getFirst().produtoId());
        org.junit.jupiter.api.Assertions.assertNotNull(notaB.itens().getFirst().categoriaId());
        org.junit.jupiter.api.Assertions.assertEquals("DESCRICAO",notaB.itens().getFirst().origemCategoria());
        org.junit.jupiter.api.Assertions.assertFalse(notaB.itens().getFirst().revisarCategoria());
        org.junit.jupiter.api.Assertions.assertNotEquals(categoriaA,notaB.itens().getFirst().categoriaId());
        mvc.perform(post("/api/notas-fiscais/" + notaB.id() + "/confirmar").session(b).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(confirmarNota(notaB,categoriaA))).andExpect(status().isNotFound());
        mvc.perform(get("/api/produtos?size=100").session(b)).andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(get("/api/estoque").session(a)).andExpect(jsonPath("$[0].saldoAtual").value(2));
    }

    @Test
    void colunasOrdenamAntesDaPaginacaoECombinamFiltrosSemMisturarRestaurantes() throws Exception {
        registrar("Colunas A", "colunas-a@teste.com", "Teste@12345");
        var a = login("colunas-a@teste.com", "Teste@12345");
        long categoria = criarCategoria(a, "Categoria das colunas");
        long outra = criarCategoria(a, "Outra categoria das colunas");
        var zeta = postarJson(a, "/api/produtos", Map.of("nome", "Zeta", "categoriaId", categoria, "unidadeMedida", "KG"), 201);
        var alfa = postarJson(a, "/api/produtos", Map.of("nome", "Alfa", "categoriaId", categoria, "unidadeMedida", "KG"), 201);
        var zero = postarJson(a, "/api/produtos", Map.of("nome", "Meio", "categoriaId", outra, "unidadeMedida", "UN"), 201);
        var perto = postarJson(a, "/api/produtos", Map.of("nome", "Perto", "categoriaId", categoria, "unidadeMedida", "KG"), 201);
        var parametroPerto = json.readValue(mvc.perform(get("/api/parametros-estoque/por-produto/" + perto.get("id").asLong()).session(a))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(), com.estoq.business.parametrosEstoque.ParametroEstoqueDTO.class);
        parametroPerto.setDiasAlertaVencimento(7);
        mvc.perform(put("/api/parametros-estoque/" + parametroPerto.getId()).session(a).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(parametroPerto))).andExpect(status().isOk());
        var hoje = java.time.LocalDate.now(java.time.ZoneId.of("America/Sao_Paulo"));
        postarJson(a, "/api/entradas", Map.of("produtoId", zeta.get("id").asLong(), "quantidade", 2, "valorTotalPago", 20, "unidadeCompra", "KG", "dataValidade", hoje.minusDays(1).toString()), 201);
        postarJson(a, "/api/entradas", Map.of("produtoId", alfa.get("id").asLong(), "quantidade", 10, "valorTotalPago", 50, "unidadeCompra", "KG", "dataValidade", hoje.plusDays(30).toString()), 201);
        postarJson(a, "/api/entradas", Map.of("produtoId", perto.get("id").asLong(), "quantidade", 3, "valorTotalPago", 12, "unidadeCompra", "KG", "dataValidade", hoje.plusDays(2).toString()), 201);

        mvc.perform(get("/api/estoque/pagina?ordenar=saldo&direcao=desc&size=1").session(a))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(4))
                .andExpect(jsonPath("$.content[0].produtoNome").value("Alfa")).andExpect(jsonPath("$.content[0].saldoAtual").value(10));
        mvc.perform(get("/api/estoque/pagina?ordenar=saldo&direcao=desc&size=1&page=1").session(a))
                .andExpect(status().isOk()).andExpect(jsonPath("$.content[0].produtoNome").value("Perto"));
        mvc.perform(get("/api/estoque/pagina?categoriaId=" + categoria + "&unidade=KG&ordenar=produto&direcao=asc").session(a))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(3)).andExpect(jsonPath("$.valorTotal").value(82))
                .andExpect(jsonPath("$.content[0].produtoNome").value("Alfa"));
        mvc.perform(get("/api/estoque/pagina?situacao=VENCIDO").session(a)).andExpect(status().isOk()).andExpect(jsonPath("$.content[0].produtoNome").value("Zeta"));
        mvc.perform(get("/api/estoque/pagina?situacao=PROXIMO").session(a)).andExpect(status().isOk()).andExpect(jsonPath("$.content[0].produtoNome").value("Perto"));
        mvc.perform(get("/api/estoque/pagina?situacao=OK").session(a)).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(1)).andExpect(jsonPath("$.content[0].produtoNome").value("Alfa"));
        mvc.perform(get("/api/estoque/pagina?situacao=BAIXO").session(a)).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(2));
        mvc.perform(get("/api/estoque/pagina?situacao=ABERTO").session(a)).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(get("/api/estoque/pagina?saldo=ZERO").session(a)).andExpect(status().isOk()).andExpect(jsonPath("$.content[0].produtoNome").value("Meio"));
        mvc.perform(get("/api/estoque/pagina?ordenar=situacao").session(a)).andExpect(status().isOk()).andExpect(jsonPath("$.content[0].produtoNome").value("Zeta")).andExpect(jsonPath("$.content[1].produtoNome").value("Perto"));
        for (String coluna : List.of("produto", "categoria", "unidade", "saldo", "valor", "minimo", "situacao"))
            mvc.perform(get("/api/estoque/pagina?ordenar=" + coluna + "&direcao=desc").session(a)).andExpect(status().isOk());

        mvc.perform(get("/api/produtos?ordenar=saldo&direcao=desc&size=1&page=1&categoriaId=" + categoria + "&unidade=KG").session(a))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(3)).andExpect(jsonPath("$.content[0].nome").value("Perto"));
        mvc.perform(delete("/api/produtos/" + zero.get("id").asLong()).session(a).with(csrf())).andExpect(status().isNoContent());
        mvc.perform(get("/api/produtos?ordenar=produto&ativo=INATIVOS&saldo=ZERO").session(a))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(1)).andExpect(jsonPath("$.content[0].nome").value("Meio"));
        mvc.perform(get("/api/produtos?ordenar=produto").session(a)).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(3));
        mvc.perform(get("/api/estoque/pagina?ordenar=senha").session(a)).andExpect(status().isBadRequest());
        mvc.perform(get("/api/produtos?ordenar=saldo&direcao=invalida").session(a)).andExpect(status().isBadRequest());
        registrar("Colunas B", "colunas-b@teste.com", "Teste@12345");
        var b = login("colunas-b@teste.com", "Teste@12345");
        mvc.perform(get("/api/estoque/pagina?categoriaId=" + categoria + "&ordenar=saldo").session(b)).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(get("/api/produtos?ordenar=saldo&categoriaId=" + categoria).session(b)).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(get("/api/estoque/pagina?ordenar=saldo&direcao=desc").session(a)).andExpect(status().isOk()).andExpect(jsonPath("$.content[0].produtoNome").value("Alfa"));
    }

    @Test
    void etiquetasDaNotaRespeitamItensSelecionadosELotesDoMesmoProduto() throws Exception {
        registrar("Etiquetas", "etiquetas@teste.com", "LojaA@12345");
        var sessao = login("etiquetas@teste.com", "LojaA@12345");
        long categoria = criarCategoria(sessao, "Alimentos");
        var documento = NotaFiscalExemplo.xml(NotaFiscalExemplo.CHAVE, "Arroz", "AR1", "KG", "2", "20.00")
                .replace("<total>", """
                    <det nItem="2"><prod><cProd>AR2</cProd><xProd>Arroz</xProd><uCom>KG</uCom><qCom>3</qCom><vProd>20.00</vProd><vDesc>0.00</vDesc></prod></det>
                    <det nItem="3"><prod><cProd>F1</cProd><xProd>Feijao</xProd><uCom>KG</uCom><qCom>1</qCom><vProd>10.00</vProd><vDesc>0.00</vDesc></prod></det>
                    <total>
                    """).replace("<vProd>20.00</vProd><vNF>20.00</vNF>", "<vProd>50.00</vProd><vNF>50.00</vNF>");
        var nota = lerNota(sessao, documento);
        var decisoes = nota.itens().stream().map(i -> new com.estoq.business.notasFiscais.ConfirmarNotaDTO.Item(
                i.id(), i.numero() != 3, null, i.nomeProduto(), categoria, i.unidadeEstoque(),
                i.numero() == 2 ? new java.math.BigDecimal("4") : i.quantidadeNota(),
                java.math.BigDecimal.ONE, i.valorEntrada(), java.time.LocalDate.of(2027, 12, 31), true, true, "FAB-" + i.numero())).toList();
        var body = json.writeValueAsString(new com.estoq.business.notasFiscais.ConfirmarNotaDTO(nota.version(), decisoes, true));
        mvc.perform(post("/api/notas-fiscais/" + nota.id() + "/confirmar").session(sessao).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk());
        var resultado = mvc.perform(get("/api/notas-fiscais/" + nota.id() + "/etiquetas").session(sessao))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].quantidadeRecebida").value(2))
                .andExpect(jsonPath("$[1].quantidadeRecebida").value(4))
                .andExpect(jsonPath("$[0].lote.loteFabricante").value("FAB-1"))
                .andExpect(jsonPath("$[1].lote.loteFabricante").value("FAB-2"))
                .andExpect(jsonPath("$[0].lote.dataValidade").value("2027-12-31")).andReturn();
        var etiquetas = json.readTree(resultado.getResponse().getContentAsString());
        assertThat(etiquetas.get(0).get("lote").get("id").asLong()).isNotEqualTo(etiquetas.get(1).get("lote").get("id").asLong());
        assertThat(etiquetas.get(0).get("lote").get("produtoId").asLong()).isEqualTo(etiquetas.get(1).get("lote").get("produtoId").asLong());
        mvc.perform(get("/api/estoque").session(sessao)).andExpect(jsonPath("$[0].saldoAtual").value(6));
    }

    @Test
    void reanaliseInvalidaConfirmacaoAbertaEmOutraAba() throws Exception {
        registrar("Revisão de nota", "revisao-nota@teste.com", "LojaA@12345");
        var sessao = login("revisao-nota@teste.com", "LojaA@12345");
        var xml = NotaFiscalExemplo.xml(NotaFiscalExemplo.CHAVE,"BEB GAISE H2O LIMAO","BE1","KG","2","20.00");
        var antiga = lerNota(sessao,xml);
        var atual = lerNota(sessao,xml);
        assertTrue(atual.version() > antiga.version());
        mvc.perform(post("/api/notas-fiscais/" + antiga.id() + "/confirmar").session(sessao).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(confirmarNota(antiga,null)))
                .andExpect(status().isConflict());
        mvc.perform(get("/api/produtos").session(sessao)).andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(post("/api/notas-fiscais/" + atual.id() + "/confirmar").session(sessao).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(confirmarNota(atual,null)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.confirmada").value(true));
    }

    @Test
    void confirmacoesConcorrentesNaoDuplicamEntrada() throws Exception {
        registrar("Importação simultânea", "nota-simultanea@teste.com", "LojaA@12345");
        var sessao = login("nota-simultanea@teste.com", "LojaA@12345");
        long categoria = criarCategoria(sessao, "Alimentos");
        var nota = lerNota(sessao, NotaFiscalExemplo.xml(NotaFiscalExemplo.CHAVE,"Arroz","AR1","KG","2","20.00"));
        var corpo = confirmarNota(nota,categoria);
        try(var tarefas = java.util.concurrent.Executors.newFixedThreadPool(2)) {
            var partida = new java.util.concurrent.CountDownLatch(1);
            java.util.concurrent.Callable<Integer> confirmar = () -> {
                partida.await();
                return mvc.perform(post("/api/notas-fiscais/" + nota.id() + "/confirmar").session(sessao).with(csrf())
                    .contentType(MediaType.APPLICATION_JSON).content(corpo)).andReturn().getResponse().getStatus();
            };
            var primeira = tarefas.submit(confirmar); var segunda = tarefas.submit(confirmar); partida.countDown();
            org.junit.jupiter.api.Assertions.assertEquals(200,primeira.get(20,java.util.concurrent.TimeUnit.SECONDS));
            org.junit.jupiter.api.Assertions.assertEquals(200,segunda.get(20,java.util.concurrent.TimeUnit.SECONDS));
        }
        mvc.perform(get("/api/produtos?size=100").session(sessao)).andExpect(jsonPath("$.totalElements").value(1));
        mvc.perform(get("/api/estoque").session(sessao)).andExpect(jsonPath("$[0].saldoAtual").value(2));
    }

    @Test
    void notasDiferentesReutilizamCategoriaPadraoConcorrentemente() throws Exception {
        registrar("Categorias automáticas", "categoria-auto@teste.com", "LojaA@12345");
        var sessao=login("categoria-auto@teste.com", "LojaA@12345");
        var primeira=lerNota(sessao,NotaFiscalExemplo.xml(NotaFiscalExemplo.CHAVE,"ARTIGO UM","A1","KG","2","20.00"));
        var segunda=lerNota(sessao,NotaFiscalExemplo.xml(NotaFiscalExemplo.CHAVE.replace("000000011","000000021"),"ARTIGO DOIS","A2","KG","2","20.00"));
        var corpoPrimeira=confirmarNota(primeira,null);var corpoSegunda=confirmarNota(segunda,null);
        try(var tarefas=java.util.concurrent.Executors.newFixedThreadPool(2)) {
            var partida=new java.util.concurrent.CountDownLatch(1);
            java.util.concurrent.Callable<Integer> confirmarPrimeira=() -> {
                partida.await();return mvc.perform(post("/api/notas-fiscais/"+primeira.id()+"/confirmar").session(sessao).with(csrf())
                    .contentType(MediaType.APPLICATION_JSON).content(corpoPrimeira)).andReturn().getResponse().getStatus();
            };
            java.util.concurrent.Callable<Integer> confirmarSegunda=() -> {
                partida.await();return mvc.perform(post("/api/notas-fiscais/"+segunda.id()+"/confirmar").session(sessao).with(csrf())
                    .contentType(MediaType.APPLICATION_JSON).content(corpoSegunda)).andReturn().getResponse().getStatus();
            };
            var a=tarefas.submit(confirmarPrimeira);var b=tarefas.submit(confirmarSegunda);partida.countDown();
            org.junit.jupiter.api.Assertions.assertEquals(200,a.get(20,java.util.concurrent.TimeUnit.SECONDS));
            org.junit.jupiter.api.Assertions.assertEquals(200,b.get(20,java.util.concurrent.TimeUnit.SECONDS));
        }
        var resposta= mvc.perform(get("/api/categorias?size=100").session(sessao))
            .andExpect(jsonPath("$.totalElements").value(13)).andReturn();
        int semClassificacao=0;
        for(var categoria:json.readTree(resposta.getResponse().getContentAsString()).get("content"))
            if(categoria.get("nome").asText().equals("Sem classificação")) semClassificacao++;
        org.junit.jupiter.api.Assertions.assertEquals(1,semClassificacao);
        mvc.perform(get("/api/produtos?size=100").session(sessao)).andExpect(jsonPath("$.totalElements").value(2));
    }

    @Test
    void restauranteVazioImportaPrimeiraNotaComCategoriaSemEscolhaManual() throws Exception {
        registrar("Primeira compra", "primeira-compra@teste.com", "LojaA@12345");
        var sessao=login("primeira-compra@teste.com", "LojaA@12345");
        mvc.perform(get("/api/produtos?size=100").session(sessao)).andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(get("/api/estoque").session(sessao)).andExpect(jsonPath("$.length()").value(0));
        var nota=lerNota(sessao,NotaFiscalExemplo.xml(NotaFiscalExemplo.CHAVE,"ARROZ 5KG","A1","KG","2","20.00"));
        org.junit.jupiter.api.Assertions.assertNotNull(nota.itens().getFirst().categoriaId());
        mvc.perform(get("/api/categorias/"+nota.itens().getFirst().categoriaId()).session(sessao))
            .andExpect(jsonPath("$.nome").value("Grãos"));
        mvc.perform(post("/api/notas-fiscais/"+nota.id()+"/confirmar").session(sessao).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(confirmarNota(nota,null)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.confirmada").value(true));
        mvc.perform(get("/api/produtos?size=100").session(sessao)).andExpect(jsonPath("$.content[0].categoriaNome").value("Grãos"));
        mvc.perform(get("/api/estoque").session(sessao)).andExpect(jsonPath("$[0].saldoAtual").value(2));
    }

    @Test
    void plataformaGovernaRestaurantes() throws Exception {
        registrar("Cantina A", "adm-a@plataforma.com", "LojaA@12345");
        registrar("Cantina B", "adm-b@plataforma.com", "LojaB@12345");

        var plataforma = new UsuarioModel();
        plataforma.setNome("Dono da Plataforma");
        plataforma.setEmail("plataforma@teste.com");
        plataforma.setSenha(encoder.encode("Plat@12345"));
        plataforma.setPerfil(Perfil.PLATAFORMA);
        usuarios.saveAndFlush(plataforma);
        var sessaoPlat = login("plataforma@teste.com", "Plat@12345");

        // PLATAFORMA enxerga os dois restaurantes, com a contagem real de usuários de cada um.
        var lista = mvc.perform(get("/api/plataforma/restaurantes").session(sessaoPlat))
                .andExpect(status().isOk()).andReturn();
        JsonNode restaurantesJson = json.readTree(lista.getResponse().getContentAsString());
        assertThat(restaurantesJson).hasSize(2);
        long idB = -1;
        for (JsonNode r : restaurantesJson) {
            if ("Cantina B".equals(r.get("nome").asText())) {
                idB = r.get("id").asLong();
                assertThat(r.get("totalUsuarios").asLong()).isEqualTo(1);
            }
            if ("Cantina A".equals(r.get("nome").asText())) {
                assertThat(r.get("totalUsuarios").asLong()).isEqualTo(1);
            }
        }
        assertThat(idB).isPositive();

        // Suspende a loja B: o administrador dela perde o acesso na hora.
        mvc.perform(put("/api/plataforma/restaurantes/" + idB).session(sessaoPlat).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":false}"))
                .andExpect(status().isOk());
        mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"adm-b@plataforma.com\",\"senha\":\"LojaB@12345\"}"))
                .andExpect(status().isUnauthorized());

        // Redefine a senha do administrador de B.
        mvc.perform(post("/api/plataforma/restaurantes/" + idB + "/redefinir-admin")
                .session(sessaoPlat).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"senha\":\"NovaSenha@12345\"}"))
                .andExpect(status().isOk());
        mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"adm-b@plataforma.com\",\"senha\":\"NovaSenha@12345\"}"))
                .andExpect(status().isUnauthorized()); // loja segue suspensa
        mvc.perform(put("/api/plataforma/restaurantes/" + idB).session(sessaoPlat).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":true}"))
                .andExpect(status().isOk());
        login("adm-b@plataforma.com", "NovaSenha@12345");

        // Loja comum não tem acesso ao painel da plataforma.
        var sessaoA = login("adm-a@plataforma.com", "LojaA@12345");
        mvc.perform(get("/api/plataforma/restaurantes").session(sessaoA))
                .andExpect(status().isForbidden());
    }
}
