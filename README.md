# La Reina del Chaco - E-commerce de Miel

Plataforma de e-commerce para la venta de miel artesanal del Chaco Boliviano.

## 🚀 Tecnologías

- **Next.js 16** - Framework React
- **TypeScript** - Tipado estático
- **Prisma** - ORM para base de datos
- **Supabase** - Autenticación y base de datos PostgreSQL
- **Tailwind CSS** - Estilos
- **Zustand** - Gestión de estado

## 📋 Requisitos Previos

- Node.js 18+ 
- npm o yarn
- Cuenta de Supabase
- Cuenta de Vercel (para deployment)

## 🛠️ Instalación Local

1. Clona el repositorio:
```bash
git clone <tu-repo-url>
cd honey-market
```

2. Instala las dependencias:
```bash
npm install
```

3. Configura las variables de entorno:
   - Copia `.env.example` a `.env`
   - Completa las variables con tus credenciales de Supabase

4. Ejecuta las migraciones de Prisma:
```bash
npx prisma generate
npx prisma db push
```

5. Inicia el servidor de desarrollo:
```bash
npm run dev
```

6. Abre [http://localhost:3000](http://localhost:3000)

## 🌐 Deployment en Vercel

### Variables de Entorno Requeridas:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL`
- `DIRECT_URL`

### Pasos:

1. Conecta tu repositorio de GitHub a Vercel
2. Configura las variables de entorno en Vercel
3. Deploy automático en cada push a main/master

## 📁 Estructura del Proyecto

```
honey-market/
├── prisma/              # Esquema de base de datos
├── public/              # Archivos estáticos
├── src/
│   ├── app/            # Rutas de Next.js
│   ├── components/     # Componentes React
│   ├── lib/            # Utilidades y configuración
│   ├── store/          # Estado global (Zustand)
│   └── types/          # Tipos TypeScript
└── ...
```

## 🔐 Autenticación

El proyecto usa Supabase Auth con roles:
- **CUSTOMER**: Usuario normal
- **ADMIN**: Administrador con acceso al panel

## 📝 Licencia

Proyecto privado - Todos los derechos reservados
