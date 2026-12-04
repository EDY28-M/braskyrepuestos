// Navegación del panel BRAKSY, con el modelo de menú de AdminCN.
// icon es un nombre de lucide-react; se resuelve como Icon[icon].

export const MenuLeafSubItemShape = undefined // solo documentación

export const isSubGroup = item => 'childItems' in item

export const isExternalLink = href => href.startsWith('http://') || href.startsWith('https://')

// ---------------------------------------------------------------- ADMIN
export const navItems = [
  {
    groupLabel: 'Panel',
    items: [
      {
        icon: 'LayoutDashboard',
        label: 'Vista general',
        href: '/admin/resumen'
      }
    ]
  },
  {
    groupLabel: 'Catálogo',
    items: [
      {
        icon: 'Package',
        label: 'Productos',
        childItems: [
          { label: 'Todos los productos', href: '/admin/productos' },
          { label: 'Productos disponibles', href: '/admin/productos/destacados' },
          { label: 'Crear producto', href: '/admin/productos/crear' }
        ]
      },
      {
        icon: 'Blocks',
        label: 'Categorías',
        childItems: [
          { label: 'Todas las categorías', href: '/admin/categorias' },
          { label: 'Crear categoría', href: '/admin/categorias/crear' }
        ]
      },
      {
        icon: 'Tag',
        label: 'Marcas',
        childItems: [
          { label: 'Todas las marcas', href: '/admin/nombre-marca' },
          { label: 'Crear marca', href: '/admin/nombre-marca/crear' }
        ]
      }
    ]
  },
  {
    groupLabel: 'Gestión',
    items: [
      {
        icon: 'Users',
        label: 'Usuarios',
        childItems: [
          { label: 'Todos los usuarios', href: '/admin/usuarios' },
          { label: 'Crear usuario', href: '/admin/usuarios/crear' }
        ]
      },
      {
        icon: 'Paintbrush',
        label: 'Personalización de página',
        href: '/admin/personalizacion'
      },
      {
        icon: 'Store',
        label: 'Catálogo público',
        href: '/repuestos',
        target: '_blank'
      }
    ]
  }
]

// ------------------------------------------------------------ VENDEDOR
export const navItemsSeller = [
  {
    groupLabel: 'Ventas',
    items: [
      {
        icon: 'Package',
        label: 'Productos',
        childItems: [
          { label: 'Todos los productos', href: '/vendedor/productos' },
          { label: 'Productos disponibles', href: '/vendedor/productos/destacados' }
        ]
      }
    ]
  },
  {
    groupLabel: 'Acceso público',
    items: [
      {
        icon: 'Store',
        label: 'Catálogo público',
        href: '/repuestos',
        target: '_blank'
      }
    ]
  }
]
