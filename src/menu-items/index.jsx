// project import
import alerts from './alerts';
import bedAdmissions from './bedAdmissions';
import beds from './beds';
import dashboard from './dashboard';
import doctors from './doctors';
import hospitalAdmins from './hospitalAdmins';
import hospitals from './hospitals';
import patients from './patients';
import profile from './profile';
import support from './support';
import users from './users';
import utilities from './utilities';
import { canAccessRole, getPathForRole } from 'utils/roles';

// ==============================|| MENU ITEMS ||============================== //

const menuItems = {
  items: [dashboard, alerts, hospitals, beds, bedAdmissions, doctors, hospitalAdmins, patients, users, profile, utilities, support]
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
