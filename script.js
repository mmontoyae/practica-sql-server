const exercises = [
{id:'p1',topic:'procedimientos',mode:'completar',title:'Plantilla de validación con EXISTS',prompt:'Completa las palabras clave faltantes de este procedimiento que verifica si un registro existe.',
template:`CREATE {{b1}} dbo.sp_consulta_registro
    @p_id INT
AS
BEGIN
    IF {{b2}} (SELECT 1 FROM tabla WHERE id = @p_id)
        {{b3}} * FROM tabla WHERE id = @p_id
    ELSE
        PRINT 'El registro no existe'
END`,
blanks:{b1:'PROCEDURE',b2:'EXISTS',b3:'SELECT'}},
{id:'p2',topic:'procedimientos',mode:'completar',title:'Patrón de transacción con manejo de errores',prompt:'Completa el bloque estándar de TRY/CATCH con transacción que usas en casi todos tus procedimientos.',
template:`CREATE PROCEDURE dbo.sp_actualiza_datos AS
BEGIN
    BEGIN {{b1}}
        BEGIN TRANSACTION
            -- operaciones de INSERT, UPDATE o DELETE
        IF @@TRANCOUNT > 0
            {{b2}}
    END TRY
    BEGIN {{b3}}
        IF @@TRANCOUNT > 0
        BEGIN
            {{b4}}
            EXEC sp_inserta_errores
        END
    END CATCH
END`,
blanks:{b1:'TRY',b2:'COMMIT',b3:'CATCH',b4:'ROLLBACK'}},
{id:'p3',topic:'procedimientos',mode:'escribir',title:'Espacios físicos de una institución',prompt:'Crea un procedimiento almacenado que reciba el id de una institución y muestre todos los espacios físicos asociados a ella. Si la institución no existe, debe mostrar un mensaje indicándolo.',
solution:`CREATE PROCEDURE dbo.sp_espacios_por_institucion
    @p_id_institucion INT
AS
BEGIN
    IF EXISTS (SELECT 1 FROM institucion WHERE id_institucion = @p_id_institucion)
        SELECT * FROM espacio_fisico WHERE id_institucion = @p_id_institucion
    ELSE
        PRINT 'La institución no existe'
END`},
{id:'p4',topic:'procedimientos',mode:'escribir',title:'Inactivar territorio sin hijos activos',prompt:'Crea un procedimiento, con manejo de transacción y errores, que reciba un id_territorio y cambie su estado a I, solo si no tiene territorios hijos con estado A.',
solution:`CREATE PROCEDURE dbo.sp_inactiva_territorio
    @p_id_territorio INT
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION

            IF NOT EXISTS (SELECT 1 FROM territorio WHERE id_padre = @p_id_territorio AND estado = 'A')
                UPDATE territorio SET estado = 'I' WHERE id_territorio = @p_id_territorio
            ELSE
                PRINT 'No se puede inactivar, tiene territorios hijos activos'

        IF @@TRANCOUNT > 0
            COMMIT
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
        BEGIN
            ROLLBACK
            EXEC sp_inserta_errores
        END
    END CATCH
END`},
{id:'p5',topic:'procedimientos',mode:'escribir',title:'Reasignar padre de un territorio',prompt:'Crea un procedimiento que reciba un id_padre_nuevo y un id_territorio, y le asigne el nuevo padre: primero inactiva el registro actual y luego inserta uno nuevo con el mismo tipo y descripción, apuntando al nuevo padre.',
solution:`CREATE PROCEDURE dbo.sp_cambia_padre_territorio
    @p_id_padre_nuevo INT,
    @p_id_territorio INT
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION
            DECLARE @v_tipo INT, @v_descripcion NVARCHAR(150)

            IF EXISTS (SELECT 1 FROM territorio WHERE id_territorio = @p_id_territorio)
               AND EXISTS (SELECT 1 FROM territorio WHERE id_territorio = @p_id_padre_nuevo)
            BEGIN
                UPDATE territorio SET estado = 'I' WHERE id_territorio = @p_id_territorio

                SELECT @v_tipo = id_tipo_territorio, @v_descripcion = descripcion
                FROM territorio WHERE id_territorio = @p_id_territorio

                INSERT INTO territorio (id_padre, id_tipo_territorio, descripcion, estado)
                VALUES (@p_id_padre_nuevo, @v_tipo, @v_descripcion, 'A')
            END
            ELSE
                PRINT 'El territorio o el nuevo padre no existen'

        IF @@TRANCOUNT > 0
            COMMIT
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
        BEGIN
            ROLLBACK
            EXEC sp_inserta_errores
        END
    END CATCH
END`},
{id:'f1',topic:'funciones',mode:'completar',title:'Función escalar',prompt:'Completa la plantilla de una función escalar, que devuelve un solo valor.',
template:`CREATE {{b1}} dbo.fn_nivel_territorio (@p_id INT)
{{b2}} INT
AS
BEGIN
    DECLARE @v_resultado INT
    SELECT @v_resultado = nivel FROM vw_jerarquia_territorio WHERE id_territorio = @p_id
    {{b3}} @v_resultado
END`,
blanks:{b1:'FUNCTION',b2:'RETURNS',b3:'RETURN'}},
{id:'f2',topic:'funciones',mode:'completar',title:'Función de tabla en línea',prompt:'Completa la plantilla de una función de tabla en línea (un solo SELECT, se usa como una tabla).',
template:`CREATE FUNCTION dbo.fn_hijos_espacio (@p_id INT)
RETURNS {{b1}}
AS
{{b2}}
(
    SELECT * FROM espacio_fisico WHERE id_padre = @p_id
)`,
blanks:{b1:'TABLE',b2:'RETURN'}},
{id:'f3',topic:'funciones',mode:'completar',title:'Función de tabla multi-declaración',prompt:'Completa la plantilla de una función de tabla multi-declaración (varios pasos antes de devolver el resultado).',
template:`CREATE FUNCTION dbo.fn_espacios_activos (@p_id INT)
RETURNS @resultado {{b1}} (id INT, descripcion NVARCHAR(150))
AS
BEGIN
    {{b2}} INTO @resultado
    SELECT id_espacio_fisico, descripcion
    FROM espacio_fisico
    WHERE id_institucion = @p_id AND estado = 'A'

    {{b3}}
END`,
blanks:{b1:'TABLE',b2:'INSERT',b3:'RETURN'}},
{id:'f4',topic:'funciones',mode:'escribir',title:'Contar hijos directos',prompt:'Crea una función escalar que reciba un id_espacio_fisico y devuelva cuántos espacios físicos hijos directos tiene.',
solution:`CREATE FUNCTION dbo.fn_cuenta_hijos (@p_id_espacio_fisico INT)
RETURNS INT
AS
BEGIN
    DECLARE @v_cantidad INT

    SELECT @v_cantidad = COUNT(*)
    FROM espacio_fisico
    WHERE id_padre = @p_id_espacio_fisico

    RETURN @v_cantidad
END`},
{id:'f5',topic:'funciones',mode:'escribir',title:'Espacios activos de una institución',prompt:'Crea una función de tabla en línea que reciba un id_institucion y devuelva todos los espacios físicos activos (estado A) asociados a ella.',
solution:`CREATE FUNCTION dbo.fn_espacios_activos_institucion (@p_id_institucion INT)
RETURNS TABLE
AS
RETURN
(
    SELECT id_espacio_fisico, descripcion, id_tipo_espacio_fisico
    FROM espacio_fisico
    WHERE id_institucion = @p_id_institucion AND estado = 'A'
)`},
{id:'c1',topic:'cursores',mode:'completar',title:'Plantilla básica de un cursor',prompt:'Completa las palabras clave que faltan en este cursor que recorre los territorios activos.',
template:`DECLARE @v_descripcion NVARCHAR(150)

DECLARE cur_territorio {{b1}} FOR
    SELECT descripcion FROM territorio WHERE estado = 'A'

{{b2}} cur_territorio
FETCH NEXT FROM cur_territorio INTO @v_descripcion

WHILE {{b3}} = 0
BEGIN
    PRINT @v_descripcion
    FETCH NEXT FROM cur_territorio INTO @v_descripcion
END

{{b4}} cur_territorio
DEALLOCATE cur_territorio`,
blanks:{b1:'CURSOR',b2:'OPEN',b3:'@@FETCH_STATUS',b4:'CLOSE'}},
{id:'c2',topic:'cursores',mode:'completar',title:'Cursor con varias columnas',prompt:'Completa este cursor que recorre espacios físicos trayendo dos columnas a la vez.',
template:`DECLARE @v_id INT, @v_descripcion NVARCHAR(150)

DECLARE cur_espacios CURSOR FOR
    SELECT id_espacio_fisico, descripcion FROM espacio_fisico WHERE estado = 'A'

OPEN cur_espacios
FETCH NEXT FROM cur_espacios {{b1}} @v_id, @v_descripcion

WHILE @@FETCH_STATUS = 0
BEGIN
    PRINT CAST(@v_id AS VARCHAR) + ' - ' + @v_descripcion
    {{b2}} NEXT FROM cur_espacios INTO @v_id, @v_descripcion
END

CLOSE cur_espacios
{{b3}} cur_espacios`,
blanks:{b1:'INTO',b2:'FETCH',b3:'DEALLOCATE'}},
{id:'c3',topic:'cursores',mode:'escribir',title:'Imprimir territorios con su nivel',prompt:'Crea un procedimiento que use un cursor para recorrer todos los territorios activos (usando la vista vw_jerarquia_territorio) e imprimir su descripción junto con su nivel.',
solution:`CREATE PROCEDURE dbo.sp_imprime_territorios AS
BEGIN
    DECLARE @v_territorio NVARCHAR(150), @v_nivel INT

    DECLARE cur_territorio CURSOR FOR
        SELECT territorio, nivel FROM vw_jerarquia_territorio WHERE estado = 'A'

    OPEN cur_territorio
    FETCH NEXT FROM cur_territorio INTO @v_territorio, @v_nivel

    WHILE @@FETCH_STATUS = 0
    BEGIN
        PRINT @v_territorio + ' - Nivel: ' + CAST(@v_nivel AS VARCHAR)
        FETCH NEXT FROM cur_territorio INTO @v_territorio, @v_nivel
    END

    CLOSE cur_territorio
    DEALLOCATE cur_territorio
END`},
{id:'c4',topic:'cursores',mode:'escribir',title:'Inactivar aulas sin padre',prompt:'Crea un procedimiento que use un cursor para recorrer los espacios físicos de tipo Aulas (id_tipo_espacio_fisico = 2) y actualizar su estado a I cuando no tengan un id_padre asignado.',
solution:`CREATE PROCEDURE dbo.sp_inactiva_aulas_sin_padre AS
BEGIN
    DECLARE @v_id INT

    DECLARE cur_aulas CURSOR FOR
        SELECT id_espacio_fisico
        FROM espacio_fisico
        WHERE id_tipo_espacio_fisico = 2 AND id_padre IS NULL

    OPEN cur_aulas
    FETCH NEXT FROM cur_aulas INTO @v_id

    WHILE @@FETCH_STATUS = 0
    BEGIN
        UPDATE espacio_fisico SET estado = 'I' WHERE id_espacio_fisico = @v_id
        FETCH NEXT FROM cur_aulas INTO @v_id
    END

    CLOSE cur_aulas
    DEALLOCATE cur_aulas
END`},
{id:'c5',topic:'cursores',mode:'escribir',title:'Cursor con manejo de errores',prompt:'Crea un procedimiento con manejo de errores (TRY/CATCH y transacción) que use un cursor para recorrer las instituciones e imprimir cuántos espacios físicos activos tiene cada una.',
solution:`CREATE PROCEDURE dbo.sp_cuenta_espacios_por_institucion AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION
            DECLARE @v_id_institucion INT, @v_descripcion NVARCHAR(150), @v_cantidad INT

            DECLARE cur_instituciones CURSOR FOR
                SELECT id_institucion, descripcion FROM institucion WHERE estado = 'A'

            OPEN cur_instituciones
            FETCH NEXT FROM cur_instituciones INTO @v_id_institucion, @v_descripcion

            WHILE @@FETCH_STATUS = 0
            BEGIN
                SELECT @v_cantidad = COUNT(*)
                FROM espacio_fisico
                WHERE id_institucion = @v_id_institucion AND estado = 'A'

                PRINT @v_descripcion + ': ' + CAST(@v_cantidad AS VARCHAR)

                FETCH NEXT FROM cur_instituciones INTO @v_id_institucion, @v_descripcion
            END

            CLOSE cur_instituciones
            DEALLOCATE cur_instituciones

        IF @@TRANCOUNT > 0
            COMMIT
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
        BEGIN
            ROLLBACK
            EXEC sp_inserta_errores
        END
    END CATCH
END`},
{id:'p6',topic:'procedimientos',mode:'completar',title:'Verificar existencia con contador',prompt:'Completa este procedimiento que verifica si un territorio existe, usando la variante de contar filas (en vez de EXISTS).',
template:`CREATE PROCEDURE dbo.sp_consulta_territorio
    @p_id_territorio INT
AS
BEGIN
    DECLARE @v_contador INT

    {{b1}} @v_contador = COUNT(*) FROM territorio WHERE id_territorio = @p_id_territorio

    IF @v_contador {{b2}} 1
        SELECT * FROM territorio WHERE id_territorio = @p_id_territorio
    ELSE
        PRINT 'El territorio no existe'
END`,
blanks:{b1:'SELECT',b2:'>='}},
{id:'p7',topic:'procedimientos',mode:'completar',title:'Parámetro de salida (OUTPUT)',prompt:'Completa este procedimiento que devuelve un valor mediante un parámetro de salida.',
template:`CREATE PROCEDURE dbo.sp_cuenta_espacios
    @p_id_institucion INT,
    @p_total INT {{b1}}
AS
BEGIN
    SELECT @p_total = COUNT(*) FROM espacio_fisico WHERE id_institucion = @p_id_institucion
END`,
blanks:{b1:'OUTPUT'}},
{id:'p8',topic:'procedimientos',mode:'completar',title:'Insertar con valor por defecto',prompt:'Completa esta inserción, recordando el valor que usas por defecto para el estado en tus tablas.',
template:`CREATE PROCEDURE dbo.sp_inserta_tipo_territorio
    @p_descripcion NVARCHAR(100)
AS
BEGIN
    INSERT INTO tipo_territorio (descripcion, estado)
    {{b1}} (@p_descripcion, {{b2}})
END`,
blanks:{b1:'VALUES',b2:"'A'"}},
{id:'p9',topic:'procedimientos',mode:'completar',title:'Llamar a otro procedimiento desde el CATCH',prompt:'Completa la instrucción que ejecuta el procedimiento de registro de errores.',
template:`CREATE PROCEDURE dbo.sp_proceso_completo AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION
            DELETE FROM espacio_fisico WHERE estado = 'I'
        IF @@TRANCOUNT > 0
            COMMIT
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
        BEGIN
            ROLLBACK
            {{b1}} sp_inserta_errores
        END
    END CATCH
END`,
blanks:{b1:'EXEC'}},
{id:'p10',topic:'procedimientos',mode:'escribir',title:'Territorios por tipo',prompt:'Crea un procedimiento que reciba un id_tipo_territorio y liste todos los territorios de ese tipo que estén activos.',
solution:`CREATE PROCEDURE dbo.sp_territorios_por_tipo
    @p_id_tipo_territorio INT
AS
BEGIN
    SELECT * FROM territorio
    WHERE id_tipo_territorio = @p_id_tipo_territorio AND estado = 'A'
END`},
{id:'p11',topic:'procedimientos',mode:'escribir',title:'Insertar institución sin duplicar',prompt:'Crea un procedimiento, con transacción y manejo de errores, que reciba la descripción de una institución y su id_territorio, y la inserte solo si no existe ya una institución con esa misma descripción.',
solution:`CREATE PROCEDURE dbo.sp_inserta_institucion
    @p_descripcion NVARCHAR(150),
    @p_id_territorio INT
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION

            IF NOT EXISTS (SELECT 1 FROM institucion WHERE descripcion = @p_descripcion)
                INSERT INTO institucion (id_territorio, descripcion, estado)
                VALUES (@p_id_territorio, @p_descripcion, 'A')
            ELSE
                PRINT 'Ya existe una institución con esa descripción'

        IF @@TRANCOUNT > 0
            COMMIT
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
        BEGIN
            ROLLBACK
            EXEC sp_inserta_errores
        END
    END CATCH
END`},
{id:'p12',topic:'procedimientos',mode:'escribir',title:'Contar espacios activos con parámetro de salida',prompt:'Crea un procedimiento con un parámetro de salida (OUTPUT) que reciba un id_institucion y devuelva por ese parámetro la cantidad de espacios físicos activos que tiene.',
solution:`CREATE PROCEDURE dbo.sp_cuenta_espacios_activos
    @p_id_institucion INT,
    @p_total INT OUTPUT
AS
BEGIN
    SELECT @p_total = COUNT(*)
    FROM espacio_fisico
    WHERE id_institucion = @p_id_institucion AND estado = 'A'
END`},
{id:'p13',topic:'procedimientos',mode:'escribir',title:'Eliminar espacio físico sin hijos',prompt:'Crea un procedimiento, con manejo de transacción y errores, que reciba un id_espacio_fisico y lo elimine, solo si no tiene espacios físicos hijos.',
solution:`CREATE PROCEDURE dbo.sp_elimina_espacio_fisico
    @p_id_espacio_fisico INT
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION

            IF NOT EXISTS (SELECT 1 FROM espacio_fisico WHERE id_padre = @p_id_espacio_fisico)
                DELETE FROM espacio_fisico WHERE id_espacio_fisico = @p_id_espacio_fisico
            ELSE
                PRINT 'No se puede eliminar, tiene espacios físicos hijos'

        IF @@TRANCOUNT > 0
            COMMIT
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
        BEGIN
            ROLLBACK
            EXEC sp_inserta_errores
        END
    END CATCH
END`},
{id:'p14',topic:'procedimientos',mode:'escribir',title:'Actualizar descripción de un territorio',prompt:'Crea un procedimiento que reciba un id_territorio y una nueva descripción, y la actualice, validando primero que el territorio exista.',
solution:`CREATE PROCEDURE dbo.sp_actualiza_descripcion_territorio
    @p_id_territorio INT,
    @p_descripcion NVARCHAR(150)
AS
BEGIN
    IF EXISTS (SELECT 1 FROM territorio WHERE id_territorio = @p_id_territorio)
        UPDATE territorio SET descripcion = @p_descripcion WHERE id_territorio = @p_id_territorio
    ELSE
        PRINT 'El territorio no existe'
END`},
{id:'p15',topic:'procedimientos',mode:'escribir',title:'Contar hijos por tipo',prompt:'Crea un procedimiento que reciba un id_padre y un id_tipo_espacio_fisico, y devuelva cuántos espacios físicos hijos de ese padre son de ese tipo.',
solution:`CREATE PROCEDURE dbo.sp_cuenta_hijos_por_tipo
    @p_id_padre INT,
    @p_id_tipo_espacio_fisico INT
AS
BEGIN
    SELECT COUNT(*) AS total_hijos
    FROM espacio_fisico
    WHERE id_padre = @p_id_padre AND id_tipo_espacio_fisico = @p_id_tipo_espacio_fisico
END`},
{id:'f6',topic:'funciones',mode:'completar',title:'Función escalar que devuelve el estado',prompt:'Completa esta función escalar que consulta el estado de un territorio.',
template:`CREATE FUNCTION dbo.fn_estado_territorio (@p_id_territorio INT)
RETURNS CHAR(1)
AS
BEGIN
    DECLARE @v_estado CHAR(1)
    {{b1}} @v_estado = estado FROM territorio WHERE id_territorio = @p_id_territorio
    RETURN @v_estado
END`,
blanks:{b1:'SELECT'}},
{id:'f7',topic:'funciones',mode:'completar',title:'Función de tabla en línea con filtro',prompt:'Completa esta función de tabla en línea que filtra territorios por tipo y estado.',
template:`CREATE FUNCTION dbo.fn_territorios_por_tipo (@p_id_tipo_territorio INT)
RETURNS TABLE
AS
RETURN
(
    SELECT * FROM territorio
    {{b1}} id_tipo_territorio = @p_id_tipo_territorio AND estado = 'A'
)`,
blanks:{b1:'WHERE'}},
{id:'f8',topic:'funciones',mode:'completar',title:'Función escalar que devuelve BIT',prompt:'Completa esta función que indica si un territorio tiene hijos, devolviendo 1 o 0.',
template:`CREATE FUNCTION dbo.fn_tiene_hijos (@p_id_territorio INT)
RETURNS BIT
AS
BEGIN
    DECLARE @v_resultado BIT

    IF EXISTS (SELECT 1 FROM territorio WHERE id_padre = @p_id_territorio)
        SET @v_resultado = {{b1}}
    ELSE
        SET @v_resultado = {{b2}}

    RETURN @v_resultado
END`,
blanks:{b1:'1',b2:'0'}},
{id:'f9',topic:'funciones',mode:'completar',title:'Función de tabla multi-declaración',prompt:'Completa esta función de tabla multi-declaración que devuelve las instituciones activas.',
template:`CREATE FUNCTION dbo.fn_instituciones_activas ()
RETURNS @resultado TABLE (id INT, descripcion NVARCHAR(150))
AS
BEGIN
    INSERT INTO @resultado
    {{b1}} id_institucion, descripcion
    FROM institucion
    WHERE estado = 'A'

    RETURN
END`,
blanks:{b1:'SELECT'}},
{id:'f10',topic:'funciones',mode:'escribir',title:'Tipo de territorio',prompt:'Crea una función escalar que reciba un id_territorio y devuelva el tipo_territorio (descripción) al que pertenece, usando la vista vw_jerarquia_territorio.',
solution:`CREATE FUNCTION dbo.fn_tipo_territorio (@p_id_territorio INT)
RETURNS NVARCHAR(100)
AS
BEGIN
    DECLARE @v_tipo NVARCHAR(100)

    SELECT @v_tipo = tipo_territorio
    FROM vw_jerarquia_territorio
    WHERE id_territorio = @p_id_territorio

    RETURN @v_tipo
END`},
{id:'f11',topic:'funciones',mode:'escribir',title:'Espacios activos por tipo',prompt:'Crea una función de tabla en línea que reciba un id_tipo_espacio_fisico y devuelva todos los espacios físicos de ese tipo que estén activos.',
solution:`CREATE FUNCTION dbo.fn_espacios_por_tipo (@p_id_tipo_espacio_fisico INT)
RETURNS TABLE
AS
RETURN
(
    SELECT * FROM espacio_fisico
    WHERE id_tipo_espacio_fisico = @p_id_tipo_espacio_fisico AND estado = 'A'
)`},
{id:'f12',topic:'funciones',mode:'escribir',title:'Verificar si tiene espacios registrados',prompt:'Crea una función escalar que reciba un id_institucion y devuelva 1 si tiene al menos un espacio físico registrado, o 0 si no tiene ninguno.',
solution:`CREATE FUNCTION dbo.fn_tiene_espacios (@p_id_institucion INT)
RETURNS BIT
AS
BEGIN
    DECLARE @v_resultado BIT

    IF EXISTS (SELECT 1 FROM espacio_fisico WHERE id_institucion = @p_id_institucion)
        SET @v_resultado = 1
    ELSE
        SET @v_resultado = 0

    RETURN @v_resultado
END`},
{id:'f13',topic:'funciones',mode:'escribir',title:'Hijos de un territorio con su tipo',prompt:'Crea una función de tabla multi-declaración que reciba un id_padre de territorio y devuelva sus territorios hijos junto con la descripción de su tipo de territorio.',
solution:`CREATE FUNCTION dbo.fn_hijos_territorio_con_tipo (@p_id_padre INT)
RETURNS @resultado TABLE (id_territorio INT, descripcion NVARCHAR(150), tipo_territorio NVARCHAR(100))
AS
BEGIN
    INSERT INTO @resultado
    SELECT t.id_territorio, t.descripcion, tt.descripcion
    FROM territorio t
    INNER JOIN tipo_territorio tt ON t.id_tipo_territorio = tt.id_tipo_territorio
    WHERE t.id_padre = @p_id_padre

    RETURN
END`},
{id:'f14',topic:'funciones',mode:'escribir',title:'Nivel de un espacio físico',prompt:'Crea una función escalar que reciba un id_espacio_fisico y devuelva su nivel de profundidad en el árbol, usando la vista vw_arbol_espacio_fisico.',
solution:`CREATE FUNCTION dbo.fn_nivel_espacio_fisico (@p_id_espacio_fisico INT)
RETURNS INT
AS
BEGIN
    DECLARE @v_nivel INT

    SELECT @v_nivel = nivel
    FROM vw_arbol_espacio_fisico
    WHERE id_espacio_fisico = @p_id_espacio_fisico

    RETURN @v_nivel
END`},
{id:'f15',topic:'funciones',mode:'escribir',title:'Ruta completa de una institución',prompt:'Crea una función de tabla en línea que reciba un id_institucion y devuelva la ruta completa de esa institución, usando la vista vw_jerarquia_institucion.',
solution:`CREATE FUNCTION dbo.fn_ruta_institucion (@p_id_institucion INT)
RETURNS TABLE
AS
RETURN
(
    SELECT ruta FROM vw_jerarquia_institucion
    WHERE id_institucion = @p_id_institucion
)`},
{id:'c6',topic:'cursores',mode:'completar',title:'Cursor con contador',prompt:'Completa este cursor que cuenta cuántas instituciones activas hay, acumulando en una variable.',
template:`DECLARE @v_descripcion NVARCHAR(150), @v_contador INT = 0

DECLARE cur_instituciones CURSOR FOR
    SELECT descripcion FROM institucion WHERE estado = 'A'

OPEN cur_instituciones
FETCH NEXT FROM cur_instituciones INTO @v_descripcion

WHILE @@FETCH_STATUS = 0
BEGIN
    SET @v_contador = @v_contador {{b1}} 1
    FETCH {{b2}} FROM cur_instituciones INTO @v_descripcion
END

PRINT 'Total instituciones: ' + CAST(@v_contador AS VARCHAR)

CLOSE cur_instituciones
DEALLOCATE cur_instituciones`,
blanks:{b1:'+',b2:'NEXT'}},
{id:'c7',topic:'cursores',mode:'completar',title:'Cursor con JOIN',prompt:'Completa este cursor que recorre espacios físicos junto con su tipo, usando una combinación de tablas.',
template:`DECLARE @v_descripcion NVARCHAR(150), @v_tipo NVARCHAR(100)

DECLARE cur_espacios CURSOR FOR
    SELECT ef.descripcion, tef.descripcion
    FROM espacio_fisico ef
    {{b1}} tipo_espacio_fisico tef ON ef.id_tipo_espacio_fisico = tef.id_tipo_espacio_fisico

OPEN cur_espacios
FETCH NEXT FROM cur_espacios INTO @v_descripcion, @v_tipo

WHILE @@FETCH_STATUS = 0
BEGIN
    PRINT @v_descripcion + ' (' + @v_tipo + ')'
    FETCH NEXT FROM cur_espacios INTO @v_descripcion, @v_tipo
END

CLOSE cur_espacios
{{b2}} cur_espacios`,
blanks:{b1:'INNER JOIN',b2:'DEALLOCATE'}},
{id:'c8',topic:'cursores',mode:'completar',title:'Cursor dentro de un procedimiento con parámetro',prompt:'Completa este procedimiento que usa un cursor filtrado por un parámetro de entrada.',
template:`CREATE PROCEDURE dbo.sp_imprime_espacios_institucion
    @p_id_institucion INT
AS
BEGIN
    DECLARE @v_descripcion NVARCHAR(150)

    DECLARE cur_espacios {{b1}} FOR
        SELECT descripcion FROM espacio_fisico
        WHERE id_institucion = @p_id_institucion AND estado = 'A'

    OPEN cur_espacios
    FETCH NEXT FROM cur_espacios INTO @v_descripcion

    WHILE @@FETCH_STATUS = 0
    BEGIN
        PRINT @v_descripcion
        FETCH NEXT FROM cur_espacios INTO @v_descripcion
    END

    {{b2}} cur_espacios
    DEALLOCATE cur_espacios
END`,
blanks:{b1:'CURSOR',b2:'CLOSE'}},
{id:'c9',topic:'cursores',mode:'completar',title:'Cursor con condición dentro del bucle',prompt:'Completa este cursor que imprime solo los territorios que están inactivos.',
template:`DECLARE @v_id INT, @v_estado CHAR(1)

DECLARE cur_territorios CURSOR FOR
    SELECT id_territorio, estado FROM territorio

OPEN cur_territorios
FETCH NEXT FROM cur_territorios INTO @v_id, @v_estado

WHILE @@FETCH_STATUS = 0
BEGIN
    {{b1}} @v_estado = 'I'
        PRINT 'Territorio inactivo: ' + CAST(@v_id AS VARCHAR)

    FETCH NEXT FROM cur_territorios INTO @v_id, @v_estado
END

CLOSE cur_territorios
DEALLOCATE cur_territorios`,
blanks:{b1:'IF'}},
{id:'c10',topic:'cursores',mode:'escribir',title:'Instituciones con su territorio',prompt:'Crea un procedimiento que use un cursor para recorrer las instituciones activas e imprimir, para cada una, su descripción junto con el nombre del territorio al que pertenece.',
solution:`CREATE PROCEDURE dbo.sp_imprime_instituciones_territorio AS
BEGIN
    DECLARE @v_descripcion NVARCHAR(150), @v_territorio NVARCHAR(150)

    DECLARE cur_instituciones CURSOR FOR
        SELECT i.descripcion, t.descripcion
        FROM institucion i
        INNER JOIN territorio t ON i.id_territorio = t.id_territorio
        WHERE i.estado = 'A'

    OPEN cur_instituciones
    FETCH NEXT FROM cur_instituciones INTO @v_descripcion, @v_territorio

    WHILE @@FETCH_STATUS = 0
    BEGIN
        PRINT @v_descripcion + ' - ' + @v_territorio
        FETCH NEXT FROM cur_instituciones INTO @v_descripcion, @v_territorio
    END

    CLOSE cur_instituciones
    DEALLOCATE cur_instituciones
END`},
{id:'c11',topic:'cursores',mode:'escribir',title:'Cantidad de espacios por tipo',prompt:'Crea un procedimiento que use un cursor para recorrer los tipos de espacio físico y, para cada uno, imprimir cuántos espacios físicos existen de ese tipo.',
solution:`CREATE PROCEDURE dbo.sp_cuenta_espacios_por_tipo AS
BEGIN
    DECLARE @v_id_tipo INT, @v_descripcion NVARCHAR(100), @v_cantidad INT

    DECLARE cur_tipos CURSOR FOR
        SELECT id_tipo_espacio_fisico, descripcion FROM tipo_espacio_fisico WHERE estado = 'A'

    OPEN cur_tipos
    FETCH NEXT FROM cur_tipos INTO @v_id_tipo, @v_descripcion

    WHILE @@FETCH_STATUS = 0
    BEGIN
        SELECT @v_cantidad = COUNT(*)
        FROM espacio_fisico
        WHERE id_tipo_espacio_fisico = @v_id_tipo

        PRINT @v_descripcion + ': ' + CAST(@v_cantidad AS VARCHAR)

        FETCH NEXT FROM cur_tipos INTO @v_id_tipo, @v_descripcion
    END

    CLOSE cur_tipos
    DEALLOCATE cur_tipos
END`},
{id:'c12',topic:'cursores',mode:'escribir',title:'Eliminar territorios inactivos sin hijos',prompt:'Crea un procedimiento con manejo de errores que use un cursor para recorrer los territorios con estado I y eliminarlos, solo si no tienen territorios hijos.',
solution:`CREATE PROCEDURE dbo.sp_elimina_territorios_inactivos AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION
            DECLARE @v_id INT

            DECLARE cur_territorios CURSOR FOR
                SELECT id_territorio FROM territorio WHERE estado = 'I'

            OPEN cur_territorios
            FETCH NEXT FROM cur_territorios INTO @v_id

            WHILE @@FETCH_STATUS = 0
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM territorio WHERE id_padre = @v_id)
                    DELETE FROM territorio WHERE id_territorio = @v_id

                FETCH NEXT FROM cur_territorios INTO @v_id
            END

            CLOSE cur_territorios
            DEALLOCATE cur_territorios

        IF @@TRANCOUNT > 0
            COMMIT
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
        BEGIN
            ROLLBACK
            EXEC sp_inserta_errores
        END
    END CATCH
END`},
{id:'c13',topic:'cursores',mode:'escribir',title:'Contar espacios con padre asignado',prompt:'Crea un procedimiento que use un cursor para recorrer los espacios físicos activos y contar cuántos tienen un espacio físico padre asignado (id_padre no nulo), mostrando el total al final.',
solution:`CREATE PROCEDURE dbo.sp_cuenta_espacios_con_padre AS
BEGIN
    DECLARE @v_id_padre INT, @v_contador INT = 0

    DECLARE cur_espacios CURSOR FOR
        SELECT id_padre FROM espacio_fisico WHERE estado = 'A'

    OPEN cur_espacios
    FETCH NEXT FROM cur_espacios INTO @v_id_padre

    WHILE @@FETCH_STATUS = 0
    BEGIN
        IF @v_id_padre IS NOT NULL
            SET @v_contador = @v_contador + 1

        FETCH NEXT FROM cur_espacios INTO @v_id_padre
    END

    PRINT 'Espacios con padre asignado: ' + CAST(@v_contador AS VARCHAR)

    CLOSE cur_espacios
    DEALLOCATE cur_espacios
END`},
{id:'c14',topic:'cursores',mode:'escribir',title:'Imprimir el log de errores',prompt:'Crea un procedimiento que use un cursor para recorrer las filas de LogErrores y mostrar el número y el mensaje de cada error registrado.',
solution:`CREATE PROCEDURE dbo.sp_imprime_log_errores AS
BEGIN
    DECLARE @v_numero INT, @v_mensaje NVARCHAR(4000)

    DECLARE cur_errores CURSOR FOR
        SELECT ErrorNumber, ErrorMessage FROM LogErrores

    OPEN cur_errores
    FETCH NEXT FROM cur_errores INTO @v_numero, @v_mensaje

    WHILE @@FETCH_STATUS = 0
    BEGIN
        PRINT CAST(@v_numero AS VARCHAR) + ': ' + @v_mensaje
        FETCH NEXT FROM cur_errores INTO @v_numero, @v_mensaje
    END

    CLOSE cur_errores
    DEALLOCATE cur_errores
END`},
{id:'c15',topic:'cursores',mode:'escribir',title:'Inactivar espacios de instituciones inactivas',prompt:'Crea un procedimiento con manejo de errores que use un cursor para recorrer los espacios físicos y actualizar su estado a I para aquellos cuya institución tenga estado I.',
solution:`CREATE PROCEDURE dbo.sp_inactiva_espacios_de_instituciones_inactivas AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION
            DECLARE @v_id_espacio INT

            DECLARE cur_espacios CURSOR FOR
                SELECT id_espacio_fisico FROM espacio_fisico

            OPEN cur_espacios
            FETCH NEXT FROM cur_espacios INTO @v_id_espacio

            WHILE @@FETCH_STATUS = 0
            BEGIN
                IF EXISTS (
                    SELECT 1 FROM institucion i
                    INNER JOIN espacio_fisico ef ON ef.id_institucion = i.id_institucion
                    WHERE ef.id_espacio_fisico = @v_id_espacio AND i.estado = 'I'
                )
                    UPDATE espacio_fisico SET estado = 'I' WHERE id_espacio_fisico = @v_id_espacio

                FETCH NEXT FROM cur_espacios INTO @v_id_espacio
            END

            CLOSE cur_espacios
            DEALLOCATE cur_espacios

        IF @@TRANCOUNT > 0
            COMMIT
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
        BEGIN
            ROLLBACK
            EXEC sp_inserta_errores
        END
    END CATCH
END`},
{id:'c16',topic:'cursores',mode:'completar',title:'Cursores anidados con tabla temporal',prompt:'Completa este procedimiento con un cursor anidado dentro de otro, que calcula la cantidad de espacios físicos por cada combinación de institución y tipo, guardando el resultado en una tabla temporal.',
template:`CREATE PROCEDURE dbo.sp_conteo_institucion_tipo AS
BEGIN
    {{b1}} TABLE #resultado (id_institucion INT, id_tipo INT, cantidad INT)

    DECLARE @id_inst INT
    DECLARE cur_inst CURSOR FOR
        SELECT id_institucion FROM institucion WHERE estado = 'A'
    OPEN cur_inst
    FETCH NEXT FROM cur_inst INTO @id_inst

    WHILE @@FETCH_STATUS = 0
    BEGIN
        DECLARE @id_tipo INT
        DECLARE cur_tipo CURSOR FOR
            SELECT id_tipo_espacio_fisico FROM tipo_espacio_fisico WHERE estado = 'A'
        OPEN cur_tipo
        FETCH NEXT FROM cur_tipo INTO @id_tipo

        WHILE @@FETCH_STATUS = 0
        BEGIN
            DECLARE @cant INT
            SELECT @cant = COUNT(*)
            FROM espacio_fisico
            WHERE id_institucion = @id_inst AND id_tipo_espacio_fisico = @id_tipo

            {{b2}} INTO #resultado VALUES (@id_inst, @id_tipo, @cant)

            FETCH NEXT FROM cur_tipo INTO @id_tipo
        END

        {{b3}} cur_tipo
        DEALLOCATE cur_tipo

        FETCH NEXT FROM cur_inst INTO @id_inst
    END

    CLOSE cur_inst
    DEALLOCATE cur_inst

    SELECT * FROM #resultado
END`,
blanks:{b1:'CREATE',b2:'INSERT',b3:'CLOSE'}},
{id:'c17',topic:'cursores',mode:'escribir',title:'Conteo de espacios por institución y tipo',prompt:'Crea un procedimiento con cursores anidados que recorra cada institución y, dentro de ella, cada tipo de espacio físico. Para cada combinación, calcula la cantidad de espacios físicos y almacena el resultado (id_institucion, id_tipo, cantidad) en una tabla temporal.',
solution:`CREATE PROCEDURE dbo.sp_conteo_institucion_tipo AS
BEGIN
    CREATE TABLE #resultado (id_institucion INT, id_tipo INT, cantidad INT)

    DECLARE @id_inst INT
    DECLARE cur_inst CURSOR FOR
        SELECT id_institucion FROM institucion WHERE estado = 'A'
    OPEN cur_inst
    FETCH NEXT FROM cur_inst INTO @id_inst

    WHILE @@FETCH_STATUS = 0
    BEGIN
        DECLARE @id_tipo INT
        DECLARE cur_tipo CURSOR FOR
            SELECT id_tipo_espacio_fisico FROM tipo_espacio_fisico WHERE estado = 'A'
        OPEN cur_tipo
        FETCH NEXT FROM cur_tipo INTO @id_tipo

        WHILE @@FETCH_STATUS = 0
        BEGIN
            DECLARE @cant INT
            SELECT @cant = COUNT(*)
            FROM espacio_fisico
            WHERE id_institucion = @id_inst AND id_tipo_espacio_fisico = @id_tipo

            INSERT INTO #resultado VALUES (@id_inst, @id_tipo, @cant)

            FETCH NEXT FROM cur_tipo INTO @id_tipo
        END

        CLOSE cur_tipo
        DEALLOCATE cur_tipo

        FETCH NEXT FROM cur_inst INTO @id_inst
    END

    CLOSE cur_inst
    DEALLOCATE cur_inst

    SELECT * FROM #resultado
END`},
{id:'c18',topic:'cursores',mode:'escribir',title:'Conteo de espacios por territorio e institución',prompt:'Crea un procedimiento con cursores anidados que recorra cada territorio y, dentro de él, cada institución que pertenezca a ese territorio. Para cada combinación, cuenta cuántos espacios físicos tiene esa institución y guarda el resultado (id_territorio, id_institucion, cantidad) en una tabla temporal.',
solution:`CREATE PROCEDURE dbo.sp_conteo_territorio_institucion AS
BEGIN
    CREATE TABLE #resultado (id_territorio INT, id_institucion INT, cantidad INT)

    DECLARE @id_terr INT
    DECLARE cur_terr CURSOR FOR
        SELECT id_territorio FROM territorio WHERE estado = 'A'
    OPEN cur_terr
    FETCH NEXT FROM cur_terr INTO @id_terr

    WHILE @@FETCH_STATUS = 0
    BEGIN
        DECLARE @id_inst INT
        DECLARE cur_inst CURSOR FOR
            SELECT id_institucion FROM institucion
            WHERE id_territorio = @id_terr AND estado = 'A'
        OPEN cur_inst
        FETCH NEXT FROM cur_inst INTO @id_inst

        WHILE @@FETCH_STATUS = 0
        BEGIN
            DECLARE @cant INT
            SELECT @cant = COUNT(*)
            FROM espacio_fisico
            WHERE id_institucion = @id_inst

            INSERT INTO #resultado VALUES (@id_terr, @id_inst, @cant)

            FETCH NEXT FROM cur_inst INTO @id_inst
        END

        CLOSE cur_inst
        DEALLOCATE cur_inst

        FETCH NEXT FROM cur_terr INTO @id_terr
    END

    CLOSE cur_terr
    DEALLOCATE cur_terr

    SELECT * FROM #resultado
END`}
];

