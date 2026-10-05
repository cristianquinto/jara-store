import React from 'react';
import { SimpleCatalogPage } from './SimpleCatalogPage';
import { permisosService } from '../services/permisosService';

export const PermisosPage: React.FC = () => (
  <SimpleCatalogPage
    title="Permisos"
    subtitle="Capacidades granulares que se asignan a cada rol"
    tableTitle="Catálogo de Permisos"
    addLabel="Nuevo Permiso"
    service={permisosService}
  />
);
