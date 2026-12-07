import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  AppstoreOutlined,
  BookOutlined,
  CalendarOutlined,
  FileTextOutlined,
  HomeOutlined,
  KeyOutlined,
  MenuOutlined,
  BgColorsOutlined,
  AimOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { Breadcrumb, Button, Drawer, Layout, Menu, Select, Space, Typography } from 'antd';
import type { MenuProps } from 'antd';
import { useApp } from '../../app/AppContext';
import type { ThemeName } from '../../types';

const { Sider, Header, Content, Footer } = Layout;

const navigation = [
  { to: '/', label: '今天', icon: <HomeOutlined /> },
  { to: '/modules', label: '模块规划', icon: <AppstoreOutlined /> },
  { to: '/goals', label: '阶段目标', icon: <AimOutlined /> },
  { to: '/calendar', label: '日历', icon: <CalendarOutlined /> },
  { to: '/records', label: '每日记录', icon: <FileTextOutlined /> },
  { to: '/documents', label: '文档库', icon: <BookOutlined /> },
  { to: '/finance', label: '财务', icon: <WalletOutlined /> },
  { to: '/credentials', label: '账密', icon: <KeyOutlined /> },
];

const pageNames: Record<string, string> = {
  '/': '今天',
  '/modules': '模块规划',
  '/goals': '阶段目标',
  '/calendar': '日历',
  '/records': '每日记录',
  '/documents': '文档库',
  '/finance': '财务',
  '/credentials': '账密',
};

const themeLabels: Record<ThemeName, string> = {
  fresh: '清爽效率',
  warm: '温暖生活',
  dark: '深色控制台',
};

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <NavLink to="/" className="brand" onClick={onNavigate}>
      <span className="brand-mark">序</span>
      <span>
        <strong>个人系统</strong>
        <small>PERSONAL OS</small>
      </span>
    </NavLink>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const items: MenuProps['items'] = navigation.map(item => ({
    key: item.to,
    icon: item.icon,
    label: <NavLink to={item.to} end={item.to === '/'} onClick={onNavigate}>{item.label}</NavLink>,
  }));

  return (
    <div className="sidebar-content">
      <Brand onNavigate={onNavigate} />
      <div className="prototype-badge"><span />可交互前端原型</div>
      <Menu
        className="main-nav"
        mode="inline"
        selectedKeys={[location.pathname]}
        items={items}
      />
      <div className="sidebar-bottom">
        <BookOutlined />
        <div>
          <strong>模块方法论驱动</strong>
          <small>模拟数据 · 无 AI · 独立示例 API</small>
        </div>
      </div>
    </div>
  );
}

export function AppShell() {
  const { theme, setTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const currentPage = pageNames[location.pathname] ?? '今天';

  return (
    <Layout className="app-shell">
      <Sider width={224} className="desktop-sider">
        <SidebarContent />
      </Sider>

      <Drawer
        placement="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        size={248}
        closable={false}
        className="mobile-nav-drawer"
        styles={{ body: { padding: 0, background: 'var(--sidebar)' } }}
      >
        <SidebarContent onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      <Layout className="main-area">
        <Header className="topbar">
          <Space size={10}>
            <Button
              type="text"
              className="mobile-menu"
              icon={<MenuOutlined />}
              onClick={() => setMobileOpen(true)}
              aria-label="打开导航"
            />
            <Breadcrumb items={[{ title: '工作台' }, { title: currentPage }]} />
          </Space>
          <Space size={7} className="theme-switcher">
            <BgColorsOutlined />
            <Typography.Text className="theme-label">主题</Typography.Text>
            <Select<ThemeName>
              variant="borderless"
              value={theme}
              onChange={setTheme}
              aria-label="主题切换"
              popupMatchSelectWidth={false}
              options={Object.entries(themeLabels).map(([value, label]) => ({ value: value as ThemeName, label }))}
            />
          </Space>
        </Header>

        <Content className="page-container">
          <Outlet />
        </Content>
        <Footer className="app-footer">React + Ant Design · 本地模拟数据 · 三主题可切换</Footer>
      </Layout>
    </Layout>
  );
}
