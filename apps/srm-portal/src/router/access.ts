import type {
  ComponentRecordType,
  GenerateMenuAndRoutesOptions,
  RouteRecordStringComponent,
} from '@vben/types';

import { generateAccessible } from '@vben/access';
import { preferences } from '@vben/preferences';

import { ElMessage } from 'element-plus';

import { getAllMenusApi } from '#/api';
import { BasicLayout, IFrameView } from '#/layouts';
import { $t } from '#/locales';

import { accessRoutes } from './routes';
import { generateRoutesByMixConfig } from './utils/generate-routes-mix';
import type { BackendMenu } from './utils/generate-routes-mix';

const forbiddenComponent = () => import('#/views/_core/fallback/forbidden.vue');

async function generateAccess(options: GenerateMenuAndRoutesOptions) {
  const pageMap: ComponentRecordType = import.meta.glob('../views/**/*.vue');

  const layoutMap: ComponentRecordType = {
    BasicLayout,
    IFrameView,
  };

  return await generateAccessible(preferences.app.accessMode, {
    ...options,
    fetchMenuListAsync: async () => {
      ElMessage({
        duration: 1500,
        message: `${$t('common.loadingMenu')}...`,
      });

      // 获取后端菜单数据
      const backendMenus = await getAllMenusApi();

      // 结合后端数据和前端配置生成路由
      const mixedRoutes = generateRoutesByMixConfig(
        backendMenus as unknown as BackendMenu[],
        accessRoutes,
      );

      // 转换为 RouteRecordStringComponent 类型
      return mixedRoutes.map((route) => {
        const convertToRouteRecordStringComponent = (
          r: any,
        ): RouteRecordStringComponent => {
          return {
            ...r,
            component: (r.component as string) || 'BasicLayout',
            children: r.children?.map((child: any) =>
              convertToRouteRecordStringComponent(child),
            ),
          };
        };
        return convertToRouteRecordStringComponent(route);
      });
    },
    // 可以指定没有权限跳转403页面
    forbiddenComponent,
    // 如果 route.meta.menuVisibleWithForbidden = true
    layoutMap,
    pageMap,
  });
}

export { generateAccess };
