import type { Role } from './auth-state';

type DemoAccount = {
  email: string;
  name: string;
  role: Role;
  label: string;
};

export const DEMO_PASSWORD = 'demo123';

export const DEMO_ACCOUNTS = [
  {
    email: 'customer@cafeteriax.test',
    name: 'Demo Customer',
    role: 'customer',
    label: 'Customer',
  },
  {
    email: 'cook@cafeteriax.test',
    name: 'Demo Cook',
    role: 'cook',
    label: 'Cook',
  },
  {
    email: 'cashier@cafeteriax.test',
    name: 'Demo Cashier',
    role: 'cashier',
    label: 'Cashier',
  },
  {
    email: 'admin@cafeteriax.test',
    name: 'Demo Admin',
    role: 'admin',
    label: 'Admin',
  },
] satisfies readonly DemoAccount[];

export const ROLE_HOME: Record<Role, string> = {
  customer: '/cafeteria',
  cook: '/staff',
  cashier: '/staff/orders',
  admin: '/admin',
};
