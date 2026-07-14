const pool = require('../conexion');

const separarLista = (valor) => String(valor || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

const obtenerIdPorNombre = async (connection, {
  tabla,
  columnaId,
  columnaNombre,
  insertarProc,
  nombre,
  crearSiNoExiste = true
}) => {
  const [existentes] = await connection.query(
    `SELECT ${columnaId} AS id FROM ${tabla} WHERE ${columnaNombre} = ? LIMIT 1`,
    [nombre]
  );

  if (existentes.length) {
    return Number(existentes[0].id);
  }

  if (!crearSiNoExiste) {
    throw new Error(`No existe ${tabla} con nombre ${nombre}`);
  }

  if (insertarProc) {
    await connection.query(`CALL ${insertarProc}(?)`, [nombre]);
  } else {
    await connection.query(
      `INSERT INTO ${tabla} (${columnaNombre}) VALUES (?)`,
      [nombre]
    );
  }

  const [creados] = await connection.query(
    `SELECT ${columnaId} AS id FROM ${tabla} WHERE ${columnaNombre} = ? LIMIT 1`,
    [nombre]
  );

  if (!creados.length) {
    throw new Error(`No se pudo crear ${tabla} ${nombre}`);
  }

  return Number(creados[0].id);
};

const resolverIdsCatalogo = async (connection, {
  lista,
  tabla,
  columnaId,
  columnaNombre,
  insertarProc
}) => {
  const tokens = separarLista(lista);

  if (tokens.length === 0) {
    throw new Error('La lista no contiene valores válidos');
  }

  const ids = [];

  for (const token of tokens) {
    if (/^\d+$/.test(token)) {
      const [rows] = await connection.query(
        `SELECT ${columnaId} AS id FROM ${tabla} WHERE ${columnaId} = ? LIMIT 1`,
        [Number(token)]
      );

      if (!rows.length) {
        throw new Error(`No existe ${tabla} con id ${token}`);
      }

      ids.push(Number(token));
      continue;
    }

    const id = await obtenerIdPorNombre(connection, {
      tabla,
      columnaId,
      columnaNombre,
      insertarProc,
      nombre: token
    });

    ids.push(id);
  }

  return [...new Set(ids)].join(',');
};

const ejecutarProcedimiento = async (connection, nombresProcedimiento, parametros = []) => {
  const placeholders = parametros.map(() => '?').join(', ');
  const nombres = Array.isArray(nombresProcedimiento)
    ? nombresProcedimiento
    : [nombresProcedimiento];

  let ultimoError = null;

  for (const nombre of nombres) {
    try {
      return await connection.query(
        `CALL ${nombre}(${placeholders})`,
        parametros
      );
    } catch (error) {
      ultimoError = error;
      if (error?.code !== 'ER_SP_DOES_NOT_EXIST') {
        throw error;
      }
    }
  }

  throw ultimoError || new Error('No se pudo ejecutar el procedimiento almacenado');
};

const obtenerParametrosProcedure = async (connection, nombreProcedure) => {
  const [rows] = await connection.query(
    `SELECT ORDINAL_POSITION, PARAMETER_NAME
     FROM information_schema.PARAMETERS
     WHERE SPECIFIC_SCHEMA = DATABASE()
       AND SPECIFIC_NAME = ?
       AND PARAMETER_MODE = 'IN'
     ORDER BY ORDINAL_POSITION`,
    [nombreProcedure]
  );

  return Array.isArray(rows) ? rows : [];
};

const extraerFilasProcedure = (resultado) => {
  if (!Array.isArray(resultado)) return [];

  const candidato = resultado.find((item) => (
    Array.isArray(item)
    && (
      item.length === 0
      || (typeof item[0] === 'object' && item[0] !== null && !Array.isArray(item[0]))
    )
  ));

  return Array.isArray(candidato) ? candidato : [];
};

const obtenerCampo = (fila, posiblesCampos = [], valorPorDefecto = null) => {
  const registro = fila || {};

  for (const campo of posiblesCampos) {
    if (Object.prototype.hasOwnProperty.call(registro, campo) && registro[campo] !== undefined && registro[campo] !== null) {
      return registro[campo];
    }
  }

  return valorPorDefecto;
};

const normalizarEjemplarFisico = (fila) => {
  const codigoAcervo = String(obtenerCampo(fila, ['codigoAcervo', 'idAcervo', 'CodigoAcervo', 'IDAcervo'], '')).trim();
  const idLibro = Number(obtenerCampo(fila, ['idLibro', 'IDLibro'], 0)) || null;
  const nombreLibro = String(obtenerCampo(fila, ['nombreLibro', 'libro', 'tituloLibro', 'NombreLibro', 'TituloLibro'], '')).trim();
  const estado = String(obtenerCampo(fila, ['estado', 'Estado'], 'Disponible')).trim() || 'Disponible';
  const comentarios = String(obtenerCampo(fila, ['comentarios', 'Comentarios'], '')).trim();
  const idTipoPrestamo = Number(obtenerCampo(fila, ['idTipoPrestamo', 'IDTipoPrestamo'], 1)) || 1;
  const tipoPrestamo = String(obtenerCampo(fila, ['tipoPrestamo', 'nombrePrestamo', 'TipoPrestamo', 'NombrePrestamo'], '')).trim();
  const diasDuracion = Number(obtenerCampo(fila, ['diasDuracion', 'DiasDuracion'], 0)) || null;

  return {
    codigoAcervo,
    idLibro,
    nombreLibro,
    estado,
    comentarios,
    idTipoPrestamo,
    tipoPrestamo,
    diasDuracion
  };
};

const listarEjemplaresFisicosSQL = async (connection) => {
  const [rows] = await connection.query(
    `SELECT
      a.codigoAcervo,
      a.idLibro,
      l.nombreLibro,
      a.estado,
      a.comentarios,
      a.idTipoPrestamo,
      tp.nombrePrestamo AS tipoPrestamo,
      tp.diasDuracion
     FROM Acervo a
     LEFT JOIN Libro l ON l.idLibro = a.idLibro
     LEFT JOIN TipoPrestamo tp ON tp.idTipoPrestamo = a.idTipoPrestamo
     ORDER BY a.idAcervo ASC`
  );

  return Array.isArray(rows) ? rows.map(normalizarEjemplarFisico) : [];
};

const obtenerEjemplarFisicoPorCodigoSQL = async (connection, codigoAcervo) => {
  const [rows] = await connection.query(
    `SELECT
      a.codigoAcervo,
      a.idLibro,
      l.nombreLibro,
      a.estado,
      a.comentarios,
      a.idTipoPrestamo,
      tp.nombrePrestamo AS tipoPrestamo,
      tp.diasDuracion
     FROM Acervo a
     LEFT JOIN Libro l ON l.idLibro = a.idLibro
     LEFT JOIN TipoPrestamo tp ON tp.idTipoPrestamo = a.idTipoPrestamo
     WHERE a.codigoAcervo = ?
     LIMIT 1`,
    [codigoAcervo]
  );

  if (!Array.isArray(rows) || !rows.length) {
    return null;
  }

  return normalizarEjemplarFisico(rows[0]);
};

exports.obtenerAutores = async (req, res) => {
  try {
    const [autores] = await pool.query(
      'SELECT idAutor, nombreAutor FROM Autor ORDER BY nombreAutor ASC'
    );
    res.json(autores);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener autores' });
  }
};

exports.obtenerGeneros = async (req, res) => {
  try {
    const [generos] = await pool.query(
      'SELECT idGenero, nombreGenero FROM Genero ORDER BY nombreGenero ASC'
    );
    res.json(generos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener generos' });
  }
};

exports.agregarAutorTabla = async (req, res) => {
  const { nombreAutor } = req.body;

  if (!nombreAutor || !String(nombreAutor).trim()) {
    return res.status(400).json({ success: false, message: 'Nombre de autor requerido' });
  }

  try {
    await pool.query('CALL sp_admin_agregar_autor_tabla(?)', [String(nombreAutor).trim()]);
    res.json({ success: true, message: 'Autor agregado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo agregar el autor'
    });
  }
};

exports.agregarGeneroTabla = async (req, res) => {
  const { nombreGenero } = req.body;

  if (!nombreGenero || !String(nombreGenero).trim()) {
    return res.status(400).json({ success: false, message: 'Nombre de genero requerido' });
  }

  try {
    await pool.query('CALL sp_admin_agregar_genero_tabla(?)', [String(nombreGenero).trim()]);
    res.json({ success: true, message: 'Genero agregado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo agregar el género'
    });
  }
};

exports.agregarEditorialTabla = async (req, res) => {
  const { nombreEditorial } = req.body;

  if (!nombreEditorial || !String(nombreEditorial).trim()) {
    return res.status(400).json({ success: false, message: 'Nombre de editorial requerido' });
  }

  try {
    await pool.query('CALL sp_admin_agregar_editorial_tabla(?)', [String(nombreEditorial).trim()]);
    res.json({ success: true, message: 'Editorial agregada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo agregar la editorial'
    });
  }
};

exports.renombrarEditorial = async (req, res) => {
  const { id } = req.params;
  const { nombreEditorial } = req.body;

  if (!id || !nombreEditorial || !String(nombreEditorial).trim()) {
    return res.status(400).json({ success: false, message: 'Editorial y nombre requeridos' });
  }

  try {
    const [resultado] = await pool.query(
      'UPDATE Editorial SET nombreEditorial = ? WHERE idEditorial = ?',
      [String(nombreEditorial).trim(), Number(id)]
    );

    if (!resultado.affectedRows) {
      return res.status(404).json({ success: false, message: 'Editorial no encontrada' });
    }

    res.json({ success: true, message: 'Editorial renombrada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo actualizar la editorial'
    });
  }
};

exports.obtenerEditoriales = async (req, res) => {
  try {
    const [resultado] = await pool.query('CALL sp_sistema_listar_editoriales()');
    const editoriales = Array.isArray(resultado) && Array.isArray(resultado[0])
      ? resultado[0]
      : [];

    res.json(editoriales);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener editoriales' });
  }
};

exports.crearLibro = async (req, res) => {
  const {
    nombreLibro,
    idEditorial,
    fechaLanzamiento,
    isbn,
    autores,
    generos
  } = req.body;

  if (!nombreLibro || !idEditorial || !fechaLanzamiento || !isbn || !autores || !generos) {
    return res.status(400).json({ success: false, message: 'Completa todos los campos para registrar el libro' });
  }

  const connection = await pool.getConnection();

  try {
    const autoresIds = await resolverIdsCatalogo(connection, {
      lista: autores,
      tabla: 'Autor',
      columnaId: 'idAutor',
      columnaNombre: 'nombreAutor',
      insertarProc: 'sp_admin_agregar_autor_tabla'
    });

    const generosIds = await resolverIdsCatalogo(connection, {
      lista: generos,
      tabla: 'Genero',
      columnaId: 'idGenero',
      columnaNombre: 'nombreGenero',
      insertarProc: 'sp_admin_agregar_genero_tabla'
    });

    await ejecutarProcedimiento(connection, [
      'sp_admin_agregrar_libro_primer_ejemplar',
      'sp_admin_agregar_libro_primer_ejemplar'
    ], [
      String(nombreLibro).trim(),
      Number(idEditorial),
      fechaLanzamiento,
      String(isbn).trim(),
      autoresIds,
      generosIds
    ]);

    res.json({ success: true, message: 'Libro registrado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo registrar el libro'
    });
  } finally {
    connection.release();
  }
};

exports.actualizarEditorialLibro = async (req, res) => {
  const { id } = req.params;
  const { editorial } = req.body;

  if (!id || !editorial) {
    return res.status(400).json({ success: false, message: 'Editorial requerida' });
  }

  const connection = await pool.getConnection();

  try {
    let idEditorial = null;
    const texto = String(editorial).trim();

    if (/^\d+$/.test(texto)) {
      const [rows] = await connection.query(
        'SELECT idEditorial FROM Editorial WHERE idEditorial = ? LIMIT 1',
        [Number(texto)]
      );
      if (!rows.length) {
        throw new Error('La editorial no existe');
      }
      idEditorial = Number(texto);
    } else {
      idEditorial = await obtenerIdPorNombre(connection, {
        tabla: 'Editorial',
        columnaId: 'idEditorial',
        columnaNombre: 'nombreEditorial',
        insertarProc: 'sp_admin_agregar_editorial_tabla',
        nombre: texto
      });
    }

    await connection.query('CALL sp_admin_cambiar_editorial_libro(?, ?)', [
      Number(id),
      idEditorial
    ]);

    res.json({ success: true, message: 'Editorial actualizada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo actualizar la editorial'
    });
  } finally {
    connection.release();
  }
};

exports.agregarAutoresLibro = async (req, res) => {
  const { id } = req.params;
  const { autores } = req.body;

  if (!id || !autores) {
    return res.status(400).json({ success: false, message: 'Autores requeridos' });
  }

  const connection = await pool.getConnection();

  try {
    const autoresIds = await resolverIdsCatalogo(connection, {
      lista: autores,
      tabla: 'Autor',
      columnaId: 'idAutor',
      columnaNombre: 'nombreAutor',
      insertarProc: 'sp_admin_agregar_autor_tabla'
    });

    await connection.query('CALL sp_admin_agregar_autores_a_libro_en_lista(?, ?)', [
      Number(id),
      autoresIds
    ]);

    res.json({ success: true, message: 'Autores actualizados correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudieron actualizar los autores'
    });
  } finally {
    connection.release();
  }
};

exports.agregarGenerosLibro = async (req, res) => {
  const { id } = req.params;
  const { generos } = req.body;

  if (!id || !generos) {
    return res.status(400).json({ success: false, message: 'Generos requeridos' });
  }

  const connection = await pool.getConnection();

  try {
    const generosIds = await resolverIdsCatalogo(connection, {
      lista: generos,
      tabla: 'Genero',
      columnaId: 'idGenero',
      columnaNombre: 'nombreGenero',
      insertarProc: 'sp_admin_agregar_genero_tabla'
    });

    await connection.query('CALL sp_admin_agregar_generos_a_libro_en_lista(?, ?)', [
      Number(id),
      generosIds
    ]);

    res.json({ success: true, message: 'Generos actualizados correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudieron actualizar los géneros'
    });
  } finally {
    connection.release();
  }
};

exports.quitarAutorLibro = async (req, res) => {
  const { id } = req.params;
  const { autor } = req.body;

  if (!id || !autor) {
    return res.status(400).json({ success: false, message: 'Autor requerido' });
  }

  const connection = await pool.getConnection();

  try {
    const texto = String(autor).trim();
    let idAutor = null;

    if (/^\d+$/.test(texto)) {
      idAutor = Number(texto);
    } else {
      idAutor = await obtenerIdPorNombre(connection, {
        tabla: 'Autor',
        columnaId: 'idAutor',
        columnaNombre: 'nombreAutor',
        nombre: texto,
        crearSiNoExiste: false
      });
    }

    await connection.query('CALL sp_admin_quitar_autor_de_libro(?, ?)', [
      Number(id),
      idAutor
    ]);

    res.json({ success: true, message: 'Autor removido correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo remover el autor'
    });
  } finally {
    connection.release();
  }
};

exports.quitarGeneroLibro = async (req, res) => {
  const { id } = req.params;
  const { genero } = req.body;

  if (!id || !genero) {
    return res.status(400).json({ success: false, message: 'Genero requerido' });
  }

  const connection = await pool.getConnection();

  try {
    const texto = String(genero).trim();
    let idGenero = null;

    if (/^\d+$/.test(texto)) {
      idGenero = Number(texto);
    } else {
      idGenero = await obtenerIdPorNombre(connection, {
        tabla: 'Genero',
        columnaId: 'idGenero',
        columnaNombre: 'nombreGenero',
        nombre: texto,
        crearSiNoExiste: false
      });
    }

    await connection.query('CALL sp_admin_quitar_genero_libro(?, ?)', [
      Number(id),
      idGenero
    ]);

    res.json({ success: true, message: 'Genero removido correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo remover el género'
    });
  } finally {
    connection.release();
  }
};

// Obtener todos los libros
exports.obtenerLibros = async (req, res) => {
  try {
    const [libros] = await pool.query(
      `SELECT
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
      ORDER BY l.nombreLibro ASC`
    );
    res.json(libros);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener libros' });
  }
};

// Obtener libros más prestados
exports.librosMasPrestados = async (req, res) => {
  try {
    const [libros] = await pool.query(
      'SELECT * FROM vw_libros_mas_prestados LIMIT 10'
    );
    res.json(libros);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener libros más prestados' });
  }
};

// Obtener disponibilidad de libro
exports.obtenerDisponibilidad = async (req, res) => {
  const { id } = req.params;
  try {
    const [resultado] = await pool.query(
      `SELECT a.idAcervo, a.codigoAcervo, a.estado
       FROM Acervo a
       WHERE a.idLibro = ? AND a.estado = 'Disponible'`,
      [id]
    );
    res.json({
      disponibles: resultado.length,
      detalles: resultado
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener disponibilidad' });
  }
};

exports.obtenerEjemplaresLibro = async (req, res) => {
  const { id } = req.params;

  if (!id || Number.isNaN(Number(id))) {
    return res.status(400).json({ success: false, message: 'Libro inválido' });
  }

  try {
    const [ejemplares] = await pool.query(
      `SELECT a.idAcervo, a.codigoAcervo, a.estado, a.comentarios
       FROM Acervo a
       WHERE a.idLibro = ?
       ORDER BY a.idAcervo ASC`,
      [Number(id)]
    );

    res.json({ success: true, ejemplares: Array.isArray(ejemplares) ? ejemplares : [] });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudieron obtener los ejemplares del libro'
    });
  }
};

exports.agregarEjemplarLibroExistente = async (req, res) => {
  const { id } = req.params;
  const { idTipoPrestamo, comentarios, estado } = req.body;

  if (!id || Number.isNaN(Number(id)) || Number(id) <= 0) {
    return res.status(400).json({ success: false, message: 'Libro requerido' });
  }

  if (idTipoPrestamo && (Number.isNaN(Number(idTipoPrestamo)) || Number(idTipoPrestamo) <= 0)) {
    return res.status(400).json({ success: false, message: 'Tipo de préstamo inválido' });
  }

  const estadosPermitidos = ['Disponible', 'Mantenimiento', 'Guardado'];
  const estadoFinal = estadosPermitidos.includes(String(estado || '').trim())
    ? String(estado).trim()
    : 'Disponible';

  const connection = await pool.getConnection();

  try {
    const nombresProcedimiento = [
      'sp_admin_agregrar_ejemplar_libro_existente',
      'sp_admin_agregar_ejemplar_libro_existente'
    ];

    let ejecutado = false;
    let ultimoError = null;

    let tipoPrestamoFinal = idTipoPrestamo ? Number(idTipoPrestamo) : null;
    if (!tipoPrestamoFinal) {
      const [tipoLibro] = await connection.query(
        'SELECT idTipoPrestamo FROM Acervo WHERE idLibro = ? ORDER BY idAcervo ASC LIMIT 1',
        [Number(id)]
      );

      if (Array.isArray(tipoLibro) && tipoLibro.length && tipoLibro[0].idTipoPrestamo) {
        tipoPrestamoFinal = Number(tipoLibro[0].idTipoPrestamo);
      }
    }

    if (!tipoPrestamoFinal) {
      const [tipos] = await connection.query(
        'SELECT idTipoPrestamo FROM TipoPrestamo ORDER BY idTipoPrestamo ASC LIMIT 1'
      );
      if (!Array.isArray(tipos) || !tipos.length) {
        throw new Error('No hay tipos de préstamo configurados');
      }
      tipoPrestamoFinal = Number(tipos[0].idTipoPrestamo);
    }

    const comentariosFinal = String(comentarios || '').trim() || 'Ejemplar agregado manualmente';

    for (const nombre of nombresProcedimiento) {
      try {
        const parametros = await obtenerParametrosProcedure(connection, nombre);
        if (!parametros.length) {
          continue;
        }

        const args = parametros.map((parametro) => {
          const nombreParametro = String(parametro.PARAMETER_NAME || '').toLowerCase();

          if (nombreParametro.includes('idlibro')) {
            return Number(id);
          }

          if (nombreParametro.includes('estado')) {
            return estadoFinal;
          }

          if (nombreParametro.includes('coment')) {
            return comentariosFinal;
          }

          if (nombreParametro.includes('idtipoprestamo') || nombreParametro.includes('tipoprestamo')) {
            return tipoPrestamoFinal;
          }

          return null;
        });

        const placeholders = args.map(() => '?').join(', ');
        await connection.query(`CALL ${nombre}(${placeholders})`, args);
        ejecutado = true;
        break;
      } catch (error) {
        ultimoError = error;
      }
    }

    if (!ejecutado) {
      throw ultimoError || new Error('No se encontró un procedimiento válido para agregar ejemplar');
    }

    res.json({ success: true, message: 'Ejemplar agregado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo agregar el ejemplar'
    });
  } finally {
    connection.release();
  }
};

exports.listarTodosLosEjemplaresFisicos = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    let ejemplares = [];

    try {
      const [resultado] = await connection.query('CALL sp_admin_listar_todos_los_ejemplares_fisicos()');
      const filas = extraerFilasProcedure(resultado);
      ejemplares = filas
        .map(normalizarEjemplarFisico)
        .filter((item) => item.codigoAcervo);

      const requiereEnriquecimiento = ejemplares.some((item) => !item.idLibro || !item.nombreLibro);
      if (requiereEnriquecimiento) {
        ejemplares = await listarEjemplaresFisicosSQL(connection);
      }
    } catch (errorProcedure) {
      ejemplares = await listarEjemplaresFisicosSQL(connection);
    }

    res.json({ success: true, ejemplares });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo cargar la lista de ejemplares físicos'
    });
  } finally {
    connection.release();
  }
};

