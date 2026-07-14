# 📚 BibliotecaUTSLRC - Sistema de Gestión de Biblioteca

Sistema web moderno para la gestión integral de una biblioteca con autenticación de usuarios y administradores.

## 🎯 Características

### Para Usuarios:
- 👤 Autenticación segura
- 📖 Explorar catálogo de libros
- 📚 Solicitar préstamos
- 📋 Gestionar mis préstamos activos
- ⚠️ Ver multas pendientes

### Para Administradores:
- 📊 Dashboard con estadísticas
- 📚 Gestionar todos los préstamos
- ⚠️ Gestionar multas
- 👥 Ver usuarios con adeudos
- 📈 Generar reportes
- 📖 Gestionar catálogo de libros

## 🏗️ Estructura del Proyecto

```
BibliotecaUTSLRC/
├── backend/
│   ├── controllers/          # Lógica de negocio
│   │   ├── authController.js
│   │   ├── libroController.js
│   │   ├── prestamoController.js
│   │   └── multaController.js
│   ├── routes/               # Definición de rutas API
│   │   ├── authRoutes.js
│   │   ├── libroRoutes.js
│   │   ├── prestamoRoutes.js
│   │   └── multaRoutes.js
│   ├── middlewares/          # Middlewares personalizados
│   ├── utils/                # Funciones auxiliares
│   ├── conexion.js           # Configuración de BD
│   ├── index.js              # Archivo principal
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/       # Componentes reutilizables
    │   │   ├── Header.js
    │   │   ├── LibroCard.js
    │   │   ├── NavegacionSidebar.js
    │   │   └── Tabla.js
    │   ├── pages/            # Páginas principales
    │   │   ├── PaginaUsuario.js
    │   │   └── PaginaAdmin.js
    │   ├── styles/           # Estilos CSS
    │   │   ├── Global.css
    │   │   ├── Header.css
    │   │   ├── Login.css
    │   │   ├── LibroCard.css
    │   │   ├── NavegacionSidebar.css
    │   │   ├── PaginasAdmin.css
    │   │   ├── PaginasUsuario.css
    │   │   └── Tabla.css
    │   ├── utils/            # Funciones auxiliares
    │   ├── App.js
    │   ├── Login.js
    │   ├── ProtectedRoute.js
    │   └── index.js
    └── package.json
```

## 🚀 Instalación y Uso

### Backend

1. **Navega a la carpeta backend:**
   ```bash
   cd backend
   ```

2. **Instala dependencias:**
   ```bash
   npm install
   ```

3. **Inicia el servidor:**
   ```bash
   node index.js
   ```
   El servidor correrá en `http://localhost:5000`

4. **(Obligatorio) Cargar la base de datos completa:**
   - Ejecuta el script [backend/sql/BibliotecaUTSLRC_completa.sql](backend/sql/BibliotecaUTSLRC_completa.sql)
   - El script crea tablas, vistas, funciones, triggers y stored procedures usados por la app

### Frontend

1. **Navega a la carpeta frontend:**
   ```bash
   cd frontend
   ```

2. **Instala dependencias:**
   ```bash
   npm install
   ```

3. **Inicia la aplicación:**
   ```bash
   npm start
   ```
   La aplicación se abrirá en `http://localhost:3000`

## 📡 API Endpoints

### Autenticación
- `POST /api/auth/login-usuario` - Login de usuario
- `POST /api/auth/login-admin` - Login de administrador

### Libros
- `GET /api/libros` - Obtener todos los libros
- `GET /api/libros/mas-prestados` - Obtener libros más prestados
- `GET /api/libros/:id/disponibilidad` - Verificar disponibilidad

### Préstamos
- `GET /api/prestamos/mis-prestamos/:idUsuario` - Mis préstamos
- `GET /api/prestamos/todos-prestamos` - Todos los préstamos (Admin)
- `GET /api/prestamos/historial` - Historial de préstamos
- `POST /api/prestamos/crear-prestamo` - Crear nuevo préstamo
- `POST /api/prestamos/devolver-libro` - Devolver libro

### Multas
- `GET /api/multas/mis-multas/:idUsuario` - Mis multas
- `GET /api/multas/todas-multas` - Todas las multas (Admin)
- `GET /api/multas/usuarios-adeudos` - Usuarios con adeudos
- `POST /api/multas/pagar-multa` - Pagar multa

## 🗄️ Base de Datos

Script recomendado:
- [backend/sql/BibliotecaUTSLRC_completa.sql](backend/sql/BibliotecaUTSLRC_completa.sql)

Credenciales demo incluidas en el script:
- Admin: `admin@utslrc.edu` / `admin123`
- Usuario: `usuario@utslrc.edu` / `usuario123`

Tablas principales:
- `usuario` - Usuarios del sistema
- `admin` - Administradores
- `libro` - Catálogo de libros
- `autor` - Autores
- `editorial` - Editoriales
- `genero` - Géneros literarios
- `acervo` - Disponibilidad de ejemplares
- `prestamo` - Préstamos realizados
- `multa` - Multas por retrasos
- `adeudo` - Adeudos de usuarios

Vistas útiles:
- `vw_libros_mas_prestados` - Libros más prestados
- `vw_todos_prestamos` - Todos los préstamos
- `vw_historial_prestamos` - Historial completo
- `vw_multas_detalle` - Detalle de multas
- `vw_usuarios_con_adeudos` - Usuarios con deuda

## 🎨 Diseño y UX

- **Interfaz moderna y responsive** - Funciona en desktop y móvil
- **Colores profesionales** - Paleta azul y gradientes
- **Componentes reutilizables** - Código limpio y mantenible
- **Animaciones fluidas** - Transiciones y efectos suaves
- **Tablas interactivas** - Con opciones de acciones

## 🔐 Seguridad

- ✅ Autenticación con tokens
- ✅ Rutas protegidas por tipo de usuario
- ✅ Datos guardados en localStorage
- ✅ Validación de credenciales en backend

## 📝 Próximas Mejoras

- [ ] Implementar paginación en tablas
- [ ] Agregar búsqueda y filtros avanzados
- [ ] Exportar reportes a PDF/Excel
- [ ] Sistema de notificaciones
- [ ] Modo oscuro
- [ ] Autenticación con JWT
- [ ] Validaciones más robustas
- [ ] Manejo de errores mejorado

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo licencia ISC.

---

**Desarrollado por:** Tu nombre  
**Última actualización:** Febrero 2026
