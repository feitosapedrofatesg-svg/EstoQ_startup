-- Executar após cargas que informam IDs explicitamente, no banco de destino.
-- Preserva os registros e os contadores que já estão à frente dos IDs usados.
-- O bloqueio impede novas gravações na tabela durante a conferência do contador.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout = '5s';
DO $$
DECLARE
    item record;
    maior_id bigint;
    ultimo_id bigint;
    usado boolean;
    sequencia text;
BEGIN
    FOR item IN
        SELECT c.table_schema, c.table_name, c.column_name
        FROM information_schema.columns c
        WHERE c.table_schema = 'estoq_v2'
          AND pg_get_serial_sequence(format('%I.%I', c.table_schema, c.table_name), c.column_name) IS NOT NULL
        ORDER BY c.table_name, c.column_name
    LOOP
        sequencia := pg_get_serial_sequence(format('%I.%I', item.table_schema, item.table_name), item.column_name);
        EXECUTE format('LOCK TABLE %I.%I IN SHARE ROW EXCLUSIVE MODE', item.table_schema, item.table_name);
        EXECUTE format('SELECT max(%I) FROM %I.%I', item.column_name, item.table_schema, item.table_name) INTO maior_id;
        EXECUTE format('SELECT last_value, is_called FROM %s', sequencia) INTO ultimo_id, usado;
        IF maior_id IS NOT NULL AND (ultimo_id < maior_id OR (ultimo_id = maior_id AND NOT usado)) THEN
            PERFORM setval(sequencia::regclass, maior_id, true);
            RAISE NOTICE '%: contador corrigido de % para %', item.table_name, ultimo_id, maior_id;
        END IF;
    END LOOP;
END $$;
COMMIT;
