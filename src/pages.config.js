import { lazy } from 'react';
import __Layout from './Layout.jsx';

// Sidorna laddas först när de öppnas (snabbare start av appen)
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Inventory = lazy(() => import('./pages/Inventory'));
const InventoryCheck = lazy(() => import('./pages/InventoryCheck'));
const Locations = lazy(() => import('./pages/Locations'));
const Team = lazy(() => import('./pages/Team'));
const Transfers = lazy(() => import('./pages/Transfers'));


export const PAGES = {
    "Dashboard": Dashboard,
    "Inventory": Inventory,
    "InventoryCheck": InventoryCheck,
    "Locations": Locations,
    "Team": Team,
    "Transfers": Transfers,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};