exports.verUnEjemplarFisico = async (req, res) => {
  const codigoAcervo = decodeURIComponent(String(req.params?.idAcervo || '')).trim();

  if (!codigoAcervo) {
    return res.status(400).json({ success: false, message: 'Código de ejemplar requerido' });
  }

  const connection = await pool.getConnection();

  try {
    let ejemplar = null;

    try {
      const [resultado] = await connection.query('CALL sp_admin_ver_un_ejemplar_fisico(?)', [codigoAcervo]);
      const filas = extraerFilasProcedure(resultado);
      const fila = Array.isArray(filas) && filas.length ? filas[0] : null;
      ejemplar = fila ? normalizarEjemplarFisico(fila) : null;

      if (ejemplar && (!ejemplar.idLibro || !ejemplar.nombreLibro)) {
        ejemplar = await obtenerEjemplarFisicoPorCodigoSQL(connection, codigoAcervo);
      }
    } catch (errorProcedure) {
      ejemplar = await obtenerEjemplarFisicoPorCodigoSQL(connection, codigoAcervo);
    }

    if (!ejemplar) {
      return res.status(404).json({ success: false, message: 'Ejemplar no encontrado' });
    }

    if (!ejemplar.codigoAcervo) {
      ejemplar.codigoAcervo = codigoAcervo;
    }

    res.json({ success: true, ejemplar });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo cargar el ejemplar físico'
    });
  } finally {
    connection.release();
  }
};

