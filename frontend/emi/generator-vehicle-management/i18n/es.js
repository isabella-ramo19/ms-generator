export default {
  navigation: {
    'settings': 'Configuraciones',
    'generator-vehicle-management': 'Vehicles',
  },
  vehicles: {
    vehicles: 'Vehicles',
    generator_title: 'Generador de Flota Vehicular',
    generated_realtime: "Vehículos Generados en Tiempo Real",
    search: 'Búsqueda rápida por nombre',
    add_new_vehicle: 'Agregar Nueva',
    add_new_vehicle_short: 'Agregar',
    start: 'Iniciar Simulación',
    stop: 'Detener Simulación',
    status: 'Estado',
    running: 'Corriendo...',
    stopped: 'Detenido',

    generated_vehicles: 'Vehículos Generados',
    year: 'Año',
    type: 'Tipo',
    horsepower: 'Potencia (HP)',
    top_speed: 'Vel. Máxima (km/h)',
    power_source: 'Fuente de energía',
    rows_per_page: 'Filas por página:',
    of: 'de',
    remove: 'Eliminar',
    table_colums: {
      name: 'Nombre',
      active: 'Activo',

    },
    remove_dialog_title: "¿Desea eliminar las vehicles seleccionadas?",
    remove_dialog_description: "Esta acción no se puede deshacer",
    remove_dialog_no: "No",
    remove_dialog_yes: "Si",
    filters: {
      title: "Filtros",
      active: "Activo"
    }
  },
  vehicle: {
    vehicles: 'Vehicles',
    vehicle_detail: 'Detalle de la Vehicle',
    save: 'GUARDAR',
    basic_info: 'Información Básica',
    name: 'Nombre',
    description: 'Descripción',
    active: 'Activo',
    metadata_tab: 'Metadatos',
    metadata: {
      createdBy: 'Creado por',
      createdAt: 'Creado el',
      updatedBy: 'Modificado por',
      updatedAt: 'Modificado el',
    },
    not_found: 'Lo sentimos pero no pudimos encontrar la entidad que busca',
    internal_server_error: 'Error Interno del Servidor',
    update_success: 'Vehicle ha sido actualizado',
    create_success: 'Vehicle ha sido creado',
    form_validations: {
      name: {
        length: "El nombre debe tener al menos {len} caracteres",
        required: "El nombre es requerido",
      }
    },
  }
};