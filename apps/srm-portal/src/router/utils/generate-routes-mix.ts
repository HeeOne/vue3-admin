import type { RouteRecordRaw } from 'vue-router';

// 后端返回的菜单数据结构
export interface BackendMenu {
  menuid: string;
  parentid: string;
  pname: string;
  name: string;
  platform: string;
  type: '1' | '2'; // 1为目录，2为菜单
  url: string;
  target: string;
  icon: string;
  sort: number;
  permission: string;
  subMenus: BackendMenu[];
}

/**
 * 结合后端菜单数据和前端路由配置生成路由信息
 * @param backendMenus 后端返回的菜单数据
 * @param frontRoutes 前端配置的路由
 * @returns 生成的路由列表
 */
export function generateRoutesByMixConfig(
  backendMenus: BackendMenu[],
  frontRoutes: RouteRecordRaw[],
): RouteRecordRaw[] {
  // 将前端路由转换为Map，方便查找
  const frontRouteMap = new Map<string, RouteRecordRaw>();

  // 递归遍历前端路由，构建映射
  function traverseFrontRoutes(routes: RouteRecordRaw[]) {
    routes.forEach((route) => {
      if (route.meta?.configUrl) {
        frontRouteMap.set(route.meta.configUrl as string, route);
      }
      if (route.children) {
        traverseFrontRoutes(route.children);
      }
    });
  }

  traverseFrontRoutes(frontRoutes);

  // 递归处理后端菜单数据
  function processBackendMenu(menu: BackendMenu): null | RouteRecordRaw {
    // 查找前端对应的路由配置
    const frontRoute = frontRouteMap.get(menu.url);

    // 处理子菜单
    const children: RouteRecordRaw[] = [];
    if (menu.subMenus && menu.subMenus.length > 0) {
      menu.subMenus
        .toSorted((a, b) => a.sort - b.sort) // 按后台sort排序
        .forEach((subMenu) => {
          const processedChild = processBackendMenu(subMenu);
          if (processedChild) {
            children.push(processedChild);
          }
        });
    }

    // 目录类型：只要有子菜单就存在
    if (menu.type === '1') {
      if (children.length > 0) {
        return {
          name: menu.name,
          path: menu.url || `/${menu.menuid}`,
          meta: {
            title: menu.name,
            icon: menu.icon,
            order: menu.sort,
          },
          children,
        };
      }
      return null;
    }

    // 菜单类型：需要前端有对应的配置
    if (menu.type === '2') {
      if (frontRoute) {
        return {
          ...frontRoute,
          meta: {
            ...frontRoute.meta,
            title: menu.name, // 用后台name替换前端title
            icon: frontRoute.meta?.icon || menu.icon,
            order: menu.sort, // 用后台sort替换前端order
          },
        };
      }
      return null;
    }

    return null;
  }

  // 处理后端菜单数据并返回结果
  return backendMenus
    .toSorted((a, b) => a.sort - b.sort) // 按后台sort排序
    .map((menu) => processBackendMenu(menu))
    .filter((route): route is RouteRecordRaw => route !== null);
}