exports.modificarEjemplarFisico = async (req, res) => {
  const codigoAcervoActual = decodeURIComponent(String(req.params?.idAcervo || '')).trim();
  const nuevoCodigoAcervo = String(req.body?.codigoAcervo || '').trim();
  const estado = String(req.body?.estado || '').trim();
  const comentarios = String(req.body?.comentarios || '').trim();
  const idTipoPrestamo = Number(req.body?.idTipoPrestamo);

  if (!codigoAcervoActual) {
    return res.status(400).json({ success: false, message: 'Código de ejemplar requerido' });
  }

  const connection = await pool.getConnection();

  try {
    let actual = null;

    try {
      const [resultadoActual] = await connection.query('CALL sp_admin_ver_un_ejemplar_fisico(?)', [codigoAcervoActual]);
      const filasActuales = extraerFilasProcedure(resultadoActual);
      const filaActual = Array.isArray(filasActuales) && filasActuales.length ? filasActuales[0] : null;
      actual = filaActual ? normalizarEjemplarFisico(filaActual) : null;
    } catch (errorProcedure) {
      actual = await obtenerEjemplarFisicoPorCodigoSQL(connection, codigoAcervoActual);
    }

    if (!actual) {
      return res.status(404).json({ success: false, message: 'Ejemplar no encontrado' });
    }

    const codigoAcervoFinal = nuevoCodigoAcervo || actual.codigoAcervo || codigoAcervoActual;
    const estadoFinal = String(estado || actual.estado || 'Disponible').trim();
    const comentariosFinal = comentarios || actual.comentarios || '';
    const tipoPrestamoFinal = (!Number.isNaN(idTipoPrestamo) && idTipoPrestamo > 0)
      ? idTipoPrestamo
      : (Number(actual.idTipoPrestamo) > 0 ? Number(actual.idTipoPrestamo) : 1);

    try {
      await connection.query(
        'CALL sp_admin_modificar_ejemplar_fisico(?, ?, ?, ?, ?)',
        [codigoAcervoActual, codigoAcervoFinal, estadoFinal, comentariosFinal, tipoPrestamoFinal]
      );
    } catch (errorProcedure) {
      const [resultadoUpdate] = await connection.query(
        `UPDATE Acervo
         SET codigoAcervo = ?, estado = ?, comentarios = ?, idTipoPrestamo = ?
         WHERE codigoAcervo = ?`,
        [codigoAcervoFinal, estadoFinal, comentariosFinal, tipoPrestamoFinal, codigoAcervoActual]
      );

      if (!resultadoUpdate?.affectedRows) {
        return res.status(404).json({ success: false, message: 'Ejemplar no encontrado' });
      }
    }

    res.json({ success: true, message: 'Ejemplar actualizado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo actualizar el ejemplar físico'
    });
  } finally {
    connection.release();
  }
};

