DROP DATABASE IF EXISTS BibliotecaUTSLRC;
CREATE DATABASE BibliotecaUTSLRC CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE BibliotecaUTSLRC;

CREATE TABLE Usuario (
    idUsuario INT AUTO_INCREMENT PRIMARY KEY,
    nombreUsuario VARCHAR(100) NOT NULL,
    direccion VARCHAR(150) NOT NULL,
    correo VARCHAR(100) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    comentarios VARCHAR(255),
    contrasena VARCHAR(100) NOT NULL
);

CREATE TABLE Admin (
    idAdmin INT AUTO_INCREMENT PRIMARY KEY,
    nombreAdmin VARCHAR(100) NOT NULL,
    correo VARCHAR(100) UNIQUE NOT NULL,
    contrasena VARCHAR(100) NOT NULL
);

CREATE TABLE Genero (
    idGenero INT AUTO_INCREMENT PRIMARY KEY,
    nombreGenero VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE Autor (
    idAutor INT AUTO_INCREMENT PRIMARY KEY,
    nombreAutor VARCHAR(100) NOT NULL
);

CREATE TABLE TipoPrestamo (
    idTipoPrestamo INT AUTO_INCREMENT PRIMARY KEY,
    nombrePrestamo VARCHAR(50) UNIQUE NOT NULL,
    diasDuracion INT NOT NULL
);

CREATE TABLE Editorial (
    idEditorial INT AUTO_INCREMENT PRIMARY KEY,
    nombreEditorial VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE Libro (
    idLibro INT AUTO_INCREMENT PRIMARY KEY,
    nombreLibro VARCHAR(150) NOT NULL,
    idEditorial INT,
    fechaLanzamiento DATE,
    fechaIngreso DATE NOT NULL,
    isbn VARCHAR(20) UNIQUE,
    FOREIGN KEY (idEditorial) REFERENCES Editorial(idEditorial)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

CREATE TABLE LibroGenero (
    idLibro INT NOT NULL,
    idGenero INT NOT NULL,
    PRIMARY KEY (idLibro, idGenero),
    FOREIGN KEY (idLibro) REFERENCES Libro(idLibro)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (idGenero) REFERENCES Genero(idGenero)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE TABLE LibroAutor (
    idLibro INT NOT NULL,
    idAutor INT NOT NULL,
    PRIMARY KEY (idLibro, idAutor),
    FOREIGN KEY (idLibro) REFERENCES Libro(idLibro)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (idAutor) REFERENCES Autor(idAutor)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE TABLE Acervo (
    idAcervo INT AUTO_INCREMENT PRIMARY KEY,
    idLibro INT NOT NULL,
    codigoAcervo VARCHAR(20) UNIQUE NOT NULL,
    estado ENUM('Disponible','Prestado','Mantenimiento','Guardado') DEFAULT 'Disponible',
    comentarios VARCHAR(255) NULL,
    idTipoPrestamo INT NOT NULL,
    FOREIGN KEY (idLibro) REFERENCES Libro(idLibro)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (idTipoPrestamo) REFERENCES TipoPrestamo(idTipoPrestamo)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

CREATE TABLE Prestamo (
    idPrestamo INT AUTO_INCREMENT PRIMARY KEY,
    idUsuario INT NOT NULL,
    idAcervo INT NOT NULL,
    idTipoPrestamo INT NOT NULL,
    idAdmin INT NOT NULL,
    comentario VARCHAR(255),
    fechaPrestamo DATETIME NOT NULL,
    fechaVencimiento DATETIME NOT NULL,
    fechaDevolucion DATETIME NULL,
    renovacion BOOLEAN NOT NULL DEFAULT FALSE,
    estado ENUM('Activo','Devuelto','Vencido') DEFAULT 'Activo',
    FOREIGN KEY (idUsuario) REFERENCES Usuario(idUsuario)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (idAcervo) REFERENCES Acervo(idAcervo)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (idTipoPrestamo) REFERENCES TipoPrestamo(idTipoPrestamo)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    FOREIGN KEY (idAdmin) REFERENCES Admin(idAdmin)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

CREATE TABLE ConfiguracionMulta (
    idConfig INT AUTO_INCREMENT PRIMARY KEY,
    montoPorDia DECIMAL(10,2) NOT NULL DEFAULT 5.00,
    maxDiasRetraso INT NOT NULL DEFAULT 30,
    fechaUltimaActualizacion DATETIME DEFAULT NOW()
);

CREATE TABLE Multa (
    idMulta INT AUTO_INCREMENT PRIMARY KEY,
    idPrestamo INT NOT NULL,
    diasRetraso INT NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    estado ENUM('Pendiente','Pagada','Condonado') DEFAULT 'Pendiente',
    fechaGenerada DATETIME DEFAULT NOW(),
    idAdminPago INT NULL,
    FOREIGN KEY (idPrestamo) REFERENCES Prestamo(idPrestamo)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (idAdminPago) REFERENCES Admin(idAdmin)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);

CREATE TABLE Adeudo (
    idAdeudo INT AUTO_INCREMENT PRIMARY KEY,
    idUsuario INT NOT NULL,
    totalAdeudo DECIMAL(10,2) NOT NULL DEFAULT 0,
    ultimaActualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE (idUsuario),
    FOREIGN KEY (idUsuario) REFERENCES Usuario(idUsuario)
);

CREATE INDEX idx_isbn ON Libro(isbn);
CREATE INDEX idx_nombreLibro ON Libro(nombreLibro);
CREATE INDEX idx_codigoAcervo ON Acervo(codigoAcervo);

DELIMITER $$

CREATE FUNCTION dias_habiles(fechaInicio DATE, fechaFin DATE)
RETURNS INT
DETERMINISTIC
BEGIN
    DECLARE v_dias INT DEFAULT 0;
    DECLARE v_fecha DATE;

    SET v_fecha = fechaInicio;
    WHILE v_fecha < fechaFin DO
        IF WEEKDAY(v_fecha) < 5 THEN
            SET v_dias = v_dias + 1;
        END IF;
        SET v_fecha = DATE_ADD(v_fecha, INTERVAL 1 DAY);
    END WHILE;

    RETURN v_dias;
END$$

CREATE PROCEDURE sp_sistema_login_usuario(
    IN p_correo VARCHAR(100),
    IN p_contrasena VARCHAR(100)
)
BEGIN
    SELECT idUsuario, nombreUsuario, correo
    FROM Usuario
    WHERE correo = p_correo
      AND contrasena = p_contrasena;
END$$

CREATE PROCEDURE sp_sistema_login_admin(
    IN p_correo VARCHAR(100),
    IN p_contrasena VARCHAR(100)
)
BEGIN
    SELECT idAdmin, nombreAdmin, correo
    FROM Admin
    WHERE correo = p_correo
      AND contrasena = p_contrasena;
END$$

CREATE PROCEDURE sp_sistema_listar_usuarios()
BEGIN
    SELECT idUsuario, nombreUsuario, direccion, correo, telefono, comentarios
    FROM Usuario
    ORDER BY nombreUsuario ASC;
END$$

CREATE PROCEDURE sp_sistema_listar_editoriales()
BEGIN
    SELECT idEditorial, nombreEditorial
    FROM Editorial
    ORDER BY nombreEditorial ASC;
END$$

CREATE PROCEDURE sp_admin_agregar_libro_primer_ejemplar(
    IN p_nombreLibro VARCHAR(200),
    IN p_idEditorial INT,
    IN p_fechaLanzamiento DATE,
    IN p_isbn VARCHAR(20),
    IN p_autores TEXT,
    IN p_generos TEXT
)
BEGIN
    DECLARE v_idLibro INT;
    DECLARE v_autorId VARCHAR(10);
    DECLARE v_generoId VARCHAR(10);
    DECLARE v_pos INT;

    START TRANSACTION;

    INSERT INTO Libro (nombreLibro, idEditorial, fechaLanzamiento, fechaIngreso, isbn)
    VALUES (p_nombreLibro, p_idEditorial, p_fechaLanzamiento, CURDATE(), p_isbn);

    SET v_idLibro = LAST_INSERT_ID();

    SET v_pos = 1;
    WHILE v_pos > 0 DO
        SET v_pos = LOCATE(',', p_autores);
        IF v_pos > 0 THEN
            SET v_autorId = TRIM(SUBSTRING(p_autores, 1, v_pos - 1));
            SET p_autores = SUBSTRING(p_autores, v_pos + 1);
        ELSE
            SET v_autorId = TRIM(p_autores);
        END IF;

        IF v_autorId <> '' THEN
            INSERT INTO LibroAutor (idLibro, idAutor)
            VALUES (v_idLibro, CAST(v_autorId AS UNSIGNED));
        END IF;
    END WHILE;

    SET v_pos = 1;
    WHILE v_pos > 0 DO
        SET v_pos = LOCATE(',', p_generos);
        IF v_pos > 0 THEN
            SET v_generoId = TRIM(SUBSTRING(p_generos, 1, v_pos - 1));
            SET p_generos = SUBSTRING(p_generos, v_pos + 1);
        ELSE
            SET v_generoId = TRIM(p_generos);
        END IF;

        IF v_generoId <> '' THEN
            INSERT INTO LibroGenero (idLibro, idGenero)
            VALUES (v_idLibro, CAST(v_generoId AS UNSIGNED));
        END IF;
    END WHILE;

    IF NOT EXISTS (SELECT 1 FROM TipoPrestamo LIMIT 1) THEN
      ROLLBACK;
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No hay tipos de préstamo configurados';
    END IF;

    INSERT INTO Acervo (idLibro, codigoAcervo, estado, comentarios, idTipoPrestamo)
    VALUES (
      v_idLibro,
      CONCAT('LIB-', LPAD((SELECT IFNULL(MAX(idAcervo) + 1, 1) FROM Acervo), 4, '0')),
      'Disponible',
      'Primer ejemplar autogenerado',
      (SELECT idTipoPrestamo FROM TipoPrestamo ORDER BY idTipoPrestamo ASC LIMIT 1)
    );

    COMMIT;
END$$

CREATE PROCEDURE sp_acervo_listar_todos_los_libros()
BEGIN
    SELECT 
        l.idLibro,
        l.nombreLibro,
        e.nombreEditorial AS editorial,
        l.fechaLanzamiento,
        l.isbn,
        GROUP_CONCAT(DISTINCT a.nombreAutor SEPARATOR ', ') AS autores,
        GROUP_CONCAT(DISTINCT g.nombreGenero SEPARATOR ', ') AS generos,
        COUNT(DISTINCT CASE WHEN ac.estado = 'Disponible' THEN ac.idAcervo END) AS ejemplaresDisponibles
    FROM Libro l
    LEFT JOIN Editorial e ON l.idEditorial = e.idEditorial
    LEFT JOIN LibroAutor la ON l.idLibro = la.idLibro
    LEFT JOIN Autor a ON la.idAutor = a.idAutor
    LEFT JOIN LibroGenero lg ON l.idLibro = lg.idLibro
    LEFT JOIN Genero g ON lg.idGenero = g.idGenero
    LEFT JOIN Acervo ac ON l.idLibro = ac.idLibro
    GROUP BY l.idLibro, l.nombreLibro, e.nombreEditorial, l.fechaLanzamiento, l.isbn
    ORDER BY l.nombreLibro ASC;
END$$

CREATE PROCEDURE sp_acervo_prestar_libro(
    IN p_idUsuario INT,
    IN p_codigoAcervo VARCHAR(20),
    IN p_idAdmin INT
)
BEGIN
    DECLARE v_idAcervo INT;
    DECLARE v_estado VARCHAR(20);
    DECLARE v_idTipoPrestamo INT;
    DECLARE v_diasPrestamo INT;
    DECLARE v_fechaVencimiento DATE;

    START TRANSACTION;

    SELECT idAcervo, estado, idTipoPrestamo
    INTO v_idAcervo, v_estado, v_idTipoPrestamo
    FROM Acervo
    WHERE codigoAcervo = p_codigoAcervo
    FOR UPDATE;

    IF v_idAcervo IS NULL THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Ejemplar no existe';
    END IF;

    IF v_estado <> 'Disponible' THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Ejemplar no disponible';
    END IF;

    SELECT diasDuracion INTO v_diasPrestamo
    FROM TipoPrestamo
    WHERE idTipoPrestamo = v_idTipoPrestamo;

    SET v_fechaVencimiento = DATE_ADD(CURDATE(), INTERVAL v_diasPrestamo DAY);

    IF WEEKDAY(v_fechaVencimiento) = 5 THEN
        SET v_fechaVencimiento = DATE_ADD(v_fechaVencimiento, INTERVAL 2 DAY);
    ELSEIF WEEKDAY(v_fechaVencimiento) = 6 THEN
        SET v_fechaVencimiento = DATE_ADD(v_fechaVencimiento, INTERVAL 1 DAY);
    END IF;

    INSERT INTO Prestamo (
        idUsuario, idAcervo, idTipoPrestamo, idAdmin,
        fechaPrestamo, fechaVencimiento, estado
    )
    VALUES (
        p_idUsuario, v_idAcervo, v_idTipoPrestamo, p_idAdmin,
        NOW(), v_fechaVencimiento, 'Activo'
    );

    UPDATE Acervo SET estado = 'Prestado' WHERE idAcervo = v_idAcervo;

    COMMIT;
END$$

CREATE PROCEDURE sp_admin_devolver_prestamo_libro(IN p_codigoAcervo VARCHAR(20))
BEGIN
    DECLARE v_idAcervo INT;
    DECLARE v_idPrestamo INT;

    START TRANSACTION;

    SELECT idAcervo INTO v_idAcervo FROM Acervo WHERE codigoAcervo = p_codigoAcervo;
    IF v_idAcervo IS NULL THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Ejemplar no existe';
    END IF;

    SELECT idPrestamo INTO v_idPrestamo
    FROM Prestamo
    WHERE idAcervo = v_idAcervo AND estado = 'Activo'
    LIMIT 1;

    IF v_idPrestamo IS NULL THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No hay préstamo activo';
    END IF;

    UPDATE Prestamo SET fechaDevolucion = NOW(), estado = 'Devuelto'
    WHERE idPrestamo = v_idPrestamo;

    UPDATE Acervo SET estado = 'Disponible' WHERE idAcervo = v_idAcervo;

    COMMIT;
END$$

CREATE PROCEDURE sp_admin_devolver_prestamo_cualquier_fecha(
    IN p_codigoAcervo VARCHAR(20),
    IN p_fechaDevolucion DATETIME
)
BEGIN
    DECLARE v_idAcervo INT;
    DECLARE v_idPrestamo INT;

    START TRANSACTION;

    SELECT idAcervo INTO v_idAcervo
    FROM Acervo
    WHERE codigoAcervo = p_codigoAcervo;

    IF v_idAcervo IS NULL THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Ejemplar no existe';
    END IF;

    SELECT idPrestamo INTO v_idPrestamo
    FROM Prestamo
    WHERE idAcervo = v_idAcervo
      AND estado = 'Activo'
    LIMIT 1;

    IF v_idPrestamo IS NULL THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No hay préstamo activo';
    END IF;

    UPDATE Prestamo
    SET fechaDevolucion = p_fechaDevolucion,
        estado = 'Devuelto'
    WHERE idPrestamo = v_idPrestamo;

    UPDATE Acervo
    SET estado = 'Disponible'
    WHERE idAcervo = v_idAcervo;

    COMMIT;
END$$

CREATE PROCEDURE sp_usuario_historial_prestamos_usuario(IN p_idUsuario INT)
BEGIN
    SELECT p.idPrestamo, a.codigoAcervo, l.nombreLibro, p.fechaPrestamo, p.fechaVencimiento,
           p.fechaDevolucion, p.estado, p.renovacion
    FROM Prestamo p
    JOIN Acervo a ON p.idAcervo = a.idAcervo
    JOIN Libro l ON a.idLibro = l.idLibro
    WHERE p.idUsuario = p_idUsuario
    ORDER BY p.fechaPrestamo DESC;
END$$

CREATE PROCEDURE sp_tesoreria_pagar_multa_individual(
    IN p_idMulta INT,
    IN p_idAdmin INT
)
BEGIN
    DECLARE v_monto DECIMAL(10,2);
    DECLARE v_idUsuario INT;

    START TRANSACTION;

    SELECT m.monto, p.idUsuario
    INTO v_monto, v_idUsuario
    FROM Multa m
    JOIN Prestamo p ON m.idPrestamo = p.idPrestamo
    WHERE m.idMulta = p_idMulta
      AND m.estado = 'Pendiente'
    FOR UPDATE;

    IF v_monto IS NULL THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La multa no existe o ya está pagada/condonada';
    END IF;

    UPDATE Multa
    SET estado = 'Pagada',
        idAdminPago = p_idAdmin
    WHERE idMulta = p_idMulta;

    INSERT INTO Adeudo (idUsuario, totalAdeudo)
    VALUES (v_idUsuario, 0)
    ON DUPLICATE KEY UPDATE totalAdeudo = GREATEST(totalAdeudo - v_monto, 0);

    COMMIT;
END$$

CREATE TRIGGER trg_generar_multa
AFTER UPDATE ON Prestamo
FOR EACH ROW
BEGIN
    DECLARE v_diasHabiles INT;
    DECLARE v_montoPorDia DECIMAL(10,2);
    DECLARE v_maxDias INT;
    DECLARE v_monto DECIMAL(10,2);

    IF NEW.estado = 'Devuelto' AND NEW.fechaDevolucion > NEW.fechaVencimiento THEN
        SET v_diasHabiles = dias_habiles(DATE(NEW.fechaVencimiento), DATE(NEW.fechaDevolucion));

        SELECT montoPorDia, maxDiasRetraso
        INTO v_montoPorDia, v_maxDias
        FROM ConfiguracionMulta
        ORDER BY idConfig DESC LIMIT 1;

        IF v_diasHabiles > v_maxDias THEN
            SET v_diasHabiles = v_maxDias;
        END IF;

        SET v_monto = v_diasHabiles * v_montoPorDia;

        INSERT INTO Multa (idPrestamo, diasRetraso, monto, estado, fechaGenerada)
        VALUES (NEW.idPrestamo, v_diasHabiles, v_monto, 'Pendiente', NOW());
    END IF;
END$$

CREATE TRIGGER trg_actualizar_adeudo
AFTER INSERT ON Multa
FOR EACH ROW
BEGIN
    DECLARE v_idUsuario INT;

    SELECT idUsuario
    INTO v_idUsuario
    FROM Prestamo
    WHERE idPrestamo = NEW.idPrestamo;

    INSERT INTO Adeudo (idUsuario, totalAdeudo)
    VALUES (v_idUsuario, NEW.monto)
    ON DUPLICATE KEY UPDATE totalAdeudo = totalAdeudo + NEW.monto;
END$$

CREATE PROCEDURE sp_admin_agregar_editorial_tabla(IN p_nombreEditorial VARCHAR(50))
BEGIN
    DECLARE existe INT;
    SELECT COUNT(*) INTO existe FROM Editorial WHERE nombreEditorial = p_nombreEditorial;
    IF existe > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La editorial ya existe';
    END IF;
    INSERT INTO Editorial (nombreEditorial) VALUES (p_nombreEditorial);
END$$

CREATE PROCEDURE sp_admin_agregar_autor_tabla(IN p_nombreAutor VARCHAR(200))
BEGIN
    DECLARE existe INT;
    SELECT COUNT(*) INTO existe FROM Autor WHERE nombreAutor = p_nombreAutor;
    IF existe > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El autor ya existe en la tabla';
    END IF;
    INSERT INTO Autor (nombreAutor) VALUES (p_nombreAutor);
END$$

CREATE PROCEDURE sp_admin_agregar_genero_tabla(IN p_nombreGenero VARCHAR(100))
BEGIN
    DECLARE existe INT;
    SELECT COUNT(*) INTO existe FROM Genero WHERE nombreGenero = p_nombreGenero;
    IF existe > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El genero ya existe en la tabla';
    END IF;
    INSERT INTO Genero (nombreGenero) VALUES (p_nombreGenero);
END$$

CREATE PROCEDURE sp_admin_agregar_autores_a_libro_en_lista(
    IN p_idLibro INT,
    IN p_autores TEXT
)
BEGIN
    DECLARE v_autorId VARCHAR(10);
    DECLARE v_pos INT;
    DECLARE existe INT;
    DECLARE v_msg VARCHAR(255);

    START TRANSACTION;

    SELECT COUNT(*) INTO existe FROM Libro WHERE idLibro = p_idLibro;
    IF existe = 0 THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El libro no existe';
    END IF;

    SET v_pos = LOCATE(',', p_autores);

    WHILE LENGTH(p_autores) > 0 DO
        IF v_pos > 0 THEN
            SET v_autorId = SUBSTRING(p_autores, 1, v_pos - 1);
            SET p_autores = SUBSTRING(p_autores, v_pos + 1);
        ELSE
            SET v_autorId = p_autores;
            SET p_autores = '';
        END IF;

        SELECT COUNT(*) INTO existe
        FROM Autor
        WHERE idAutor = CAST(v_autorId AS UNSIGNED);

        IF existe = 0 THEN
            SET v_msg = CONCAT('El autor con id ', v_autorId, ' no existe');
            ROLLBACK;
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg;
        END IF;

        SELECT COUNT(*) INTO existe
        FROM LibroAutor
        WHERE idLibro = p_idLibro AND idAutor = CAST(v_autorId AS UNSIGNED);

        IF existe = 0 THEN
            INSERT INTO LibroAutor (idLibro, idAutor)
            VALUES (p_idLibro, CAST(v_autorId AS UNSIGNED));
        END IF;

        SET v_pos = LOCATE(',', p_autores);
    END WHILE;

    COMMIT;
END$$

CREATE PROCEDURE sp_admin_agregar_generos_a_libro_en_lista(
    IN p_idLibro INT,
    IN p_generos TEXT
)
BEGIN
    DECLARE v_generoId VARCHAR(10);
    DECLARE v_pos INT;
    DECLARE existe INT;
    DECLARE v_msg VARCHAR(255);

    START TRANSACTION;

    SELECT COUNT(*) INTO existe FROM Libro WHERE idLibro = p_idLibro;
    IF existe = 0 THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El libro no existe';
    END IF;

    SET v_pos = LOCATE(',', p_generos);

    WHILE LENGTH(p_generos) > 0 DO
        IF v_pos > 0 THEN
            SET v_generoId = SUBSTRING(p_generos, 1, v_pos - 1);
            SET p_generos = SUBSTRING(p_generos, v_pos + 1);
        ELSE
            SET v_generoId = p_generos;
            SET p_generos = '';
        END IF;

        SELECT COUNT(*) INTO existe
        FROM Genero
        WHERE idGenero = CAST(v_generoId AS UNSIGNED);

        IF existe = 0 THEN
            SET v_msg = CONCAT('El genero con id ', v_generoId, ' no existe');
            ROLLBACK;
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg;
        END IF;

        SELECT COUNT(*) INTO existe
        FROM LibroGenero
        WHERE idLibro = p_idLibro AND idGenero = CAST(v_generoId AS UNSIGNED);

        IF existe = 0 THEN
            INSERT INTO LibroGenero (idLibro, idGenero)
            VALUES (p_idLibro, CAST(v_generoId AS UNSIGNED));
        END IF;

        SET v_pos = LOCATE(',', p_generos);
    END WHILE;

    COMMIT;
END$$

CREATE PROCEDURE sp_admin_quitar_autor_de_libro(
    IN p_idLibro INT,
    IN p_idAutor INT
)
BEGIN
    DECLARE existe INT;

    START TRANSACTION;

    SELECT COUNT(*) INTO existe FROM Libro WHERE idLibro = p_idLibro;
    IF existe = 0 THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El libro no existe';
    END IF;

    SELECT COUNT(*) INTO existe FROM Autor WHERE idAutor = p_idAutor;
    IF existe = 0 THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El autor no existe';
    END IF;

    SELECT COUNT(*) INTO existe
    FROM LibroAutor
    WHERE idLibro = p_idLibro AND idAutor = p_idAutor;

    IF existe = 0 THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El autor no esta asignado a este libro';
    END IF;

    DELETE FROM LibroAutor WHERE idLibro = p_idLibro AND idAutor = p_idAutor;
    COMMIT;
END$$

CREATE PROCEDURE sp_admin_quitar_genero_libro(
    IN p_idLibro INT,
    IN p_idGenero INT
)
BEGIN
    IF EXISTS (
        SELECT 1 FROM LibroGenero WHERE idLibro = p_idLibro AND idGenero = p_idGenero
    ) THEN
        DELETE FROM LibroGenero WHERE idLibro = p_idLibro AND idGenero = p_idGenero;
    ELSE
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El genero no esta asociado a este libro';
    END IF;
END$$

CREATE PROCEDURE sp_admin_cambiar_editorial_libro(
    IN p_idLibro INT,
    IN p_idEditorial INT
)
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Libro WHERE idLibro = p_idLibro) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El libro no existe';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM Editorial WHERE idEditorial = p_idEditorial) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La editorial no existe';
    END IF;

    UPDATE Libro SET idEditorial = p_idEditorial WHERE idLibro = p_idLibro;
END$$

CREATE PROCEDURE sp_admin_agregrar_libro_primer_ejemplar(
    IN p_nombreLibro VARCHAR(200),
    IN p_idEditorial INT,
    IN p_fechaLanzamiento DATE,
    IN p_isbn VARCHAR(20),
    IN p_autores TEXT,
    IN p_generos TEXT
)
BEGIN
    CALL sp_admin_agregar_libro_primer_ejemplar(
        p_nombreLibro,
        p_idEditorial,
        p_fechaLanzamiento,
        p_isbn,
        p_autores,
        p_generos
    );
END$$

CREATE PROCEDURE sp_admin_agregrar_ejemplar_libro_existente(
    IN p_idLibro INT,
    IN p_comentarios VARCHAR(255),
    IN p_idTipoPrestamo INT
)
BEGIN
    DECLARE v_tipoPrestamo INT;

    IF NOT EXISTS (SELECT 1 FROM Libro WHERE idLibro = p_idLibro) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El libro no existe';
    END IF;

    IF p_idTipoPrestamo IS NULL THEN
        SELECT idTipoPrestamo INTO v_tipoPrestamo
        FROM TipoPrestamo
        ORDER BY idTipoPrestamo ASC
        LIMIT 1;
    ELSE
        SET v_tipoPrestamo = p_idTipoPrestamo;
    END IF;

    IF v_tipoPrestamo IS NULL OR NOT EXISTS (
        SELECT 1 FROM TipoPrestamo WHERE idTipoPrestamo = v_tipoPrestamo
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Tipo de prestamo no válido';
    END IF;

    INSERT INTO Acervo (idLibro, codigoAcervo, estado, comentarios, idTipoPrestamo)
    VALUES (
        p_idLibro,
        CONCAT('LIB-', LPAD((SELECT IFNULL(MAX(idAcervo) + 1, 1) FROM Acervo), 4, '0')),
        'Disponible',
        COALESCE(NULLIF(TRIM(p_comentarios), ''), 'Ejemplar agregado manualmente'),
        v_tipoPrestamo
    );
END$$

CREATE PROCEDURE sp_admin_renombrar_libro(
    IN p_idLibro INT,
    IN p_nuevoNombre VARCHAR(200)
)
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Libro WHERE idLibro = p_idLibro) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El libro no existe';
    END IF;

    UPDATE Libro
    SET nombreLibro = TRIM(p_nuevoNombre)
    WHERE idLibro = p_idLibro;
END$$

CREATE PROCEDURE sp_admin_renombrar_autor(
    IN p_idAutor INT,
    IN p_nuevoNombre VARCHAR(200)
)
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Autor WHERE idAutor = p_idAutor) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El autor no existe';
    END IF;

    UPDATE Autor
    SET nombreAutor = TRIM(p_nuevoNombre)
    WHERE idAutor = p_idAutor;
END$$

CREATE PROCEDURE sp_admin_renombrar_genero(
    IN p_idGenero INT,
    IN p_nuevoNombre VARCHAR(100)
)
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Genero WHERE idGenero = p_idGenero) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El genero no existe';
    END IF;

    UPDATE Genero
    SET nombreGenero = TRIM(p_nuevoNombre)
    WHERE idGenero = p_idGenero;
END$$

CREATE PROCEDURE sp_admin_eliminar_autor_si_sin_libros(IN p_idAutor INT)
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Autor WHERE idAutor = p_idAutor) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El autor no existe';
    END IF;

    IF EXISTS (SELECT 1 FROM LibroAutor WHERE idAutor = p_idAutor) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No se puede eliminar: autor ligado a libros';
    END IF;

    DELETE FROM Autor WHERE idAutor = p_idAutor;
END$$

CREATE PROCEDURE sp_admin_eliminar_genero_si_sin_libros(IN p_idGenero INT)
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Genero WHERE idGenero = p_idGenero) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El genero no existe';
    END IF;

    IF EXISTS (SELECT 1 FROM LibroGenero WHERE idGenero = p_idGenero) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No se puede eliminar: genero ligado a libros';
    END IF;

    DELETE FROM Genero WHERE idGenero = p_idGenero;
END$$

CREATE PROCEDURE sp_admin_eliminar_libro_si_sin_ligas(IN p_idLibro INT)
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Libro WHERE idLibro = p_idLibro) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El libro no existe';
    END IF;

    IF EXISTS (SELECT 1 FROM Acervo WHERE idLibro = p_idLibro) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No se puede eliminar: libro con ejemplares ligados';
    END IF;

    DELETE FROM Libro WHERE idLibro = p_idLibro;
END$$

DELIMITER ;

CREATE OR REPLACE VIEW vw_libros_mas_prestados AS
SELECT l.nombreLibro, COUNT(p.idPrestamo) AS totalPrestamos
FROM Prestamo p
JOIN Acervo a ON p.idAcervo = a.idAcervo
JOIN Libro l ON a.idLibro = l.idLibro
GROUP BY l.idLibro, l.nombreLibro
ORDER BY totalPrestamos DESC;

CREATE OR REPLACE VIEW vw_usuarios_con_adeudos AS
SELECT u.idUsuario, u.nombreUsuario, a.totalAdeudo
FROM Adeudo a
JOIN Usuario u ON a.idUsuario = u.idUsuario
WHERE a.totalAdeudo > 0
ORDER BY a.totalAdeudo DESC;

CREATE OR REPLACE VIEW vw_multas_detalle AS
SELECT 
    m.idMulta,
    u.nombreUsuario,
    l.nombreLibro,
    p.fechaPrestamo,
    p.fechaVencimiento,
    p.fechaDevolucion,
    m.diasRetraso,
    m.monto AS costoMulta,
    m.estado,
    a.nombreAdmin AS administradorPrestamo,
    ap.nombreAdmin AS administradorPago,
    m.fechaGenerada
FROM Multa m
JOIN Prestamo p ON m.idPrestamo = p.idPrestamo
JOIN Acervo ac ON p.idAcervo = ac.idAcervo
JOIN Libro l ON ac.idLibro = l.idLibro
JOIN Usuario u ON p.idUsuario = u.idUsuario
JOIN Admin a ON p.idAdmin = a.idAdmin
LEFT JOIN Admin ap ON m.idAdminPago = ap.idAdmin;

CREATE OR REPLACE VIEW vw_historial_prestamos AS
SELECT 
    p.idPrestamo,
    u.nombreUsuario AS usuario,
    l.nombreLibro AS libro,
    ac.codigoAcervo AS ejemplar,
    tp.nombrePrestamo AS tipoPrestamo,
    p.fechaPrestamo,
    p.fechaVencimiento,
    p.fechaDevolucion,
    p.renovacion,
    p.estado AS estadoPrestamo,
    a.nombreAdmin AS adminResponsable
FROM Prestamo p
JOIN Usuario u ON p.idUsuario = u.idUsuario
JOIN Acervo ac ON p.idAcervo = ac.idAcervo
JOIN Libro l ON ac.idLibro = l.idLibro
JOIN TipoPrestamo tp ON p.idTipoPrestamo = tp.idTipoPrestamo
JOIN Admin a ON p.idAdmin = a.idAdmin;

CREATE OR REPLACE VIEW vw_todos_prestamos AS
SELECT 
    p.idPrestamo,
    u.idUsuario,
    u.nombreUsuario AS usuario,
    l.nombreLibro AS libro,
    ac.codigoAcervo AS ejemplar,
    tp.nombrePrestamo AS tipoPrestamo,
    p.fechaPrestamo,
    p.fechaVencimiento,
    p.fechaDevolucion,
    p.renovacion,
    p.estado AS estadoPrestamo,
    a.nombreAdmin AS adminResponsable
FROM Prestamo p
JOIN Usuario u ON p.idUsuario = u.idUsuario
JOIN Acervo ac ON p.idAcervo = ac.idAcervo
JOIN Libro l ON ac.idLibro = l.idLibro
JOIN TipoPrestamo tp ON p.idTipoPrestamo = tp.idTipoPrestamo
JOIN Admin a ON p.idAdmin = a.idAdmin;

INSERT INTO TipoPrestamo (nombrePrestamo, diasDuracion) VALUES
('Sala', 1),
('Domicilio', 7),
('Extendido', 14);

INSERT INTO ConfiguracionMulta (montoPorDia, maxDiasRetraso)
VALUES (5.00, 30);

INSERT INTO Admin (nombreAdmin, correo, contrasena)
VALUES ('Administrador General', 'admin@utslrc.edu', 'admin123');

INSERT INTO Usuario (nombreUsuario, direccion, correo, telefono, comentarios, contrasena)
VALUES ('Usuario Demo', 'Sin dirección', 'usuario@utslrc.edu', '0000000000', 'Cuenta de prueba', 'usuario123');