const SYLLABLES = {
  'CREATE': ['CRE','ATE'],
  'PROCEDURE': ['PRO','CE','DU','RE'],
  'EXISTS': ['EX','ISTS'],
  'SELECT': ['SE','LECT'],
  'TRY': ['TRY'],
  'COMMIT': ['COM','MIT'],
  'CATCH': ['CATCH'],
  'ROLLBACK': ['ROLL','BACK'],
  'FUNCTION': ['FUNC','TION'],
  'RETURNS': ['RE','TURNS'],
  'RETURN': ['RE','TURN'],
  'TABLE': ['TA','BLE'],
  'INSERT': ['IN','SERT'],
  'CURSOR': ['CUR','SOR'],
  'OPEN': ['O','PEN'],
  '@@FETCH_STATUS': ['@@FETCH', '_STATUS'],
  'CLOSE': ['CLOSE'],
  'INTO': ['IN','TO'],
  'FETCH': ['FETCH'],
  'DEALLOCATE': ['DE','AL','LO','CATE'],
  '>=': ['>='],
  'OUTPUT': ['OUT','PUT'],
  'VALUES': ['VA','LUES'],
  'EXEC': ['EX','EC'],
  "'A'": ["'A'"],
  'WHERE': ['WHE','RE'],
  'INNER JOIN': ['INNER','JOIN'],
  '1': ['1'],
  '0': ['0'],
  'IF': ['IF'],
  '+': ['+'],
  'NEXT': ['NEXT']
};