exports.agregarComentarioAcervo = async (req, res) => {
  const { idAcervo } = req.params;
  const idLibro = Number(req.body?.idLibro);
  const comentario = String(req.body?.comentario || '').trim();

  if (!idAcervo || Number.isNaN(Number(idAcervo))) {
    return res.status(400).json({ success: false, message: 'idAcervo inválido' });
  }

  if (!comentario) {
    return res.status(400).json({ success: false, message: 'Comentario requerido' });
  }

  if (Number.isNaN(idLibro) || idLibro <= 0) {
    return res.status(400).json({ success: false, message: 'idLibro inválido' });
  }

  try {
    const [acervo] = await pool.query(
      'SELECT idAcervo FROM Acervo WHERE idAcervo = ? AND idLibro = ? LIMIT 1',
      [Number(idAcervo), idLibro]
    );

    if (!acervo.length) {
      return res.status(404).json({
        success: false,
        message: 'El ejemplar no pertenece al libro seleccionado'
      });
    }

    const [resultado] = await pool.query(
      'UPDATE Acervo SET comentarios = ? WHERE idAcervo = ?',
      [comentario, Number(idAcervo)]
    );

    if (!resultado.affectedRows) {
      return res.status(404).json({ success: false, message: 'Ejemplar no encontrado' });
    }

    res.json({ success: true, message: 'Comentario guardado correctamente en el ejemplar' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo guardar el comentario del ejemplar'
    });
  }
};

