import React from 'react';
import { SimpleCatalogPage } from './SimpleCatalogPage';
import { rolesService } from '../services/rolesService';

export const RolesPage: React.FC = () => (
  <SimpleCatalogPage
    title="Roles del Sistema"
    subtitle="Perfiles de acceso para administradores, clientes y personal interno"
    tableTitle="Catálogo de Roles"
    addLabel="Nuevo Rol"
    service={rolesService}
  />
);
