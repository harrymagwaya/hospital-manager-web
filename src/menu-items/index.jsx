// project import
import dashboard from './dashboard';
import users from './users';
import utilities from './utilities';
import support from './support';
import { canAccessRole, getPathForRole } from 'utils/roles';

// ==============================|| MENU ITEMS ||============================== //

const menuItems = {
  items: [dashboard, users, utilities, support]
};

function applyRoleUrls(role, item) {
  return {
    ...item,
    ...(item.url && { url: getPathForRole(role, item.url) }),
    ...(item.children && { children: item.children.map((child) => applyRoleUrls(role, child)) })
  };
}

export function getMenuItemsForRole(role) {
  const canShowItem = (item) => {
    if (item.hideInMenu) return false;
    if (!item.roles) return true;

    return canAccessRole(role, item.roles);
  };

  return {
    items: menuItems.items
      .filter(canShowItem)
      .map((item) => ({
        ...item,
        children: item.children?.filter(canShowItem)
      }))
      .map((item) => applyRoleUrls(role, item))
      .filter((item) => !item.children || item.children.length)
  };
}

export default menuItems;