const KEYWORDS = ['CREATE','PROCEDURE','FUNCTION','BEGIN','END','IF','ELSE','EXISTS','SELECT','FROM',
  'WHERE','AND','OR','NOT','INSERT','INTO','UPDATE','SET','DELETE','DECLARE','RETURN','RETURNS','TABLE',
  'CURSOR','OPEN','CLOSE','DEALLOCATE','FETCH','NEXT','WHILE','TRY','CATCH','TRANSACTION','COMMIT',
  'ROLLBACK','EXEC','PRINT','AS','VALUES','OUTPUT','INNER','JOIN'];

let state = { filtered: exercises.slice(), index: 0, correct: 0, attempted: 0, hintAttempts: {} };

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function getSyllables(answer) {
  if (SYLLABLES[answer]) return SYLLABLES[answer];
  const chunks = [];
  for (let i = 0; i < answer.length; i += 2) chunks.push(answer.slice(i, i + 2));
  return chunks;
}
function highlightKeywords(escaped) {
  const pattern = new RegExp('\\b(' + KEYWORDS.join('|') + ')\\b', 'g');
  return escaped.replace(pattern, '<span class="kw">$1</span>');
}
function countLines(text) { return text.split('\n').length; }
function buildLineNumbers(n) {
  let out = '';
  for (let i = 1; i <= n; i++) out += i + (i < n ? '\n' : '');
  return out;
}

