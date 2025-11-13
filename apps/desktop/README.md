# Doctor App - Desktop Application

Multi-tenant Electron desktop application for clinic management with offline-first architecture.

## Features

- Multi-tenant authentication
- Patient management (CRUD)
- Appointment scheduling (coming soon)
- Offline-first architecture
- Feature-aware UI based on subscription
- Modern React + TypeScript UI
- TailwindCSS styling
- Redux state management

## Tech Stack

- **Electron** - Desktop application framework
- **React** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Redux Toolkit** - State management
- **React Query** - Server state management
- **TailwindCSS** - Styling
- **Axios** - HTTP client

## Development

### Prerequisites

- Node.js >= 18
- npm >= 9

### Installation

```bash
npm install
```

### Environment Setup

```bash
cp .env.example .env
# Update VITE_API_URL if needed
```

### Running

```bash
# Development mode with hot reload
npm run electron:dev
```

### Building

```bash
# Build for current platform
npm run build

# Build for Windows
npm run build:win

# Build for macOS
npm run build:mac

# Build for Linux
npm run build:linux
```

## Project Structure

```
src/
├── main/                    # Electron main process
│   ├── index.ts            # Main entry point
│   └── ipc/                # IPC handlers
│       ├── auth.ts         # Auth handlers
│       ├── patients.ts     # Patient handlers
│       └── storage.ts      # Storage handlers
├── preload/                # Preload scripts
│   └── index.ts            # Expose APIs to renderer
└── renderer/               # React application
    └── src/
        ├── App.tsx         # Main app component
        ├── main.tsx        # React entry point
        ├── store/          # Redux store
        │   └── slices/     # Redux slices
        ├── services/       # API services
        ├── pages/          # Page components
        │   ├── auth/       # Login page
        │   ├── dashboard/  # Dashboard
        │   └── patients/   # Patient pages
        └── components/     # Reusable components
            ├── layout/     # Layout components
            └── common/     # Common components
```

## Features

### Authentication
- Multi-tenant login with clinic slug
- JWT token storage (secure)
- Auto-login with saved tokens
- Role-based UI rendering

### Patient Management
- List all patients with pagination
- Search patients
- View patient details
- Create/update/delete patients
- Patient history

### Multi-Tenancy
- Tenant context from login
- Tenant-specific data isolation
- Feature-aware UI based on subscription
- Module access control

## IPC API

### Auth APIs
```typescript
window.electron.auth.saveToken(token: string)
window.electron.auth.getToken()
window.electron.auth.clearToken()
window.electron.auth.saveTenant(tenant: any)
window.electron.auth.getTenant()
```

### Patient APIs
```typescript
window.electron.patients.getAll(params)
window.electron.patients.getOne(id)
window.electron.patients.create(data)
window.electron.patients.update(id, data)
window.electron.patients.delete(id)
```

### Storage APIs
```typescript
window.electron.storage.set(key, value)
window.electron.storage.get(key)
window.electron.storage.delete(key)
window.electron.storage.clear()
```

## Demo Credentials

```
Clinic ID: demo-clinic
Email: admin@democlinic.com
Password: password123
```

## License

Proprietary - All rights reserved