exports.renombrarLibro = async (req, res) => {
  const { id } = req.params;
  const { nombreLibro } = req.body;

  if (!id || !nombreLibro) {
    return res.status(400).json({ success: false, message: 'Libro y nombre requeridos' });
  }

  try {
    const [resultado] = await pool.query(
      'UPDATE Libro SET nombreLibro = ? WHERE idLibro = ?',
      [String(nombreLibro).trim(), Number(id)]
    );

    if (!resultado.affectedRows) {
      return res.status(404).json({ success: false, message: 'Libro no encontrado' });
    }

    res.json({ success: true, message: 'Nombre de libro actualizado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo actualizar el nombre del libro'
    });
  }
};

exports.renombrarAutor = async (req, res) => {
  const { id } = req.params;
  const { nombreAutor } = req.body;

  if (!id || !nombreAutor) {
    return res.status(400).json({ success: false, message: 'Autor y nombre requeridos' });
  }

  try {
    const [resultado] = await pool.query(
      'UPDATE Autor SET nombreAutor = ? WHERE idAutor = ?',
      [String(nombreAutor).trim(), Number(id)]
    );

    if (!resultado.affectedRows) {
      return res.status(404).json({ success: false, message: 'Autor no encontrado' });
    }

    res.json({ success: true, message: 'Nombre de autor actualizado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo actualizar el nombre del autor'
    });
  }
};

