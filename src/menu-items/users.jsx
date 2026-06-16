// assets
import TeamOutlined from '@ant-design/icons/TeamOutlined';

// icons
const icons = {
  TeamOutlined
};

// ==============================|| MENU ITEMS - USERS ||============================== //

const users = {
  id: 'group-users',
  title: 'Users',
  type: 'group',
  icon: icons.TeamOutlined,
  roles: ['SYSTEM_ADMIN', 'LANDLORD'],
  children: [
    {
      id: 'users-directory',
      title: 'User Directory',
      type: 'item',
      url: '/users',
      icon: icons.TeamOutlined,
      roles: ['SYSTEM_ADMIN', 'LANDLORD']
    }
  ]
};

export default users;
