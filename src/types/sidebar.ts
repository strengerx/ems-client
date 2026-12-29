import type { Location } from "react-router-dom";
import type { NavItem } from "./navitems";

export interface SidebarProps {
    sidebarOpen: boolean;
    navItems: NavItem[];
    location: Location;
    closeSideBar: () => void;
}