exports.renombrarGenero = async (req, res) => {
  const { id } = req.params;
  const { nombreGenero } = req.body;

  if (!id || !nombreGenero) {
    return res.status(400).json({ success: false, message: 'Genero y nombre requeridos' });
  }

  try {
    const [resultado] = await pool.query(
      'UPDATE Genero SET nombreGenero = ? WHERE idGenero = ?',
      [String(nombreGenero).trim(), Number(id)]
    );

    if (!resultado.affectedRows) {
      return res.status(404).json({ success: false, message: 'Genero no encontrado' });
    }

    res.json({ success: true, message: 'Nombre de genero actualizado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo actualizar el nombre del género'
    });
  }
};

exports.eliminarAutor = async (req, res) => {
  const { id } = req.params;
  const forzar = String(req.query.forzar || '').toLowerCase() === 'true';

  if (!id) {
    return res.status(400).json({ success: false, message: 'Autor requerido' });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [autor] = await connection.query(
      'SELECT idAutor FROM Autor WHERE idAutor = ? LIMIT 1',
      [Number(id)]
    );

    if (!autor.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Autor no encontrado' });
    }

    const [ligas] = await connection.query(
      'SELECT COUNT(*) AS total FROM LibroAutor WHERE idAutor = ?',
      [Number(id)]
    );

    if (Number(ligas[0]?.total || 0) > 0) {
      if (forzar) {
        await connection.query('DELETE FROM Autor WHERE idAutor = ?', [Number(id)]);
        await connection.commit();
        return res.json({
          success: true,
          message: 'Autor eliminado correctamente junto con sus ligas en libros'
        });
      }

      await connection.rollback();
      return res.status(409).json({
        success: false,
        requiereConfirmacion: true,
        message: 'El autor está ligado a uno o más libros. ¿Deseas eliminarlo de todos modos?'
      });
    }

    await connection.query('DELETE FROM Autor WHERE idAutor = ?', [Number(id)]);
    await connection.commit();

    res.json({ success: true, message: 'Autor eliminado correctamente' });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo eliminar el autor'
    });
  } finally {
    connection.release();
  }
};