function updateSidebarCounts() {
  document.getElementById('count-todos').textContent = exercises.length;
  document.getElementById('count-procedimientos').textContent = exercises.filter(e => e.topic === 'procedimientos').length;
  document.getElementById('count-funciones').textContent = exercises.filter(e => e.topic === 'funciones').length;
  document.getElementById('count-cursores').textContent = exercises.filter(e => e.topic === 'cursores').length;
}

function render() {
  const ex = state.filtered[state.index];
  state.hintAttempts = {};
  document.getElementById('status-exercise').textContent = 'Ejercicio ' + (state.index + 1) + ' de ' + state.filtered.length;
  const editor = document.getElementById('editor');

  let html = '<div>'
    + '<span class="badge ' + ex.topic + '">' + capitalize(ex.topic) + '</span>'
    + '<span class="mode-label">' + (ex.mode === 'completar' ? 'Completar código' : 'Escribir código') + '</span>'
    + '</div>'
    + '<p class="exercise-title">' + ex.title + '</p>'
    + '<p class="exercise-prompt">' + ex.prompt + '</p>';

  if (ex.mode === 'completar') {
    let escaped = escapeHtml(ex.template);
    escaped = highlightKeywords(escaped);
    escaped = escaped.replace(/\{\{(\w+)\}\}/g, function (m, key) {
      return '<input type="text" class="blank-input" data-blank="' + key + '" autocomplete="off" spellcheck="false">'
        + '<span class="hint" data-hint-for="' + key + '"></span>';
    });
    const lineCount = countLines(ex.template);
    html += '<div class="code-block">'
      + '<div class="line-numbers">' + buildLineNumbers(lineCount) + '</div>'
      + '<div class="code-content">' + escaped + '</div>'
      + '</div>'
      + '<div class="action-row">'
      + '<button id="check-btn" class="btn">Verificar</button>'
      + '<span id="feedback" class="feedback"></span>'
      + '</div>';
  } else {
    html += '<div class="textarea-wrap">'
      + '<div class="textarea-gutter" id="gutter">' + buildLineNumbers(8) + '</div>'
      + '<textarea id="answer-area" rows="8" spellcheck="false" placeholder="Escribe tu código aquí..."></textarea>'
      + '</div>'
      + '<div class="action-row">'
      + '<button id="reveal-btn" class="btn">Ver solución</button>'
      + '</div>'
      + '<pre class="solution-box" id="solution-box">' + escapeHtml(ex.solution) + '</pre>'
      + '<div class="self-grade" id="self-grade">'
      + '<span class="feedback">¿Lo hiciste bien?</span>'
      + '<button id="mark-correct" class="btn success-btn">Correcto</button>'
      + '<button id="mark-incorrect" class="btn danger-btn">Incorrecto</button>'
      + '</div>';
  }

  editor.innerHTML = html;
  attachHandlers(ex);
}

