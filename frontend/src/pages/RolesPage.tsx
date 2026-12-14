import React from 'react';
import { SimpleCatalogPage } from './SimpleCatalogPage';
import { rolesService } from '../services/rolesService';

// Los mismos que bloquea el backend: el acceso de cada usuario depende del nombre de su rol.
const ROLES_DEL_SISTEMA = ['admin', 'empleado', 'cliente'];

export const RolesPage: React.FC = () => (
  <SimpleCatalogPage
    title="Roles del Sistema"
    subtitle="Perfiles de acceso para administradores, clientes y personal interno"
    tableTitle="Catálogo de Roles"
    addLabel="Nuevo Rol"
    service={rolesService}
    nombreProtegido={(rol) => ROLES_DEL_SISTEMA.includes(rol.nombre.trim().toLowerCase())}
  />
);