exports.eliminarGenero = async (req, res) => {
  const { id } = req.params;
  const forzar = String(req.query.forzar || '').toLowerCase() === 'true';

  if (!id) {
    return res.status(400).json({ success: false, message: 'Genero requerido' });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [genero] = await connection.query(
      'SELECT idGenero FROM Genero WHERE idGenero = ? LIMIT 1',
      [Number(id)]
    );

    if (!genero.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Genero no encontrado' });
    }

    const [ligas] = await connection.query(
      'SELECT COUNT(*) AS total FROM LibroGenero WHERE idGenero = ?',
      [Number(id)]
    );

    if (Number(ligas[0]?.total || 0) > 0) {
      if (forzar) {
        await connection.query('DELETE FROM Genero WHERE idGenero = ?', [Number(id)]);
        await connection.commit();
        return res.json({
          success: true,
          message: 'Genero eliminado correctamente junto con sus ligas en libros'
        });
      }

      await connection.rollback();
      return res.status(409).json({
        success: false,
        requiereConfirmacion: true,
        message: 'El genero está ligado a uno o más libros. ¿Deseas eliminarlo de todos modos?'
      });
    }

    await connection.query('DELETE FROM Genero WHERE idGenero = ?', [Number(id)]);
    await connection.commit();

    res.json({ success: true, message: 'Genero eliminado correctamente' });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo eliminar el género'
    });
  } finally {
    connection.release();
  }
};