function attachHandlers(ex) {
  if (ex.mode === 'completar') {
    document.getElementById('check-btn').onclick = function () {
      let allCorrect = true;
      document.querySelectorAll('.blank-input').forEach(function (inp) {
        const key = inp.dataset.blank;
        const expected = (ex.blanks[key] || '').trim().toUpperCase();
        const got = inp.value.trim().toUpperCase();
        const hintSpan = document.querySelector('[data-hint-for="' + key + '"]');
        if (got === expected) {
          inp.classList.remove('incorrect');
          inp.classList.add('correct');
          if (hintSpan) hintSpan.textContent = '';
        } else {
          inp.classList.remove('correct');
          inp.classList.add('incorrect');
          allCorrect = false;
          state.hintAttempts[key] = (state.hintAttempts[key] || 0) + 1;
          const syllables = getSyllables(expected);
          const shown = syllables.slice(0, state.hintAttempts[key]).join('-');
          if (hintSpan) hintSpan.textContent = '-- pista: ' + shown;
        }
      });
      state.attempted++;
      if (allCorrect) state.correct++;
      updateScore();
      const fb = document.getElementById('feedback');
      fb.textContent = allCorrect ? 'Todo correcto' : 'Revisa los campos en rojo';
      fb.style.color = allCorrect ? 'var(--success)' : 'var(--danger)';
    };
  } else {
    const textarea = document.getElementById('answer-area');
    const gutter = document.getElementById('gutter');
    textarea.addEventListener('input', function () {
      const lines = Math.max(8, textarea.value.split('\n').length);
      gutter.textContent = buildLineNumbers(lines);
    });
    textarea.addEventListener('scroll', function () {
      gutter.scrollTop = textarea.scrollTop;
    });
    document.getElementById('reveal-btn').onclick = function () {
      document.getElementById('solution-box').style.display = 'block';
      document.getElementById('self-grade').style.display = 'flex';
    };
    document.getElementById('mark-correct').onclick = function () {
      state.attempted++; state.correct++; updateScore(); goNext();
    };
    document.getElementById('mark-incorrect').onclick = function () {
      state.attempted++; updateScore(); goNext();
    };
  }
}

