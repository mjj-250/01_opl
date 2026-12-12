import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { App as AntdApp, ConfigProvider, Spin, theme as antdTheme } from 'antd';
import type { ThemeConfig } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import { AppShell } from './components/layout/AppShell';
import { useApp } from './app/AppContext';
import type { ThemeName } from './types';
import { TodayPage } from './pages/TodayPage';
import { ModulesPage } from './pages/ModulesPage';
import { GoalsPage } from './pages/GoalsPage';

const CalendarPage = lazy(() => import('./pages/CalendarPage').then(module => ({ default: module.CalendarPage })));
const LifePage = lazy(() => import('./pages/LifePage').then(module => ({ default: module.LifePage })));
import { RecordsPage } from './pages/RecordsPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { FinancePage } from './pages/FinancePage';
import { CredentialsPage } from './pages/CredentialsPage';

dayjs.locale('zh-cn');

const themeConfigs: Record<ThemeName, ThemeConfig> = {
  fresh: {
    algorithm: antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: '#536dfe', colorInfo: '#536dfe', colorBgLayout: '#f5f7fb',
      colorBgContainer: '#ffffff', colorBgElevated: '#ffffff', colorText: '#202a3b',
      colorTextSecondary: '#687386', colorTextTertiary: '#8791a3', colorBorderSecondary: '#e7ebf2',
      borderRadius: 16, fontFamily: '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif',
    },
    components: {
      Layout: { headerBg: '#ffffff', siderBg: '#ffffff', bodyBg: '#f5f7fb', footerBg: '#f5f7fb' },
      Menu: { itemBg: 'transparent', itemColor: '#8791a3', itemSelectedBg: '#edf0ff', itemSelectedColor: '#4059d9', itemHoverBg: '#f8faff', itemBorderRadius: 12, itemHeight: 44, iconSize: 17 },
      Button: { controlHeight: 38, borderRadius: 11, primaryShadow: 'none' },
      Card: { borderRadiusLG: 18 },
      Modal: { borderRadiusLG: 18 },
      Form: { labelColor: '#202a3b', labelFontSize: 13 },
    },
  },
  warm: {
    algorithm: antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: '#b87351', colorInfo: '#b87351', colorBgLayout: '#f7f2ec',
      colorBgContainer: '#fffaf5', colorBgElevated: '#fffdf9', colorText: '#493b34',
      colorTextSecondary: '#7d6a5f', colorTextTertiary: '#a18e81', colorBorderSecondary: '#eadfd4',
      borderRadius: 20, fontFamily: '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif',
    },
    components: {
      Layout: { headerBg: '#fffaf5', siderBg: '#f2e9df', bodyBg: '#f7f2ec', footerBg: '#f7f2ec' },
      Menu: { itemBg: 'transparent', itemColor: '#a18e81', itemSelectedBg: '#f5e5da', itemSelectedColor: '#96573b', itemHoverBg: '#faf4ed', itemBorderRadius: 13, itemHeight: 44, iconSize: 17 },
      Button: { controlHeight: 38, borderRadius: 13, primaryShadow: 'none' },
      Card: { borderRadiusLG: 22 },
      Modal: { borderRadiusLG: 22 },
      Form: { labelColor: '#493b34', labelFontSize: 13 },
    },
  },
  dark: {
    algorithm: antdTheme.darkAlgorithm,
    token: {
      colorPrimary: '#51d6b2', colorInfo: '#51d6b2', colorBgLayout: '#0c121d',
      colorBgContainer: '#121b29', colorBgElevated: '#172234', colorText: '#e5edf7',
      colorTextSecondary: '#a3b1c3', colorTextTertiary: '#75859b', colorBorderSecondary: '#223044',
      borderRadius: 12, fontFamily: '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif',
    },
    components: {
      Layout: { headerBg: '#121b29', siderBg: '#0f1723', bodyBg: '#0c121d', footerBg: '#0c121d' },
      Menu: { itemBg: 'transparent', itemColor: '#75859b', itemSelectedBg: '#15382f', itemSelectedColor: '#73e6c6', itemHoverBg: '#151f2e', itemBorderRadius: 10, itemHeight: 44, iconSize: 17 },
      Button: { controlHeight: 38, borderRadius: 10, primaryShadow: 'none' },
      Card: { borderRadiusLG: 14 },
      Modal: { borderRadiusLG: 14 },
      Form: { labelColor: '#e5edf7', labelFontSize: 13 },
    },
  },
};

function NoticeHost() {
  const { notice } = useApp();
  const { message } = AntdApp.useApp();

  useEffect(() => {
    if (notice) void message.success(notice);
  }, [notice, message]);

  return null;
}

function AppRoutes() {
  return (
    <Suspense fallback={<div className="page-loading"><Spin size="large" /></div>}>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<TodayPage />} />
          <Route path="life" element={<LifePage />} />
          <Route path="modules" element={<ModulesPage />} />
          <Route path="goals" element={<GoalsPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="records" element={<RecordsPage />} />
          <Route path="documents" element={<DocumentsPage />} />
          <Route path="finance" element={<FinancePage />} />
          <Route path="credentials" element={<CredentialsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  const { theme } = useApp();
  return (
    <ConfigProvider locale={zhCN} theme={themeConfigs[theme]}>
      <AntdApp>
        <NoticeHost />
        <AppRoutes />
      </AntdApp>
    </ConfigProvider>
  );
}