// Eliminar libro completamente de la base de datos
exports.eliminarLibro = async (req, res) => {
  const { id } = req.params;
  const forzar = String(req.query.forzar || '').toLowerCase() === 'true';
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Verificar que el libro existe
    const [libro] = await connection.query(
      'SELECT idLibro, nombreLibro FROM Libro WHERE idLibro = ?',
      [id]
    );
    if (libro.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Libro no encontrado' });
    }

    const [acervos] = await connection.query(
      'SELECT COUNT(*) AS total FROM Acervo WHERE idLibro = ?',
      [id]
    );

    if (Number(acervos[0]?.total || 0) > 0) {
      if (forzar) {
        await connection.query('DELETE FROM Libro WHERE idLibro = ?', [id]);
        await connection.commit();
        return res.json({
          message: 'Libro eliminado junto con ejemplares y ligas relacionadas',
          success: true
        });
      }

      await connection.rollback();
      return res.status(409).json({
        success: false,
        requiereConfirmacion: true,
        message: 'El libro tiene ejemplares ligados en acervo. ¿Deseas borrar aun así?'
      });
    }

    await connection.query('DELETE FROM Libro WHERE idLibro = ?', [id]);

    await connection.commit();
    res.json({ message: 'Libro eliminado permanentemente de la base de datos', success: true });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Error al eliminar libro:', error);
    res.status(500).json({ 
      message: 'Error al eliminar el libro: ' + (error.message || 'Error desconocido'),
      error: error.message 
    });
  } finally {
    if (connection) connection.release();
  }
};