function updateScore() {
  document.getElementById('status-score').textContent = 'Puntaje: ' + state.correct + ' / ' + state.attempted;
}
function goNext() { state.index = (state.index + 1) % state.filtered.length; render(); }
function goPrev() { state.index = (state.index - 1 + state.filtered.length) % state.filtered.length; render(); }

document.getElementById('next-btn').onclick = goNext;
document.getElementById('prev-btn').onclick = goPrev;
document.getElementById('reset-btn').onclick = function () {
  state.correct = 0; state.attempted = 0; updateScore();
};
document.getElementById('shuffle-btn').onclick = function () {
  for (let i = state.filtered.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = state.filtered[i]; state.filtered[i] = state.filtered[j]; state.filtered[j] = tmp;
  }
  state.index = 0;
  render();
};
document.querySelectorAll('.tree-item').forEach(function (btn) {
  btn.onclick = function () {
    document.querySelectorAll('.tree-item').forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active');
    const topic = btn.dataset.topic;
    state.filtered = topic === 'todos' ? exercises.slice() : exercises.filter(function (e) { return e.topic === topic; });
    state.index = 0;
    render();
    document.getElementById('app').classList.remove('sidebar-open');
  };
});
document.getElementById('zen-toggle').onclick = function () {
  document.getElementById('app').classList.toggle('zen');
};
document.getElementById('menu-toggle').onclick = function () {
  document.getElementById('app').classList.toggle('sidebar-open');
};
document.getElementById('sidebar-backdrop').onclick = function () {
  document.getElementById('app').classList.remove('sidebar-open');
};

updateSidebarCounts();
render();
