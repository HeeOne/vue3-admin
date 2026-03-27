import type { RouteRecordStringComponent } from '@vben/types';

import { requestClient } from '#/api/request';

/**
 * 获取用户所有菜单
 */
export async function getAllMenusApi() {
  return requestClient.get<RouteRecordStringComponent[]>('/menu/all');
}

export namespace MenuApi {
  export interface WorkspaceMenuItem {
    menuid: string;
    parentid: string;
    pname: string;
    name: string;
    platform: string;
    type: string;
    url: string;
    target: string;
    icon: string;
    sort: number;
    permission: string;
    subMenus: WorkspaceMenuItem[];
  }
}

/**
 * 获取用户工作系统
 */
export async function getWorkspaceMenusApi() {
  return requestClient.get<{ rows: MenuApi.WorkspaceMenuItem[] }>(
    '/permission',
    {
      params: {
        platform: '7',
        istree: 'N',
      },
      responseReturn: 'body',
    },
  );
}
